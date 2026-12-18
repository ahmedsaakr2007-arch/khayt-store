import { PRODUCTS } from './data.js';
import { mount, card, bindCards } from './ui.js';

mount('');

const fresh = [...PRODUCTS].filter((p) => p.badge === 'جديد' || p.badge === 'دفعة 03').slice(0, 4);
document.querySelector('[data-new]').innerHTML = fresh.map(card).join('');
bindCards();

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
