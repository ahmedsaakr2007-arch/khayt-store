import { PRODUCTS } from './data.js';
import { mount, toast, card, bindCards, promiseList, svg } from './ui.js';
import { product, moneyMarkup, discountMarkup, num, cart, favs, stockOf, totalStock } from './store.js';

const I = {
  bag: '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3c0 4.8-7.5 9.4-7.5 9.4Z"/>',
  wa: '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6Z"/><path d="M9 8.4c-.3 0-.7.1-.9.4-.3.3-.6.8-.6 1.4 0 1.9 1.8 4 3.7 4.6 1 .3 1.6.2 2-.2.3-.3.5-.7.4-1l-.9-.6c-.2-.1-.4 0-.5.1l-.4.5c-.1.2-.3.2-.5.1-1-.5-1.9-1.4-2.3-2.3-.1-.2 0-.4.1-.5l.4-.4c.1-.2.2-.3.1-.5l-.5-1.2c0-.2-.1-.2-.2-.2H9Z"/>',
  star: '<path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8L12 3Z"/>'
};

/* media paths in the catalogue are written from the site root; a product page one
   directory down (/p/<id>.html) has to prefix them, or every photo 404s. */
const SRC = (u) => /^(https?:|data:)/.test(u) ? u : u.replace(/^\//, '');
const id = new URLSearchParams(location.search).get('id')
  || (location.pathname.match(/\/p\/([a-z0-9-]+)(?:\.html)?$/i) || [])[1];
/* an unknown or stale id must never render a different product: send the reader to the shop. */
const p = product(id);
if (!p) {
  location.replace('shop.html');
  throw new Error('unknown product id: ' + id);
}

let ci = 0;
let mi = 0;
let size = (p.sizes.find((s) => s.qty > 0 && s.qty <= 3) || p.sizes.find((s) => s.qty > 0) || p.sizes[0]).label;
let qty = 1;

mount(p.cat);
document.title = `${p.name} — خيط`;

const color = () => p.colors[ci];
const media = () => color().media;
const stock = () => stockOf(p, size);
const off = p.compare ? Math.round((1 - p.price / p.compare) * 100) : 0;

function galleryHTML() {
  const m = media()[mi];
  const stage = m.t === 'vid'
    ? `<video src="${SRC(m.src)}" autoplay muted loop playsinline poster="${SRC(media()[0].src)}"></video>`
    : `<img src="${SRC(m.src)}" alt="${p.name} — ${color().name}">`;
  return `
  <section class="gallery">
    <div class="stage">
      ${stage}
      ${p.badge ? `<span class="tag">${p.badge}</span>` : ''}
      <span class="count">${num(mi + 1)} / ${num(media().length)}</span>
    </div>
    <div class="thumbs">
      ${media().map((x, i) => `
        <button class="${i === mi ? 'on' : ''}" data-mi="${i}" aria-label="صورة ${num(i + 1)}">
          ${x.t === 'vid'
            ? `<img src="${SRC(media()[0].src)}" alt=""><span class="play"><svg viewBox="0 0 24 24"><path d="M9 7.5 17 12l-8 4.5Z"/></svg></span>`
            : `<img src="${SRC(x.src)}" alt="">`}
        </button>`).join('')}
    </div>
  </section>`;
}

function sizesHTML() {
  if (p.type === 'bag') {
    return `<div class="opt">
      <div class="opt-h"><span>المواصفات</span></div>
      <ul class="promise" style="margin-top:0;border-top:0">
        <li style="padding:9px 0"><span>المقاس: <b>مقاس واحد</b></span></li>
        <li style="padding:9px 0"><span>الأبعاد: <b>${p.dimensions}</b></span></li>
        <li style="padding:9px 0"><span>المادة: <b>${p.material}</b></span></li>
      </ul>
    </div>`;
  }
  return `<div class="opt">
    <div class="opt-h"><span>المقاس</span><a class="guide" href="size-guide.html">دليل المقاسات ↗</a></div>
    <div class="sizes">
      ${p.sizes.map((s) => `<button data-size="${s.label}" class="${s.label === size ? 'on' : ''} ${s.qty === 0 ? 'out' : ''} ${s.qty > 0 && s.qty <= 3 ? 'is-low' : ''}" ${s.qty === 0 ? 'aria-disabled="true"' : ''}>${s.label}</button>`).join('')}
    </div>
  </div>`;
}

function infoHTML() {
  const low = p.type === 'garment' && stock() > 0 && stock() <= 3;
  return `
  <section class="info">
    <p class="eyebrow">خيط · ${p.kind}</p>
    <h1>${p.name}</h1>
    <p class="sub">${p.blurb}</p>

    <div class="rate">
      <span class="stars">${svg(I.star).repeat(5)}</span>
      <span>${num(p.rating.toFixed(1)).replace('.', '٫')}</span><i>· ${num(p.reviews)} تقييم</i>
    </div>

    <div class="price"><b>${moneyMarkup(p.price)}</b>${p.compare ? `<s>${moneyMarkup(p.compare)}</s><em class="discount" dir="rtl">${discountMarkup(off)}</em>` : ''}</div>
    <p class="vat">شامل الضريبة</p>

    <div class="opt">
      <div class="opt-h"><span>اللون: <b>${color().name}</b></span></div>
      <div class="swatches">
        ${p.colors.map((c, i) => `<button class="sw ${i === ci ? 'on' : ''}" style="--c:${c.hex}" data-ci="${i}" aria-label="${c.name}"></button>`).join('')}
      </div>
    </div>

    ${sizesHTML()}

    ${low ? `<p class="low"><i></i>آخر ${num(stock())} قطع في مقاس ${size}</p>` : ''}
    ${totalStock(p) === 0 ? `<p class="low"><i></i>خلص من المخزون</p>` : ''}

    <span class="qty-l">الكمية</span>
    <div class="qty">
      <button data-q="+" aria-label="زيادة">+</button>
      <span>${num(qty)}</span>
      <button data-q="-" aria-label="تقليل">−</button>
    </div>

    <button class="btn" data-add ${totalStock(p) === 0 ? 'disabled' : ''}>${svg(I.bag)}أضف للسلة</button>

    <div class="row2">
      <button class="ghost ${favs.has(p.id) ? 'on' : ''}" data-fav-btn>${svg(I.heart)}المفضلة</button>
      <a class="ghost wa" data-share>${svg(I.wa)}واتساب</a>
    </div>

    ${promiseList()}

    <div class="acc">
      <details open>
        <summary>التفاصيل<i></i></summary>
        <div class="body">${p.desc}
          <ul>${p.details.map((d) => `<li>${d}</li>`).join('')}</ul>
        </div>
      </details>
      ${p.fit ? `<details><summary>المقاس والقصّة<i></i></summary><div class="body"><div class="fit">${p.fit}</div></div></details>` : ''}
      ${p.type === 'bag' ? `<details><summary>الجلد والعناية<i></i></summary><div class="body">الجلد الطبيعي بيغمق لونه شوية مع الاستخدام، وده طبيعي. امسحه بقماشة ناشفة، وبعيد عن الماية والشمس المباشرة.</div></details>` : ''}
      <details><summary>الشحن والاسترجاع<i></i></summary><div class="body">الشحن 2–4 أيام عمل، والدفع عند الاستلام. تقدر ترجّع أو تبدّل خلال 14 يوم بشرط إن القطعة متلبستش والكارتونة موجودة.</div></details>
    </div>
  </section>`;
}

function relatedHTML() {
  const same = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).slice(0, 3);
  const other = PRODUCTS.filter((x) => x.id !== p.id && x.cat !== p.cat).slice(0, 1);
  const list = [...same, ...other].slice(0, 4);
  return `<section class="section related">
    <div class="section-head"><h2>ممكن يعجبك كمان</h2><a href="shop.html?cat=${p.cat}">شوف الكل</a></div>
    <div class="grid">${list.map(card).join('')}</div>
  </section>`;
}

