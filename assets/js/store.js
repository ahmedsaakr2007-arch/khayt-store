import { PRODUCTS } from './data.js';

const CART = 'khayt.cart';
const FAVS = 'khayt.favs';
const SID = 'khayt.sid';

const D = (n) => String(n).replace(/[0-9]/g, (d) => String.fromCharCode(0x660 + (+d)));
const SEP = String.fromCharCode(0x66c);
const DEC = String.fromCharCode(0x66b);

export const money = (n, cur = true) => {
  const s = Math.round(n).toLocaleString('en-US').replace(/,/g, SEP);
  const ar = s.replace(/[0-9]/g, (d) => String.fromCharCode(0x660 + (+d)));
  return cur ? `${ar} ج.م` : ar;
};

export const num = (n) => String(n).replace(/[0-9]/g, (d) => String.fromCharCode(0x660 + (+d)));

export const moneyMarkup = (n, cur = true) => {
  const amount = money(n, false);
  return cur
    ? `<span class="money" dir="rtl"><bdi class="money-amount" dir="ltr">${amount}</bdi><bdi class="money-currency" dir="rtl">ج.م</bdi></span>`
    : `<bdi class="money" dir="ltr">${amount}</bdi>`;
};

export const discountMarkup = (n) => `<span>${num(n)}</span><span>٪</span><span>-</span>`;
export const dec = (n) => String(n).replace('.', DEC).replace(/[0-9]/g, (d) => String.fromCharCode(0x660 + (+d)));

const read = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const product = (id) => PRODUCTS.find((p) => p.id === id) || null;
export const colorOf = (p, cid) => p.colors.find((c) => c.id === cid) || p.colors[0];
export const stockOf = (p, label) => (p.sizes.find((s) => s.label === label) || {}).qty ?? 0;
export const totalStock = (p) => p.sizes.reduce((a, s) => a + s.qty, 0);
export const firstImage = (p) => {
  const c = p.colors[0];
  const m = c.media.find((x) => x.t === 'img') || c.media[0];
  return m.src;
};

export const cart = {
  all: () => read(CART, []),
  count() { return this.all().reduce((a, l) => a + l.qty, 0); },
  add(pid, cid, size, qty = 1) {
    const p = product(pid);
    const max = stockOf(p, size);
    const lines = this.all();
    const i = lines.findIndex((l) => l.pid === pid && l.cid === cid && l.size === size);
    if (i > -1) lines[i].qty = Math.min(lines[i].qty + qty, max);
    else lines.push({ pid, cid, size, qty: Math.min(qty, max) });
    write(CART, lines); emit();
    return true;
  },
  setQty(pid, cid, size, qty) {
    const lines = this.all();
    const l = lines.find((x) => x.pid === pid && x.cid === cid && x.size === size);
    if (!l) return;
    l.qty = Math.max(1, Math.min(qty, stockOf(product(pid), size)));
    write(CART, lines); emit();
  },
  remove(pid, cid, size) {
    write(CART, this.all().filter((l) => !(l.pid === pid && l.cid === cid && l.size === size)));
    emit();
  },
  clear() { write(CART, []); emit(); },
  detailed() {
    return this.all().map((l) => {
      const p = product(l.pid);
      const c = colorOf(p, l.cid);
      return { ...l, p, c, sum: p.price * l.qty };
    }).filter((l) => l.p);
  },
  subtotal() { return this.detailed().reduce((a, l) => a + l.sum, 0); },
  shipping() { const s = this.subtotal(); return s === 0 || s >= 2000 ? 0 : 60; },
  total() { return this.subtotal() + this.shipping(); }
};

export const favs = {
  all: () => read(FAVS, []),
  has: (id) => favs.all().includes(id),
  toggle(id) {
    const a = favs.all();
    const i = a.indexOf(id);
    if (i > -1) a.splice(i, 1); else a.push(id);
    write(FAVS, a); emit();
    return i === -1;
  }
};

export const sessionId = () => {
  let s = localStorage.getItem(SID);
  if (!s) { s = 's' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(SID, s); }
  return s;
};

const listeners = [];
export const onChange = (fn) => listeners.push(fn);
const emit = () => listeners.forEach((fn) => fn());
