import { api } from './api.js';
import { money, num } from './store.js';
import { toast } from './ui.js';

const app = document.querySelector('[data-app]');
const DEBUG = new URLSearchParams(location.search).get('debug') === '1';

const fix = (u) => (u && !/^(https?:|data:|\.\.\/|\/)/.test(u) ? '../' + u : u);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tel = (v) => String(v ?? '').replace(/[^0-9+]/g, '');

const S = { user: null, tab: 'home', products: [], orders: [], visits: null, editing: null };

const I = {
  phone: '<path d="M5 4h4l1.6 4-2 1.4a11 11 0 0 0 6 6l1.4-2 4 1.6v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16v4Z"/><path d="m14 6 4 4"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'
};
const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

function login() {
  const real = api.mode !== 'local';
  app.innerHTML = `
  <div class="login">
    <div class="adm-hdr" style="border:0;margin:0;padding:0 0 26px">
      <span class="logo" style="font-size:24px">خيط<span class="thread"></span></span>
      <span class="t">لوحة التحكم</span>
    </div>
    ${real ? '<h1>دخول الأدمن</h1><p>الإيميل والباسورد بتوع الأدمن بس. مفيش تسجيل جديد من هنا.</p>' : '<h1>معاينة لوحة التحكم</h1><p>دي معاينة تصميم، مش متوصلة بأي قاعدة بيانات ومفيش تسجيل دخول حقيقي. اللي بيتحفظ هنا بيتحفظ في المتصفح ده بس، ومفيش أوردرات بتوصل من الموقع.</p><button class="btn" style="height:46px;font-size:14px" data-preview>افتح المعاينة</button>'}
    ${real ? `
      <form data-login>
      <div class="f"><label>الإيميل</label><input type="email" name="email" autocomplete="username" required></div>
      <div class="f"><label>الباسورد</label><input type="password" name="password" autocomplete="current-password" required></div>
      <button class="btn" style="height:46px;font-size:14px">دخول</button>
      <p class="err" style="color:var(--thread);font-size:11.5px;margin-top:10px" data-err hidden></p>
      </form>
    ` : ''}
  </div>`;
  app.querySelector('[data-preview]')?.addEventListener('click', async () => {
    S.user = { email: 'preview' };
    await load();
  });
  app.querySelector('[data-login]')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      S.user = await api.signIn(f.email.value.trim(), f.password.value);
      await load();
    } catch (err) {
      const box = app.querySelector('[data-err]');
      box.hidden = false; box.textContent = err.message || 'الدخول فشل';
    }
  });
}

async function load() {
  S.products = await api.products();
  S.orders = await api.orders();
  S.visits = await api.visits();
  render();
}

function shell(content) {
  return `
  <div class="adm-hdr">
    <span class="t">لوحة التحكم<small>${api.mode === 'local' ? 'معاينة' : esc(S.user?.email || '')}</small></span>
    <button data-logout>خروج</button>
  </div>
  <div class="tabs2">
    <button data-tab="home" class="${S.tab === 'home' ? 'on' : ''}">نظرة عامة</button>
    <button data-tab="products" class="${S.tab === 'products' ? 'on' : ''}">المنتجات</button>
    <button data-tab="orders" class="${S.tab === 'orders' ? 'on' : ''}">الأوردرات</button>
  </div>
  ${DEBUG && api.mode === 'local' ? '<div class="banner">local preview mode: data lives in this browser only.</div>' : ''}
  ${content}`;
}

function stats() {
  const v = S.visits || { today: 0, last7: 0, total: 0 };
  const nw = S.orders.filter((o) => o.status === 'new').length;
  return `<div class="stats">
    <div class="stat"><b>${num(v.today)}</b><span>زيارات النهارده</span></div>
    <div class="stat"><b>${num(v.last7)}</b><span>آخر 7 أيام</span></div>
    <div class="stat"><b>${num(v.total)}</b><span>إجمالي الزيارات</span></div>
  </div>
  <div class="stats" style="grid-template-columns:1fr 1fr">
    <div class="stat"><b>${num(nw)}</b><span>أوردرات جديدة</span></div>
    <div class="stat"><b>${num(S.products.length)}</b><span>منتج</span></div>
  </div>`;
}

