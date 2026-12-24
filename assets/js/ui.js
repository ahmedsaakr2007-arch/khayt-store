import { PRODUCTS, CATEGORIES } from './data.js';
import { cart, favs, moneyMarkup, discountMarkup, num, firstImage, totalStock, onChange } from './store.js';

const I = {
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3c0 4.8-7.5 9.4-7.5 9.4Z"/>',
  bag: '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".9" fill="currentColor" stroke="none"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="16" r="2.4"/>',
  mute: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="16" r="2.4"/><path d="M3 3l18 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  truck: '<path d="M3 8h11v9H3zM14 11h4l3 3v3h-7z"/><circle cx="7" cy="18.5" r="1.6"/><circle cx="17.5" cy="18.5" r="1.6"/>',
  ret: '<path d="M4 9h10a5 5 0 0 1 0 10H8"/><path d="m8 5-4 4 4 4"/>'
};
export const svg = (p, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

const DEBUG = new URLSearchParams(location.search).get('debug') === '1';

const logo = `<a class="logo" href="index.html" aria-label="خيط">خيط<span class="thread"></span></a>`;

export function header(active = '') {
  const n = cart.count();
  return `
  ${DEBUG ? '<div class="announce">design preview: the store is fictional and no order leaves this site</div>' : ''}
  <header class="hdr">
    <div class="side">
      <button class="icon" data-drawer aria-label="القائمة">${svg(I.menu)}</button>
      <a class="icon" href="shop.html" aria-label="بحث">${svg(I.search)}</a>
    </div>
    ${logo}
    <div class="side end">
      <button class="icon music" data-music aria-label="الموسيقى">${svg(I.mute)}</button>
      <a class="icon" href="shop.html?fav=1" aria-label="المفضلة">${svg(I.heart)}</a>
      <a class="icon" href="cart.html" aria-label="السلة">${svg(I.bag)}<span class="badge" ${n ? '' : 'hidden'}>${num(n)}</span></a>
    </div>
  </header>
  <nav class="cats">
    ${CATEGORIES.filter(c => c.id !== 'all').map(c => `<a href="shop.html?cat=${c.id}" class="${active === c.id ? 'on' : ''}">${c.name}</a>`).join('')}
    <a href="shop.html?sort=new" class="${active === 'new' ? 'on' : ''}">جديد</a>
    <a href="shop.html?sale=1" class="${active === 'sale' ? 'on' : ''}">تخفيضات</a>
    <a href="size-guide.html" class="${active === 'size' ? 'on' : ''}">دليل المقاسات</a>
  </nav>
  <div class="sheet" data-drawer-sheet>
    <div class="scrim" data-close></div>
    <div class="panel">
      <div class="sh"><h3>خيط</h3><button class="x" data-close aria-label="إغلاق">×</button></div>
      <ul class="fopts" style="gap:10px">
        <a class="fopt" href="shop.html">كل المنتجات</a>
        <a class="fopt" href="shop.html?cat=bags">شنط</a>
        <a class="fopt" href="shop.html?cat=clothing">ملابس</a>
        <a class="fopt" href="shop.html?sort=new">جديد</a>
        <a class="fopt" href="shop.html?sale=1">تخفيضات</a>
        <a class="fopt" href="shop.html?fav=1">المفضلة</a>
        <a class="fopt" href="size-guide.html">دليل المقاسات</a>
        <a class="fopt" href="policies.html">الشحن والاسترجاع</a>
        <a class="fopt" href="policies.html?tab=privacy">الخصوصية</a>
      </ul>
    </div>
  </div>`;
}

export function footer() {
  return `
  <footer class="foot">
    <div class="foot-links">
      <a href="policies.html?tab=shipping">سياسة الشحن</a>
      <a href="policies.html?tab=returns">الاسترجاع والاستبدال</a>
      <a href="policies.html?tab=privacy">الخصوصية</a>
      <a href="size-guide.html">دليل المقاسات</a>
    </div>
    <p class="foot-note">الصفحة دي نموذج تصميم: البراند مش حقيقي، ومفيش أوردر أو دفع بيتم.</p>
    <p class="foot-note sub"><b>خيط</b> — شنط وملابس، مخيطين بكميات صغيرة. الصور بترخيص يسمح بالاستخدام التجاري.</p>
  </footer>`;
}

const AR = Array.from({ length: 10 }, (_, i) => String.fromCharCode(0x660 + i));
const SEP = String.fromCharCode(0x66c);
const DEC = String.fromCharCode(0x66b);
const PCT = String.fromCharCode(0x66a);

const loc = (t) => t.replace(/[0-9]+(?:[.,][0-9]+)*%?/g, (m) =>
  m.replace(/[0-9]/g, (d) => AR[+d]).replace(/,/g, SEP).replace(/\./g, DEC).replace(/%/g, PCT));

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'CODE', 'PRE']);

