import { mount, toast } from './ui.js';
import { cart, money, num } from './store.js';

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

const rules = {
  name: (v) => v.trim().length >= 3,
  phone: (v) => /^01[0125][0-9]{8}$/.test(v.replace(/\s/g, '')),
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
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending) return;
  const fields = [...form.querySelectorAll('input,select,textarea')];
  const ok = fields.map(check).every(Boolean);
  if (!ok) {
    form.querySelector('.bad input, .bad select, .bad textarea')?.focus();
    toast('راجع الحقول اللي بالأحمر');
    return;
  }
  const btn = form.querySelector('[data-submit]');
  sending = true;
  btn.disabled = true;
  btn.textContent = 'بنأكد الأوردر…';

  const payload = {
    name: form.name.value.trim(),
    phone: form.phone.value.replace(/\s/g, ''),
    gov: form.gov.value,
    address: form.address.value.trim(),
    note: form.note.value.trim(),
    items: cart.detailed().map((l) => ({ id: l.pid, color: l.cid, size: l.size, qty: l.qty, price: l.p.price })),
    total: cart.total(),
    shipping: cart.shipping()
  };

  let order = null;
  try {
    const r = await fetch('/api/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.ok) order = await r.json();
  } catch {}

  if (!order) {
    order = { number: 'KH-' + Date.now().toString().slice(-6), total: payload.total, items: payload.items.length, name: payload.name };
  }

  sessionStorage.setItem('khayt.order', JSON.stringify({ ...payload, number: order.number, total: order.total ?? payload.total }));
  cart.clear();
  location.href = 'thanks.html';
});