function ordersList(limit) {
  const list = limit ? S.orders.slice(0, limit) : S.orders;
  if (!list.length) return '<div class="empty">مفيش أوردرات لسه. الأوردرات الجديدة هتظهر هنا.</div>';
  return list.map((o) => `
    <div class="row">
      <div style="width:46px;height:46px;border-radius:50%;background:var(--bone);display:grid;place-items:center;font-size:12px;font-weight:600">${esc(String(o.name || '?').slice(0, 1))}</div>
      <div>
        <div class="nm">${esc(o.name)}</div>
        <div class="mt"><span dir="ltr" class="ltr">${esc(o.number)}</span> · ${money(o.total)} · ${esc(o.gov)}</div>
        <div class="mt"><span dir="ltr" class="ltr">${esc(o.phone)}</span></div>
        <span class="st ${o.status === 'new' ? 'new' : 'done'}">${o.status === 'new' ? 'جديد' : 'تم التنفيذ'}</span>
      </div>
      <div class="acts">
        <a class="call" href="tel:${tel(o.phone)}" aria-label="اتصل">${svg(I.phone)}</a>
        <button data-order="${esc(o.number)}" aria-label="${o.status === 'new' ? 'علّم كمنفّذ' : 'رجّع كجديد'}">${o.status === 'new' ? '✓' : '↺'}</button>
      </div>
    </div>`).join('');
}

function productsList() {
  if (!S.products.length) return '<div class="empty">مفيش منتجات</div>';
  return S.products.map((p) => `
    <div class="row">
      <img src="${esc(fix(p.colors?.[0]?.media?.[0]?.src || p.colors?.[0]?.media?.[0]?.url || ''))}" alt="">
      <div>
        <div class="nm">${esc(p.name)}</div>
        <div class="mt">${esc(p.kind)} · ${money(p.price)} · ${num((p.sizes || []).reduce((a, s) => a + (+s.qty || 0), 0))} في المخزون</div>
      </div>
      <div class="acts">
        <button data-edit="${esc(p.id)}" aria-label="تعديل">${svg(I.edit)}</button>
        <button data-del="${esc(p.id)}" aria-label="حذف">${svg(I.trash)}</button>
      </div>
    </div>`).join('');
}

function render() {
  if (!S.user) return login();
  let body = '';
  if (S.tab === 'home') {
    body = stats() + `<div class="panel"><div class="ph"><h2>آخر الأوردرات</h2><button data-tab="orders">الكل</button></div>${ordersList(3)}</div>`;
  } else if (S.tab === 'products') {
    body = `<div class="panel"><div class="ph"><h2>المنتجات</h2><button data-new>+ منتج</button></div>${productsList()}</div>`;
  } else {
    body = stats() + `<div class="panel"><div class="ph"><h2>كل الأوردرات</h2><span class="mt">${num(S.orders.length)}</span></div>${ordersList()}</div>`;
  }
  app.innerHTML = shell(body);
  app.querySelector('[data-logout]').addEventListener('click', () => { api.signOut(); S.user = null; render(); });
  app.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { S.tab = b.dataset.tab; render(); }));
  app.querySelectorAll('[data-order]').forEach((b) => b.addEventListener('click', async () => {
    const o = S.orders.find((x) => x.number === b.dataset.order);
    await api.setOrder(o.number, o.status === 'new' ? 'done' : 'new');
    await load(); toast('اتحدّث');
  }));
  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEditor(S.products.find((p) => p.id === b.dataset.edit))));
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('تحذف المنتج؟')) return;
    await api.removeProduct(b.dataset.del); await load(); toast('اتحذف');
  }));
  app.querySelector('[data-new]')?.addEventListener('click', () => openEditor(null));
}