function walk(node) {
  if (node.nodeType === 3) {
    const p = node.parentNode;
    if (!p || SKIP.has(p.tagName) || p.closest('[data-noloc]')) return;
    const v = loc(node.nodeValue);
    if (v !== node.nodeValue) node.nodeValue = v;
    return;
  }
  if (node.nodeType !== 1 || SKIP.has(node.tagName) || node.hasAttribute('data-noloc')) return;
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const p = n.parentNode;
    if (SKIP.has(p.tagName) || p.closest('[data-noloc]')) continue;
    const v = loc(n.nodeValue);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
}

export function arabize(root = document.body) {
  if (!root) return;
  walk(root);
  if (arabize.on) return;
  arabize.on = true;
  new MutationObserver((recs) => {
    recs.forEach((r) => {
      if (r.type === 'characterData') walk(r.target);
      else r.addedNodes.forEach(walk);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

export function mount(active = '') {
  const h = document.querySelector('[data-hdr]');
  const f = document.querySelector('[data-ftr]');
  if (h) h.innerHTML = header(active);
  if (f) f.innerHTML = footer();
  const t = document.querySelector('[data-toast]');
  if (!t) document.body.insertAdjacentHTML('beforeend', `<div class="toast" data-toast>${svg(I.check)}<span></span></div>`);
  bindDrawer();
  bindMusic();
  bindHeaderScroll();
  onChange(refreshBadge);
  refreshBadge();
  arabize();
}

function refreshBadge() {
  const b = document.querySelector('.hdr .badge');
  if (!b) return;
  const n = cart.count();
  b.textContent = num(n);
  b.hidden = n === 0;
}

function bindHeaderScroll() {
  const hdr = document.querySelector('.hdr');
  if (!hdr) return;
  /* the bar is fixed, so its height has to be held in the flow */
  const setH = () => document.documentElement.style.setProperty('--hdr-h', hdr.offsetHeight + 'px');
  setH();
  window.addEventListener('resize', setH, { passive: true });
  let last = window.pageYOffset || 0;
  let acc = 0;
  let tick = false;
  window.addEventListener('scroll', () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      const y = window.pageYOffset || 0;
      const dy = y - last;
      if (y < 8) {
        acc = 0;
        hdr.classList.remove('is-hidden');
      } else {
        if ((dy > 0 && acc < 0) || (dy < 0 && acc > 0)) acc = 0;
        acc += dy;
        if (acc > 10) {
          hdr.classList.add('is-hidden');
          acc = 10;
        } else if (acc < -8) {
          hdr.classList.remove('is-hidden');
          acc = -8;
        }
      }
      last = y;
      tick = false;
    });
  }, { passive: true });
}

function bindDrawer() {
  const sheet = document.querySelector('[data-drawer-sheet]');
  document.querySelectorAll('[data-drawer]').forEach((b) => b.addEventListener('click', () => sheet.classList.add('on')));
  sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => sheet.classList.remove('on')));
}

let audio = null;
function bindMusic() {
  const btn = document.querySelector('[data-music]');
  if (!btn) return;
  if (!audio) {
    audio = new Audio('assets/audio/bed.mp3');
    audio.loop = true;
    audio.volume = 0.35;
  }
  const on = sessionStorage.getItem('khayt.music') === '1';
  if (on) { audio.play().catch(() => {}); btn.classList.add('on'); btn.innerHTML = svg(I.music); }
  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      sessionStorage.setItem('khayt.music', '1');
      btn.classList.add('on'); btn.innerHTML = svg(I.music);
    } else {
      audio.pause();
      sessionStorage.setItem('khayt.music', '0');
      btn.classList.remove('on'); btn.innerHTML = svg(I.mute);
    }
  });
}

let toastTimer;
export function toast(msg) {
  const t = document.querySelector('[data-toast]');
  if (!t) return;
  t.querySelector('span').textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

export function card(p) {
  const out = totalStock(p) === 0;
  const off = p.compare ? Math.round((1 - p.price / p.compare) * 100) : 0;
  const sw = p.colors.map((c) => `<i style="background:${c.hex}"></i>`).join('');
  return `
  <a class="card ${out ? 'out' : ''}" href="product.html?id=${p.id}">
    <div class="ph">
      <img src="${firstImage(p)}" alt="${p.name}" loading="lazy">
      <span class="kind">${p.kind}</span>
      ${off ? `<bdi class="sale discount" dir="rtl">${discountMarkup(off)}</bdi>` : ''}
      <button class="fav ${favs.has(p.id) ? 'on' : ''}" data-fav="${p.id}" aria-label="المفضلة">${svg(I.heart)}</button>
    </div>
    <h3>${p.name}</h3>
    <p class="pr">${moneyMarkup(p.price)}</p>
    <div class="sw">${sw}</div>
  </a>`;
}

export function bindCards(root = document) {
  root.querySelectorAll('[data-fav]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const on = favs.toggle(b.dataset.fav);
      b.classList.toggle('on', on);
      toast(on ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
    });
  });
}

export function promiseList() {
  return `<ul class="promise">
    <li>${svg(I.truck)}<span><b>شحن 2–4 أيام</b> لكل المحافظات</span></li>
    <li>${svg(I.ret)}<span><b>استبدال أو استرجاع</b> خلال 14 يوم</span></li>
  </ul>`;
}
