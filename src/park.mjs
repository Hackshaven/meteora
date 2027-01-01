// Lets visitors see each other. One Park is one copy of the island with up to ROOM people in it.
// It passes on where people stand, waves and guided tours, and what's on the shared exhibits, never anyone's words,
// so there is nothing to moderate. It keeps nothing once a visitor leaves.
//
// A visitor sends:  ["p",x,y,z,heading,pose]   where they are: pose 0 on foot, 1 flying, 2 swimming, 3 out of sight,
//                                              5 on the balloon, 6 in the submersible, 7 in the P-3, 8 in an auditorium seat. Or 4 on the
//                                              monorail, where x is the train and y the seat, and nothing more is sent until they get off
//                   ["w"]                      a wave
//                   ["g",stop,free]            leading a tour at this stop, or stop -1 for no tour. free 1 lets the group explore
//                   ["f",id]                   following that visitor's tour, or -1 for nobody
//                   ["x",kind,...]             what they've put on a shared exhibit: kind 0 is the globe, 1 the weather map, and so on (SHOW)
// The Park sends:   ["hi",id,[[id,x,y,z,heading,pose,stop,free,follows],...],[[kind,age,...],...],time], then ["+",id], ["-",id]
//                   and the messages above with the sender's id in second place. For "x" that's ["x",id,kind,age,...], and
//                   ["no",id,kind,age,...] goes back to someone who tried while another visitor was using the exhibit.
import { DAILY } from './orbit.mjs';
export const ROOM = 30, COPIES = 4;
const IDS = 72, STALE = 80_000, OPEN = 1, GUIDED = 120_000;
const num = (v, lo, hi, step) => typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * step) / step : NaN;

