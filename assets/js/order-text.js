import { money, num } from './store.js';

export function orderText(o) {
  const head = [
    'أوردر جديد من خيط',
    '',
    `الاسم: ${o.name}`,
    `الموبايل: ${o.phone}`,
    `المحافظة: ${o.gov}`,
    `العنوان: ${o.address}`
  ];
  if (o.number) head.push(`رقم الأوردر: ${o.number}`);
  if (o.note) head.push(`ملاحظات: ${o.note}`);
  const items = o.items.map((l) => `• ${l.name} · ${l.color} · ${l.size} × ${num(l.qty)}`);
  return [
    ...head,
    '',
    'القطع:',
    ...items,
    '',
    `الشحن: ${o.shipping ? money(o.shipping) : 'مجاني'}`,
    `الإجمالي: ${money(o.total)}`
  ].join('\n');
}
