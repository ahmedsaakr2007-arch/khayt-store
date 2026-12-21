import { mount, toast } from './ui.js';
import { cart, moneyMarkup, num, onChange } from './store.js';

mount('');

const root = document.querySelector('[data-cart]');
const bar = document.querySelector('[data-bar]');

function render() {
  const lines = cart.detailed();
  if (!lines.length) {
    root.innerHTML = `<div class="empty">السلة فاضية.<br><br><a class="link" href="shop.html">تسوق الدفعة</a></div>`;
    bar.hidden = true;
    return;
  }
  root.innerHTML = `
    ${lines.map((l) => `
      <div class="cart-line">
        <img src="${l.c.media[0].src}" alt="${l.p.name}">
        <div>
          <p class="nm">${l.p.name}</p>
          <p class="mt">${l.c.name} · ${l.size}</p>
          <div class="bot">
            <div class="qty">
              <button data-q="+" data-k="${l.pid}|${l.cid}|${l.size}" aria-label="زيادة">+</button>
              <span>${num(l.qty)}</span>
              <button data-q="-" data-k="${l.pid}|${l.cid}|${l.size}" aria-label="تقليل">−</button>
            </div>
            <span class="pr">${moneyMarkup(l.sum)}</span>
          </div>
          <button class="rm" data-rm="${l.pid}|${l.cid}|${l.size}">شيل من السلة</button>
        </div>
      </div>`).join('')}
    <div style="margin-top:22px">
      <div class="totals"><span>المجموع</span><span>${moneyMarkup(cart.subtotal())}</span></div>
      <div class="totals"><span>الشحن</span><span>${cart.shipping() ? moneyMarkup(cart.shipping()) : 'مجاني'}</span></div>
      <div class="totals big"><span>الإجمالي</span><span>${moneyMarkup(cart.total())}</span></div>
      <p class="note" style="margin-top:10px">الشحن مجاني على الأوردرات اللي فوق 2000 جنيه. الدفع عند الاستلام.</p>
    </div>`;

  bar.hidden = false;
  bar.querySelector('[data-total]').innerHTML = moneyMarkup(cart.total());
  bar.querySelector('[data-ship]').textContent = `${num(cart.count())} قطع · الدفع عند الاستلام`;

  root.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
    const [pid, cid, size] = b.dataset.k.split('|');
    const line = cart.detailed().find((l) => l.pid === pid && l.cid === cid && l.size === size);
    if (!line) return;
    cart.setQty(pid, cid, size, b.dataset.q === '+' ? line.qty + 1 : line.qty - 1);
  }));
  root.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
    const [pid, cid, size] = b.dataset.rm.split('|');
    cart.remove(pid, cid, size);
    toast('اتشالت من السلة');
  }));
}

onChange(render);
render();