// What an exhibit can be told, and nothing else. The one text is a dataset's id from TerraViz, which no page ever shows.
const SHOW = [
  v => [typeof v[0] === 'string' && /^([0-9A-Z]{26})?$/.test(v[0]) ? v[0] : NaN, num(v[1], 0, 1, 1), num(v[2], 0, 1e5, 10), num(v[3], -999, 999, 10), num(v[4], -3, 3, 100), num(v[5], 0, 1, 1), num(v[6], -1e4, 1e4, 100)], // dataset, playing, seconds in, facing, tilt, spinning, turned
  v => [num(v[0], -180, 180, 1000), num(v[1], -85, 85, 1000), num(v[2], 0, 12, 1000), num(v[3], 0, 7, 1), num(v[4], 0, 1, 1), num(v[5], 0, 1, 1), num(v[6], 0, 1, 1), num(v[7], -1, 9, 1)], // center, zoom, layers, saved storm day, replay, playing, step
  v => [num(v[0], 0, 1, 100)], // how warm the climate is, which melts the glacier
  v => [num(v[0], 1, 1, 1)], // a tsunami, from the moment it starts
  v => [num(v[0], 1, 1, 1)], // a rocket launch, the same way
  v => [num(v[0], 0, 1, 1), num(v[1], 0, 1, 1), num(v[2], -1, 60, 10)], // a storm on the prairie: running, makes a tornado, seconds in when the warning went out
  v => [num(v[0], 0, 1, 1)], // night, with the aurora out
  v => [num(v[0], 0, 1, 1000), num(v[1], 0, 1.1, 1000), num(v[2], 0, 1.1, 1000), num(v[3], 0, 3, 1), num(v[4], 0, 1e5, 100)], // the kelp forest: kelp, urchins, otters, orcas, years
  v => [num(v[0], -1, 4, 1), num(v[1], 0, 70, 10)], // a famous storm playing over one land, by its place in STORMS (replay.js) or -1 for none, and how many seconds in it was
];
// How long a choice stands before someone else can make another. A wave, a launch and a storm have to finish first
const TURN = [5_000, 5_000, 5_000, 60_000, 25_000, 45_000, 5_000, 2_000, 0], ONCE = 3;
// How long each famous storm plays, the same as in replay.js
const PLAYS = [65_000, 70_000, 49_000, 70_000, 65_000];
const turn = (k, s) => k === 8 ? (PLAYS[s[0]] || 0) - s[1] * 1000 : k === 5 && !s[0] ? 0 : TURN[k];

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
  // What an exhibit shows now. The visitor who chose it carries it, so it's gone once everyone has left
  shown(kind) { let n = null; for (const [, a] of this.people()) { const x = a.x?.[kind]; if (x && (!n || x.at > n.at)) n = x; } return n; }
  bye(ws, code = 1000, why = '') {
    const a = ws.deserializeAttachment(); this.pace.delete(ws);
    if (a && !a.gone && a.x) { const heir = this.people().find(([s, b]) => s !== ws && b.id !== a.id); if (heir) for (const k in a.x) { const n = this.shown(k), [s, b] = heir; if (!n || n.at <= a.x[k].at) { b.x = { ...b.x, [k]: { ...a.x[k], who: -1 } }; s.serializeAttachment(b); } } }
    if (a && !a.gone) { ws.serializeAttachment({ ...a, gone: 1 }); this.tell(['-', a.id], ws); }
    try { ws.close(code, why); } catch {}
  }
  // Phones often vanish without saying goodbye
  sweep(now) {
    if (now - this.swept < 20_000) return; this.swept = now;
    for (const [s, a] of this.people()) if (now - Math.max(a.at, +this.ctx.getWebSocketAutoResponseTimestamp(s) || 0) > STALE) this.bye(s, 1001, 'Lost touch');
  }
  // One Park, named orbit, has no visitors. It counts what Orbit's answers have cost today, in Cloudflare's units, and says when to stop (orbit.mjs)
  async spend(n, settles) {
    const day = Math.floor(Date.now() / 864e5); let s = await this.ctx.storage.get('orbit');
    // What's settled belongs to the day it was set aside on. If midnight has passed since, that day's count is gone
    if (settles && (settles !== day || s?.day !== day)) return new Response('' + day);
    if (s?.day !== day) s = { day, n: 0 };
    if (!settles && s.n + n > DAILY) return new Response('Spent', { status: 429 });
    s.n = Math.max(0, s.n + n); await this.ctx.storage.put('orbit', s); return new Response('' + day);
  }
  async fetch(request) {
    const u = new URL(typeof request === 'string' ? request : request.url); if (u.pathname === '/spend') return this.spend(+u.searchParams.get('n') || 0, +u.searchParams.get('day') || 0);
    const now = Date.now(); this.swept = 0; this.sweep(now);
    const here = this.people(); if (here.length >= ROOM) return new Response('Full', { status: 503 });
    const used = new Set(here.map(([, a]) => a.id)), free = [...Array(IDS).keys()].filter(i => !used.has(i));
    const id = free[crypto.getRandomValues(new Uint32Array(1))[0] % free.length], [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, at: now, p: [0, 0, 0, 0, 3], g: -1, free: 0, f: -1 });
    server.send(JSON.stringify(['hi', id, here.map(([, a]) => [a.id, ...a.p, a.g, a.free, a.f]), SHOW.flatMap((_, k) => { const x = this.shown(k); return x ? [[k, now - x.at, ...x.s]] : []; }), now]));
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
    if (m[0] === 'p') { const v = [num(m[1], -900, 900, 10), num(m[2], -80, 600, 10), num(m[3], -900, 900, 10), num(m[4], -7, 7, 100), num(m[5], 0, 8, 1)]; if (v.some(Number.isNaN)) return; a.p = v; out = ['p', a.id, ...v]; }
    else if (m[0] === 'w') { if (now - (a.w || 0) < 1500) return; a.w = now; out = ['w', a.id]; }
    else if (m[0] === 'g') { const g = num(m[1], -1, 99, 1); if (Number.isNaN(g)) return; a.g = g; a.free = m[2] === 1 ? 1 : 0; if (g >= 0) a.f = -1; out = ['g', a.id, a.g, a.free]; }
    else if (m[0] === 'f') { const f = num(m[1], -1, IDS - 1, 1); if (Number.isNaN(f) || f === a.id) return; a.f = f; if (f >= 0) a.g = -1; out = ['f', a.id, f]; }
    else if (m[0] === 'x') {
      const k = m[1], s = SHOW[k]?.(m.slice(2)); if (!s || s.some(Number.isNaN)) return;
      // People take turns. A guide with a group keeps the exhibit longer
      const cur = this.shown(k), all = this.people(), by = cur && (cur.who !== a.id || k === ONCE) && all.find(([, b]) => b.id === cur.who)?.[1];
      if (by && now - cur.at < (k < ONCE && by.g >= 0 && all.some(([, b]) => b.f === by.id) ? GUIDED : turn(k, cur.s))) { a.at = now; ws.serializeAttachment(a); ws.send(JSON.stringify(['no', cur.who, k, now - cur.at, ...cur.s])); return; }
      a.x = { ...a.x, [k]: { who: a.id, at: Math.max(now, (cur?.at || 0) + 1), s } }; out = ['x', a.id, k, 0, ...s];
    }
    else return;
    a.at = now; ws.serializeAttachment(a); this.tell(out, ws); this.sweep(now);
  }
  webSocketClose(ws) { this.bye(ws); }
  webSocketError(ws) { this.bye(ws); }
}
