import { createClient } from 'npm:@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': 'https://nook-platform.vercel.app', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Credentials': 'true' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const client = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')!)['default']);
Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const body = await request.json().catch(() => ({})); const route = body.route;
  if (route === 'register') { const { email, password, username, first_name, last_name } = body; if (!email || !password || !username) return json({ error: 'Username, email, and password are required.' }, 422); const { data, error } = await client.auth.signUp({ email, password, options: { data: { username, first_name, last_name, full_name: `${first_name ?? ''} ${last_name ?? ''}`.trim(), account_type: 'store_owner', plan: 'paid', payment_status: 'paid' } } }); if (error) return json({ error: 'Unable to create account.' }, 400); return json({ ok: true, user: { id: data.user?.id }, needs_email_confirmation: !data.session }); }
  if (route === 'login') { let { email, username, password } = body; if (!email && username) { const { data } = await client.rpc('get_email_for_username', { candidate: username }); email = data; } if (!email || !password) return json({ error: 'Invalid username or password.' }, 401); const { data, error } = await client.auth.signInWithPassword({ email, password }); if (error) return json({ error: 'Invalid username or password.' }, 401); return json({ ok: true, session: data.session, user: data.user }); }
  return json({ error: 'Unsupported auth route.' }, 404);
});
