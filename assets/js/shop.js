import { PRODUCTS, COLORS } from './data.js';
import { mount, card, bindCards } from './ui.js';
import { favs, money, num, totalStock } from './store.js';

const params = new URLSearchParams(location.search);
const state = {
  q: params.get('q') || '',
  cat: params.get('cat') || '',
  sale: params.get('sale') === '1',
  fav: params.get('fav') === '1',
  sort: params.get('sort') || '',
  sizes: new Set(),
  colors: new Set(),
  price: ''
};

mount(state.cat || (state.sort === 'new' ? 'new' : state.sale ? 'sale' : ''));

const PRICE = [
  { id: 'lt1000', name: 'أقل من 1000', test: (p) => p.price < 1000 },
  { id: '1000-2000', name: '1000 – 2000', test: (p) => p.price >= 1000 && p.price <= 2000 },
  { id: 'gt2000', name: 'أكتر من 2000', test: (p) => p.price > 2000 }
];

const sizePool = [...new Set(PRODUCTS.flatMap((p) => p.sizes.map((s) => s.label)))];
const colorPool = COLORS.filter((c) => PRODUCTS.some((p) => p.colors.some((x) => x.family === c.family)));

document.querySelector('[data-fsizes]').innerHTML = sizePool.map((s) => `<button class="fopt" data-size="${s}">${s}</button>`).join('');
document.querySelector('[data-fcolors]').innerHTML = colorPool.map((c) => `<button class="fopt" data-color="${c.family}">${c.name}</button>`).join('');
document.querySelector('[data-fprice]').innerHTML = PRICE.map((p) => `<button class="fopt" data-price="${p.id}">${p.name}</button>`).join('');

const q = document.querySelector('[data-q]');
q.value = state.q;
let t;
q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = q.value.trim(); render(); }, 160); });

function match(p) {
  if (state.cat && p.cat !== state.cat) return false;
  if (state.sale && !p.compare) return false;
  if (state.fav && !favs.has(p.id)) return false;
  if (state.q) {
    const hay = `${p.name} ${p.kind} ${p.blurb}`;
    if (!hay.includes(state.q)) return false;
  }
  if (state.sizes.size && !p.sizes.some((s) => state.sizes.has(s.label) && s.qty > 0)) return false;
  if (state.colors.size && !p.colors.some((c) => state.colors.has(c.family))) return false;
  if (state.price) {
    const rule = PRICE.find((x) => x.id === state.price);
    if (rule && !rule.test(p)) return false;
  }
  return true;
}

function sortList(list) {
  const l = [...list];
  if (state.sort === 'new') l.sort((a, b) => (b.badge === 'جديد') - (a.badge === 'جديد'));
  if (state.sort === 'price-asc') l.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') l.sort((a, b) => b.price - a.price);
  return l;
}

function render() {
  const list = sortList(PRODUCTS.filter(match));
  document.querySelector('[data-grid]').innerHTML = list.map(card).join('');
  document.querySelector('[data-count]').textContent = `${num(list.length)} منتج`;
  document.querySelector('[data-empty]').hidden = list.length > 0;
  bindCards();
}

const fs = document.querySelector('[data-fsheet]');
document.querySelector('[data-open-filters]').addEventListener('click', () => fs.classList.add('on'));
fs.querySelectorAll('[data-close-f]').forEach((b) => b.addEventListener('click', () => fs.classList.remove('on')));

fs.addEventListener('click', (e) => {
  const b = e.target.closest('.fopt');
  if (!b) return;
  if (b.dataset.size) { toggle(state.sizes, b.dataset.size); b.classList.toggle('on'); }
  if (b.dataset.color) { toggle(state.colors, b.dataset.color); b.classList.toggle('on'); }
  if (b.dataset.price) {
    state.price = state.price === b.dataset.price ? '' : b.dataset.price;
    fs.querySelectorAll('[data-price]').forEach((x) => x.classList.toggle('on', x.dataset.price === state.price));
  }
});
document.querySelector('[data-apply]').addEventListener('click', () => { fs.classList.remove('on'); render(); });
document.querySelector('[data-reset]').addEventListener('click', () => {
  state.sizes.clear(); state.colors.clear(); state.price = '';
  fs.querySelectorAll('.fopt').forEach((x) => x.classList.remove('on'));
  render();
});

function toggle(set, v) { set.has(v) ? set.delete(v) : set.add(v); }

document.querySelectorAll('.filters .chip').forEach((c) => {
  if (c.getAttribute('href') && c.getAttribute('href') === 'shop.html' && !state.cat && !state.sale && !state.sort && !state.fav) c.classList.add('on');
});

render();
