import { money, num } from './store.js';

export const SHOP_WHATSAPP = '200000000000';

export const waLink = (text, number = SHOP_WHATSAPP) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export function orderText(o) {
  const head = [
    'أوردر جديد من خيط',
    '',
    `الاسم: ${o.name}`,
    `الموبايل: ${o.phone}`,
    `المحافظة: ${o.gov}`,
    `العنوان: ${o.address}`
  ];
  if (o.note) head.push(`ملاحظات: ${o.note}`);
  const items = o.items.map((l) => `• ${l.name} · ${l.color} · ${l.size} × ${num(l.qty)}`);
  return [
    ...head,
    '',
    'القطع:',
    ...items,
    '',
    `الشحن: ${o.shipping ? money(o.shipping) : 'مجاني'}`,
    `الإجمالي: ${money(o.total)}`,
    'الدفع عند الاستلام'
  ].join('\n');
}
