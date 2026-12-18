import { CONFIG } from './config.js';
import { PRODUCTS } from './data.js';

const K = { products: 'khayt.admin.products', orders: 'khayt.admin.orders', visits: 'khayt.visits', token: 'khayt.token' };

const seedProducts = () => JSON.parse(JSON.stringify(PRODUCTS));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const seedOrders = [
  { number: 'KH-418203', name: 'منة عبد الرحمن', phone: '01012345678', gov: 'القاهرة', address: 'المعادي، شارع 9، عمارة 14', items: [{ id: 'overshirt', color: 'sand', size: 'M', qty: 1 }], total: 1500, status: 'new', at: '2026-12-18T18:22:00' },
  { number: 'KH-418177', name: 'يوسف الشريف', phone: '01198765432', gov: 'الجيزة', address: 'الدقي، شارع التحرير، برج 3', items: [{ id: 'bag-shoulder', color: 'brown', size: 'مقاس واحد', qty: 1 }, { id: 'tee', color: 'beige', size: 'L', qty: 2 }], total: 3780, status: 'new', at: '2026-12-18T15:40:00' },
  { number: 'KH-417902', name: 'سلمى فؤاد', phone: '01276543210', gov: 'الإسكندرية', address: 'سموحة، شارع فوزي معاذ، 22', items: [{ id: 'puffer', color: 'ivory', size: 'M', qty: 1 }], total: 2260, status: 'done', at: '2026-12-17T20:05:00' }
];

const seedVisits = { total: 1180, days: {} };
(() => {
  const t = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(t); d.setDate(d.getDate() - i);
    seedVisits.days[d.toISOString().slice(0, 10)] = [34, 41, 29, 52, 47, 38, 31][i] || 0;
  }
})();

export const local = {
  products: () => read(K.products, null) || (write(K.products, seedProducts()), read(K.products, [])),
  saveProduct(p) {
    const list = local.products();
    const i = list.findIndex((x) => x.id === p.id);
    if (i > -1) list[i] = p; else list.unshift(p);
    write(K.products, list);
  },
  removeProduct(id) { write(K.products, local.products().filter((p) => p.id !== id)); },
  orders: () => read(K.orders, null) || (write(K.orders, seedOrders), read(K.orders, [])),
  setOrder(number, status) {
    const list = local.orders();
    const o = list.find((x) => x.number === number);
    if (o) o.status = status;
    write(K.orders, list);
  },
  visits() {
    const v = read(K.visits, null) || (write(K.visits, seedVisits), read(K.visits, []));
    const today = new Date().toISOString().slice(0, 10);
    const days = v.days || {};
    const last7 = Object.keys(days).filter((d) => (Date.now() - new Date(d).getTime()) < 7 * 864e5).reduce((a, d) => a + days[d], 0);
    return { today: days[today] || 0, last7, total: v.total || 0 };
  }
};

const sb = () => ({
  url: CONFIG.supabaseUrl,
  key: CONFIG.supabaseAnonKey,
  token: () => localStorage.getItem(K.token) || ''
});

async function rest(path, opts = {}) {
  const { url, key } = sb();
  const r = await fetch(`${url}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: key,
      Authorization: `Bearer ${opts.token || sb().token() || key}`,
      'content-type': 'application/json',
      Prefer: 'return=representation',
      ...(opts.headers || {})
    }
  });
  if (!r.ok) throw new Error((await r.text()) || r.statusText);
  return r.status === 204 ? null : r.json();
}

export const api = {
  mode: CONFIG.mode,
  async signIn(email, password) {
    if (CONFIG.mode === 'local') return { email };
    const r = await fetch(`${CONFIG.supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: CONFIG.supabaseAnonKey, 'content-type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!r.ok) throw new Error('بيانات الدخول غلط');
    const j = await r.json();
    localStorage.setItem(K.token, j.access_token);
    return { email: j.user.email };
  },
  signOut() { localStorage.removeItem(K.token); },
  async products() { return CONFIG.mode === 'local' ? local.products() : rest('products?select=*,colors(*),variants(*)&order=created_at.desc'); },
  async saveProduct(p) {
    if (CONFIG.mode === 'local') return local.saveProduct(p);
    return rest('products', { method: 'POST', body: JSON.stringify(p) });
  },
  async removeProduct(id) {
    if (CONFIG.mode === 'local') return local.removeProduct(id);
    return rest(`products?id=eq.${id}`, { method: 'DELETE' });
  },
  async orders() { return CONFIG.mode === 'local' ? local.orders() : rest('orders?select=*,order_items(*)&order=created_at.desc'); },
  async setOrder(number, status) {
    if (CONFIG.mode === 'local') return local.setOrder(number, status);
    return rest(`orders?number=eq.${number}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
  async visits() {
    if (CONFIG.mode === 'local') return local.visits();
    const [today, week, all] = await Promise.all([
      rest(`visits?select=count&at=gte.${new Date().toISOString().slice(0, 10)}`),
      rest(`visits?select=count&at=gte.${new Date(Date.now() - 7 * 864e5).toISOString()}`),
      rest('visits?select=count')
    ]);
    const sum = (rows) => rows.reduce((a, r) => a + (r.count || 1), 0);
    return { today: sum(today), last7: sum(week), total: sum(all) };
  }
};
