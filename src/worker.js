// Serves Meteora behind one shared password, the same way the Science Circle page is shared.
// The password is the Worker's PASSWORD secret; nothing here contains it. Changing it signs everyone out.
const COOKIE = '__Host-meteora', DAYS = 30;
const enc = new TextEncoder();
const HEADERS = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "frame-ancestors 'none'" };
// Forgiving about capitals and about spaces instead of dashes, for people typing on a phone.
const tidy = s => String(s || '').normalize('NFKC').trim().toLowerCase().replace(/[\s\u2010-\u2015-]+/g, '-');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

async function sign(password, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode('meteora:' + tidy(password)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
function same(a, b) { // compares without stopping early
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function allowed(request, env) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=(\\d+)\\.([0-9a-f]{64})(?:;|$)'));
  return !!m && +m[1] > Date.now() / 1000 && same(m[2], await sign(env.PASSWORD, 'until ' + m[1]));
}
function door(status, note = '') {
  return new Response(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Meteora</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:24px;background:#0b3a4a;color:#fff;font:17px/1.5 system-ui,sans-serif}
form{width:min(400px,100%)}h1{font-size:44px;line-height:1;margin:0 0 10px}p{margin:0 0 20px}label{display:block;font-weight:600;margin-bottom:6px}
input{width:100%;min-height:50px;padding:0 14px;border:0;border-radius:10px;background:#fff;color:#10303b;font:18px system-ui,sans-serif}
button{margin-top:12px;width:100%;min-height:50px;border:0;border-radius:10px;background:#ff6a3d;color:#210b02;font:600 17px system-ui,sans-serif;cursor:pointer}
:focus-visible{outline:3px solid #fff;outline-offset:3px}.bad{background:#fff4dc;color:#8a1f17;border-radius:10px;padding:10px 14px}</style></head>
<body><form method="post" action="/"><h1>Meteora</h1><p>The island is shared by invitation. Enter the password you were given.</p>${note ? `<p class="bad" role="alert">${note}</p>` : ''}
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required autofocus><button>Open</button></form></body></html>`,
    { status, headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol === 'http:' && !local) { url.protocol = 'https:'; return Response.redirect(url.href, 301); } // never ask for the password unencrypted
    if (!tidy(env.PASSWORD)) return door(503, 'This page isn’t set up yet.');
    if (request.method === 'POST') {
      const who = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (env.TRIES && !(await env.TRIES.limit({ key: who })).success) return door(429, 'Too many tries. Wait a minute, then try again.');
      if (+request.headers.get('Content-Length') > 4096) return door(413, 'That password is too long.');
      let given = '';
      try { given = (await request.formData()).get('password'); } catch (e) {}
      if (!same(await sign(given, 'check'), await sign(env.PASSWORD, 'check'))) return door(401, 'That password didn’t work. Check it and try again.');
      const until = Math.floor(Date.now() / 1000) + DAYS * 86400;
      return new Response(null, { status: 303, headers: { ...HEADERS, Location: '/', 'Cache-Control': 'no-store', 'Set-Cookie': `${COOKIE}=${until}.${await sign(env.PASSWORD, 'until ' + until)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed', { status: 405, headers: { ...HEADERS, Allow: 'GET, HEAD, POST' } });
    if (!(await allowed(request, env))) return door(401);
    const file = await env.ASSETS.fetch(request);
    const out = new Response(file.body, file);
    for (const [k, v] of Object.entries(HEADERS)) out.headers.set(k, v);
    out.headers.set('Cache-Control', 'private, no-cache'); // always asks whether a file changed, so an update shows at once
    out.headers.set('Vary', 'Cookie');
    return out;
  },
};
