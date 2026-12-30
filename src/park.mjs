// Lets visitors see each other. One Park is one copy of the island with up to ROOM people in it.
// It passes on where people stand, waves and guided tours, always as numbers and never as words,
// so there is nothing to moderate. It keeps nothing once a visitor leaves.
//
// A visitor sends:  ["p",x,y,z,heading,pose]   where they are: pose 0 on foot, 1 flying, 2 swimming, 3 out of sight on a ride
//                   ["w"]                      a wave
//                   ["g",stop,free]            leading a tour at this stop, or stop -1 for no tour. free 1 lets the group explore
//                   ["f",id]                   following that visitor's tour, or -1 for nobody
// The Park sends:   ["hi",id,[[id,x,y,z,heading,pose,stop,free,follows],...]], then ["+",id], ["-",id]
//                   and the messages above with the sender's id in second place.
export const ROOM = 30, COPIES = 4;
const IDS = 72, STALE = 80_000, OPEN = 1;
const num = (v, lo, hi, step) => typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * step) / step : NaN;

// The one door in. Browsers let any website open a socket, so this checks that the page is the island's own.
export async function together(request, env) {
  const no = (s, m) => new Response(m, { status: s, headers: { 'Cache-Control': 'no-store' } });
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return no(426, 'This is only for the island');
  let from = ''; try { from = new URL(request.headers.get('Origin')).host; } catch {}
  if (from !== new URL(request.url).host) return no(403, 'This is only for the island');
  if (!env.PARK) return no(503, 'Visits together are off');
  const { success } = await env.DOOR.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
  if (!success) return no(429, 'Too many tries');
  for (let i = 1; i <= COPIES; i++) { const r = await env.PARK.getByName('park-' + i).fetch(request); if (r.status !== 503) return r; }
  return no(503, 'The island is full');
}

export class Park {
  constructor(ctx) {
    this.ctx = ctx; this.pace = new Map(); this.swept = 0;
    // Answered without waking the Park, so an idle visitor costs nothing
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  // Everyone here, with what we know of them. It lives on the sockets, because the Park sleeps between messages.
  people() { return this.ctx.getWebSockets().filter(s => s.readyState === OPEN).map(s => [s, s.deserializeAttachment()]).filter(([, a]) => a && !a.gone); }
  tell(m, but) { const t = JSON.stringify(m); for (const [s] of this.people()) if (s !== but) try { s.send(t); } catch {} }
  bye(ws, code = 1000, why = '') {
    const a = ws.deserializeAttachment(); this.pace.delete(ws);
    if (a && !a.gone) { ws.serializeAttachment({ ...a, gone: 1 }); this.tell(['-', a.id], ws); }
    try { ws.close(code, why); } catch {}
  }
  // Phones often vanish without saying goodbye
  sweep(now) {
    if (now - this.swept < 20_000) return; this.swept = now;
    for (const [s, a] of this.people()) if (now - Math.max(a.at, +this.ctx.getWebSocketAutoResponseTimestamp(s) || 0) > STALE) this.bye(s, 1001, 'Lost touch');
  }
  async fetch() {
    const now = Date.now(); this.swept = 0; this.sweep(now);
    const here = this.people(); if (here.length >= ROOM) return new Response('Full', { status: 503 });
    const used = new Set(here.map(([, a]) => a.id)), free = [...Array(IDS).keys()].filter(i => !used.has(i));
    const id = free[crypto.getRandomValues(new Uint32Array(1))[0] % free.length], [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, at: now, p: [0, 0, 0, 0, 3], g: -1, free: 0, f: -1 });
    server.send(JSON.stringify(['hi', id, here.map(([, a]) => [a.id, ...a.p, a.g, a.free, a.f])]));
    this.tell(['+', id], server);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, text) {
    const now = Date.now(), a = ws.deserializeAttachment(); if (!a || a.gone) return;
    // The island sends about 4 a second. Allow bursts, and hang up on anything much faster
    const p = this.pace.get(ws) || { n: 40, t: now }; p.n = Math.min(40, p.n + (now - p.t) * .008) - 1; p.t = now; this.pace.set(ws, p);
    if (p.n < 0) return this.bye(ws, 1008, 'Too fast');
    let m; try { m = typeof text === 'string' && text.length < 120 ? JSON.parse(text) : null; } catch {}
    if (!Array.isArray(m)) return this.bye(ws, 1008, 'Not understood');
    let out;
    if (m[0] === 'p') { const v = [num(m[1], -600, 600, 10), num(m[2], -80, 200, 10), num(m[3], -600, 600, 10), num(m[4], -7, 7, 100), num(m[5], 0, 3, 1)]; if (v.some(Number.isNaN)) return; a.p = v; out = ['p', a.id, ...v]; }
    else if (m[0] === 'w') { if (now - (a.w || 0) < 1500) return; a.w = now; out = ['w', a.id]; }
    else if (m[0] === 'g') { const g = num(m[1], -1, 99, 1); if (Number.isNaN(g)) return; a.g = g; a.free = m[2] === 1 ? 1 : 0; if (g >= 0) a.f = -1; out = ['g', a.id, a.g, a.free]; }
    else if (m[0] === 'f') { const f = num(m[1], -1, IDS - 1, 1); if (Number.isNaN(f) || f === a.id) return; a.f = f; if (f >= 0) a.g = -1; out = ['f', a.id, f]; }
    else return;
    a.at = now; ws.serializeAttachment(a); this.tell(out, ws); this.sweep(now);
  }
  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
}