function openEditor(p) {
  const isNew = !p;
  const draft = p ? JSON.parse(JSON.stringify(p)) : {
    id: 'p-' + Date.now().toString(36), name: '', kind: 'ملابس', cat: 'clothing', type: 'garment',
    price: 0, compare: 0, rating: 4.8, reviews: 0, badge: '', blurb: '', desc: '', details: [],
    material: '', dimensions: '', colors: [{ id: 'c1', name: 'رملي', hex: '#E3DACA', family: 'cream', media: [] }],
    sizes: [{ label: 'S', qty: 0 }, { label: 'M', qty: 0 }, { label: 'L', qty: 0 }, { label: 'XL', qty: 0 }]
  };
  const el = document.createElement('div');
  el.className = 'modal on';
  el.innerHTML = `
  <div class="scrim" data-x></div>
  <div class="box">
    <h2>${isNew ? 'منتج جديد' : 'تعديل المنتج'}</h2>
    <div class="f"><label>اسم المنتج</label><input data-f="name" value="${esc(draft.name)}"></div>
    <div class="f2">
      <div class="f"><label>النوع</label><select data-f="cat">
        <option value="bags" ${draft.cat === 'bags' ? 'selected' : ''}>شنط</option>
        <option value="clothing" ${draft.cat === 'clothing' ? 'selected' : ''}>ملابس</option>
      </select></div>
      <div class="f"><label>الشارة</label><input data-f="badge" value="${esc(draft.badge)}" placeholder="جديد / دفعة ٠٣"></div>
    </div>
    <div class="f2">
      <div class="f"><label>السعر</label><input dir="ltr" inputmode="numeric" data-f="price" type="number" value="${draft.price}"></div>
      <div class="f"><label>قبل الخصم</label><input dir="ltr" inputmode="numeric" data-f="compare" type="number" value="${draft.compare}"></div>
    </div>
    <div class="f"><label>وصف قصير</label><input data-f="blurb" value="${esc(draft.blurb)}"></div>

    <h2 style="margin-top:18px">الألوان والصور</h2>
    <div data-colors></div>
    <button class="btn ghost" style="height:40px;font-size:12.5px;margin-top:6px" data-add-color>+ لون</button>

    <h2 style="margin-top:20px">المخزون</h2>
    <div class="sizes-edit" data-sizes></div>

    <div class="save"><button class="btn" style="height:46px;font-size:14px" data-save>حفظ المنتج</button></div>
  </div>`;
  document.body.appendChild(el);

  const drawColors = () => {
    el.querySelector('[data-colors]').innerHTML = draft.colors.map((c, i) => `
      <div style="border:1px solid var(--line);border-radius:4px;padding:10px;margin-bottom:10px;background:#fff">
        <div class="f2">
          <div class="f"><label>اللون</label><input data-c="${i}" data-k="name" value="${esc(c.name)}"></div>
          <div class="f"><label>الكود</label><input dir="ltr" inputmode="text" data-c="${i}" data-k="hex" value="${esc(c.hex)}"></div>
        </div>
        <div class="media">
          ${c.media.map((m, j) => `<div class="m">${m.t === 'vid' ? `<video src="${esc(m.src)}" muted></video>` : `<img src="${esc(m.src)}" alt="">`}<button class="x" data-rmmedia="${i}|${j}">×</button></div>`).join('')}
          <button class="add" data-addmedia="${i}">+</button>
        </div>
      </div>`).join('');
  };
  const drawSizes = () => {
    el.querySelector('[data-sizes]').innerHTML = draft.sizes.map((s, i) => `
      <div class="s"><span>${esc(s.label)}</span><input type="number" min="0" value="${+s.qty || 0}" data-s="${i}"></div>`).join('');
  };
  drawColors(); drawSizes();

  el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-x]')) el.remove();
    const addC = e.target.closest('[data-add-color]');
    if (addC) {
      draft.colors.push({ id: 'c' + (draft.colors.length + 1), name: 'لون جديد', hex: '#CCCCCC', family: 'cream', media: [] });
      drawColors();
    }
    const am = e.target.closest('[data-addmedia]');
    if (am) {
      const i = +am.dataset.addmedia;
      const src = prompt('مسار الصورة أو الفيديو (مثال: assets/img/tee-beige-1.jpg)');
      if (src) {
        draft.colors[i].media.push({ t: /\.(mp4|webm)$/i.test(src) ? 'vid' : 'img', src });
        drawColors();
      }
    }
    const rm = e.target.closest('[data-rmmedia]');
    if (rm) {
      const [i, j] = rm.dataset.rmmedia.split('|').map(Number);
      draft.colors[i].media.splice(j, 1); drawColors();
    }
    if (e.target.closest('[data-save]')) {
      draft.name = el.querySelector('[data-f="name"]').value.trim() || draft.name;
      draft.badge = el.querySelector('[data-f="badge"]').value.trim();
      draft.blurb = el.querySelector('[data-f="blurb"]').value.trim();
      draft.price = +el.querySelector('[data-f="price"]').value || 0;
      draft.compare = +el.querySelector('[data-f="compare"]').value || 0;
      draft.cat = el.querySelector('[data-f="cat"]').value;
      draft.kind = draft.cat === 'bags' ? 'شنط' : 'ملابس';
      draft.type = draft.cat === 'bags' ? 'bag' : 'garment';
      el.querySelectorAll('[data-c]').forEach((inp) => { draft.colors[+inp.dataset.c][inp.dataset.k] = inp.value; });
      el.querySelectorAll('[data-s]').forEach((inp) => { draft.sizes[+inp.dataset.s].qty = +inp.value || 0; });
      await api.saveProduct(draft);
      el.remove(); await load(); toast('اتحفظ');
    }
  });
}

render();
