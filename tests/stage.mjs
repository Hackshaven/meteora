// Checks the Stage's rules that are hard to reach in a browser, with a pretend relay: node tests/stage.mjs
import { Stage, MONTH } from '../src/talk.mjs';
globalThis.WebSocketRequestResponsePair ??= class {};
const ok = (n, v) => { console.log(v ? 'ok  ' : 'BAD ', n); if (!v) process.exitCode = 1; };
const kv = new Map(), socks = [], sock = a => { const s = { readyState: 1, got: [], a: JSON.stringify(a), send(t) { s.got.push(JSON.parse(t)); }, close() {}, serializeAttachment(x) { s.a = JSON.stringify(x); }, deserializeAttachment: () => JSON.parse(s.a) }; s.k = a.k; socks.push(s); return s; };
const stage = new Stage({ storage: { kv: { get: k => structuredClone(kv.get(k)), put: (k, v) => kv.set(k, v), delete: k => kv.delete(k) }, setAlarm() {}, deleteAlarm() {} }, getWebSockets: k => socks.filter(s => s.k === k), setWebSocketAutoResponse() {} }, {});
let n = 0, hold = []; const closed = [];
stage.sfu = async (method, path, body) => {
  if (path === '/sessions/new') return { sessionId: 's' + ++n };
  if (/close$/.test(path)) { closed.push(path.split('/')[2]); return {}; }
  if (body.sessionDescription) { await new Promise(r => hold.push(r)); return { sessionDescription: { sdp: 'x' } }; }
  return { sessionDescription: { sdp: 'x' }, tracks: body.tracks.map((t, i) => ({ mid: '' + i })) };
};
const tell = (s, m) => stage.webSocketMessage(s, JSON.stringify(m)), soon = () => new Promise(r => setTimeout(r, 5));
kv.set('talks', [{ id: 't', title: 'T', at: Date.now(), until: Date.now() + 1e7, hash: 'h' }]);
const host = sock({ k: 'host', n: 0, id: 't' }), pub = n => tell(host, { t: 'publish', n, sdp: 'x', tracks: [['0', 'screen']] });
const one = pub(1); await soon(); const two = pub(2); await soon(); hold[1](); await two; hold[0](); await one;
ok('a late answer does not replace a newer one', host.deserializeAttachment().pub.s === 's2' && !host.got.some(m => m.n === 1));
ok('and its connection is closed', closed.includes('s1'));
await tell(host, { t: 'live' }); ok('the talk uses the newer one', kv.get('live').s === 's2');
const inside = sock({ k: 'seat', i: 'a', n: 0, hand: -1 }), late = sock({ k: 'seat', i: 'b', n: 0, hand: -1 }), offers = s => s.got.filter(m => m.t === 'offer').length;
await tell(inside, { t: 'watch' }); ok('someone joins', offers(inside) === 1);
kv.set('used', { m: new Date().toISOString().slice(0, 7), n: MONTH + 1 });
await tell(late, { t: 'watch' }); ok('nobody new once the allowance is nearly gone', !offers(late) && late.got.some(m => m.t === 'no'));
await tell(host, { t: 'live' }); await tell(inside, { t: 'watch' }); ok('whoever was in stays in when the presenter shares again', offers(inside) === 2);
await tell(inside, { t: 'leave' }); await tell(inside, { t: 'watch' }); ok('but not after leaving', offers(inside) === 2);
