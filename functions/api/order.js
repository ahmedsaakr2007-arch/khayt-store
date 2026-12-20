const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  });

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const WINDOW_MS = 60000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return reply({ error: 'not_configured' }, 503);
  }
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  if (tooMany(ip)) return reply({ error: 'too_many_requests' }, 429);

  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) return reply({ error: 'bad_type' }, 415);

  const raw = await request.text();
  if (raw.length > 20000) return reply({ error: 'too_large' }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: 'bad_json' }, 400);
  }

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 20).replace(/\s/g, '');
  const gov = clean(body.gov, 40);
  const address = clean(body.address, 400);
  const note = clean(body.note, 500);
  const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];

  if (name.length < 3) return reply({ error: 'invalid_name', field: 'name' }, 422);
  if (!/^01[0125][0-9]{8}$/.test(phone)) return reply({ error: 'invalid_phone', field: 'phone' }, 422);
  if (gov.length < 2) return reply({ error: 'invalid_gov', field: 'gov' }, 422);
  if (address.length < 10) return reply({ error: 'invalid_address', field: 'address' }, 422);
  if (!items.length) return reply({ error: 'invalid_items' }, 422);

  const lines = [];
  for (const item of items) {
    const id = clean(item.id, 60);
    const color = clean(item.color, 40);
    const size = clean(item.size, 40);
    const qty = Number.isInteger(item.qty) ? item.qty : 0;
    if (!id || !color || !size || qty < 1 || qty > 10) return reply({ error: 'invalid_items' }, 422);
    lines.push({ id, color, size, qty });
  }

  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/place_order`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json'
    },
    body: JSON.stringify({ payload: { name, phone, gov, address, note, items: lines } })
  });

  if (!r.ok) {
    const text = await r.text();
    const known = ['invalid_name', 'invalid_phone', 'invalid_gov', 'invalid_address', 'invalid_items', 'invalid_qty', 'unknown_item', 'out_of_stock'];
    const hit = known.find((k) => text.includes(k));
    return reply({ error: hit || 'server_error' }, hit ? 422 : 502);
  }

  return reply(await r.json(), 201);
}

export async function onRequestGet() {
  return reply({ error: 'method_not_allowed' }, 405);
}
