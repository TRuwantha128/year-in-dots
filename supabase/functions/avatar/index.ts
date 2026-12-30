// Returns the signed-in person's own account picture, so the page can draw it into the film
// even when LinkedIn, Google or GitHub does not let other sites read the image directly.
const HOSTS = /(^|\.)(licdn\.com|googleusercontent\.com|githubusercontent\.com)$/;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, x-client-info, content-type' };
const no = (status: number) => new Response(null, { status, headers: CORS });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const who = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', {
    headers: { authorization: req.headers.get('authorization') ?? '', apikey: req.headers.get('apikey') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '' },
  });
  if (!who.ok) return no(401);
  const user = await who.json();
  const ids = user.identities ?? [];
  const d = (ids.find((i: any) => i.provider === 'linkedin_oidc') ?? ids[0])?.identity_data ?? {};
  let u: URL;
  try { u = new URL(d.picture ?? d.avatar_url); } catch { return no(404); }
  if (u.protocol !== 'https:' || !HOSTS.test(u.hostname)) return no(404);
  const pic = await fetch(u, { redirect: 'error' }).catch(() => null);
  const type = pic?.headers.get('content-type') ?? '';
  if (!pic?.ok || !/^image\/(jpeg|png|webp|gif)/.test(type)) return no(404);
  const body = await pic.arrayBuffer();
  if (body.byteLength > 5_000_000) return no(404);
  return new Response(body, { headers: { ...CORS, 'content-type': type, 'cache-control': 'private, max-age=300' } });
});
