const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return reply({ ok: false }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return reply({ ok: false }, 400);
  }

  const path = String(body.path || '/').slice(0, 120);
  const referrer = String(body.referrer || '').slice(0, 200);

  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/visits`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      prefer: 'return=minimal'
    },
    body: JSON.stringify({ path, referrer })
  });

  return reply({ ok: r.ok }, r.ok ? 202 : 502);
}
