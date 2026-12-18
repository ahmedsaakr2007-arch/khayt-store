import { mount, toast } from './ui.js';
import { cart, money, num } from './store.js';
import { orderText, waLink } from './whatsapp.js';

mount('');

const form = document.querySelector('[data-form]');
const sumEl = document.querySelector('[data-sum]');
const linesEl = document.querySelector('[data-lines]');

if (!cart.count()) {
  location.replace('cart.html');
}

sumEl.textContent = money(cart.total());
linesEl.innerHTML = `
  <h2 style="font-family:var(--display);font-size:15px;margin-bottom:10px">ملخص الأوردر</h2>
  ${cart.detailed().map((l) => `
    <div class="totals"><span>${l.p.name} · ${l.c.name} · ${l.size} × ${num(l.qty)}</span><span>${money(l.sum)}</span></div>`).join('')}
  <div class="totals"><span>الشحن</span><span>${cart.shipping() ? money(cart.shipping()) : 'مجاني'}</span></div>
  <div class="totals big"><span>الإجمالي</span><span>${money(cart.total())}</span></div>`;

const toLatin = (v) => v
  .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
  .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

const rules = {
  name: (v) => v.trim().length >= 3,
  phone: (v) => /^01[0125][0-9]{8}$/.test(toLatin(v).replace(/\s/g, '')),
  gov: (v) => !!v,
  address: (v) => v.trim().length >= 10
};

function check(el) {
  const rule = rules[el.name];
  if (!rule) return true;
  const ok = rule(el.value);
  el.closest('.field').classList.toggle('bad', !ok);
  return ok;
}

form.querySelectorAll('input,select,textarea').forEach((el) => {
  el.addEventListener('blur', () => check(el));
  el.addEventListener('input', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
});

let sending = false;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (sending) return;
  const fields = [...form.querySelectorAll('input,select,textarea')];
  const ok = fields.map(check).every(Boolean);
  if (!ok) {
    form.querySelector('.bad input, .bad select, .bad textarea')?.focus();
    toast('راجع الحقول اللي بالأحمر');
    return;
  }

  const fd = new FormData(form);
  const val = (k) => String(fd.get(k) || '').trim();
  const payload = {
    name: val('name'),
    phone: toLatin(val('phone')).replace(/\s/g, ''),
    gov: val('gov'),
    address: val('address'),
    note: val('note'),
    items: cart.detailed().map((l) => ({ name: l.p.name, color: l.c.name, size: l.size, qty: l.qty, sum: l.sum })),
    shipping: cart.shipping(),
    total: cart.total()
  };

  sending = true;
  const btn = form.querySelector('[data-submit]');
  btn.disabled = true;
  btn.textContent = 'بنفتح واتساب…';

  sessionStorage.setItem('khayt.order', JSON.stringify(payload));
  window.open(waLink(orderText(payload)), '_blank', 'noopener');
  cart.clear();
  location.href = 'thanks.html';
});
