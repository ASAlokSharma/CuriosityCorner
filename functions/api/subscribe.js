// Cloudflare Pages Function -> POST /api/subscribe
// Secrets/vars (RESEND_API_KEY, OWNER_EMAIL, ...) come from Pages > Settings > Variables and Secrets.
import { handleSubscribe } from '../../lib/subscribe.js';

const json = (status, body, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

export async function onRequestPost({ request, env }) {
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return json(413, { ok: false, error: 'Request too large.' });
    data = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'Invalid request.' });
  }
  try {
    const { status, body } = await handleSubscribe(data, env);
    return json(status, body);
  } catch (err) {
    console.error(err);
    return json(500, { ok: false, error: 'Something went wrong. Please try again later.' });
  }
}

export const onRequest = () => json(405, { ok: false, error: 'Method not allowed' }, { Allow: 'POST' });