function stickyHTML() {
  return `
  <div class="p"><b>${moneyMarkup(p.price)}</b><span>${color().name} · ${p.type === 'bag' ? 'مقاس واحد' : size}${stock() > 0 && stock() <= 3 ? ' · آخر ' + num(stock()) + ' قطع' : ''}</span></div>
  <button data-add-sticky ${totalStock(p) === 0 ? 'disabled' : ''}>أضف للسلة</button>`;
}

function render() {
  document.querySelector('[data-product]').innerHTML = galleryHTML() + infoHTML() + relatedHTML();
  let s = document.querySelector('[data-sticky]');
  if (!s) {
    s = document.createElement('div');
    s.className = 'sticky';
    s.setAttribute('data-sticky', '');
    document.body.appendChild(s);
  }
  s.innerHTML = stickyHTML();
  bind();
}

function bind() {
  const root = document.querySelector('[data-product]');
  root.querySelectorAll('[data-mi]').forEach((b) => b.addEventListener('click', () => { mi = +b.dataset.mi; render(); }));
  root.querySelectorAll('[data-ci]').forEach((b) => b.addEventListener('click', () => {
    ci = +b.dataset.ci; mi = 0;
    if (p.type === 'garment') {
      const avail = p.sizes.find((s) => s.qty > 0);
      if (stockOf(p, size) === 0 && avail) size = avail.label;
    }
    render();
  }));
  root.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('out')) return;
    size = b.dataset.size; qty = 1; render();
  }));
  root.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
    const max = Math.max(1, stock());
    qty = b.dataset.q === '+' ? Math.min(qty + 1, max) : Math.max(1, qty - 1);
    render();
  }));
  root.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', add));
  const st = document.querySelector('[data-add-sticky]');
  if (st) st.addEventListener('click', add);
  root.querySelector('[data-fav-btn]')?.addEventListener('click', (e) => {
    const on = favs.toggle(p.id);
    e.currentTarget.classList.toggle('on', on);
    toast(on ? 'اتضافت للمفضلة' : 'اتشالت من المفضلة');
  });
  const sh = root.querySelector('[data-share]');
  if (sh) sh.href = `https://wa.me/?text=${encodeURIComponent(p.name + ' من خيط — ' + location.href)}`;
  bindCards(root);
}

function add() {
  if (stock() === 0) return;
  cart.add(p.id, color().id, p.type === 'bag' ? 'مقاس واحد' : size, qty);
  toast('اتضافت للسلة');
}

render();
