// Checks the Worker's side of Orbit, the backup and then TerraViz's service, without the island, the internet or the AI: node tests/ask.mjs
import { orbit, check, prompt, DAILY, HOLD } from '../src/orbit.mjs';
import { Park } from '../src/park.mjs';
globalThis.WebSocketRequestResponsePair ??= class {};
const say = (n, ok) => { console.log(ok ? 'ok  ' : 'BAD ', n); if (!ok) process.exitCode = 1; };
const A = 'A'.repeat(26), B = 'B'.repeat(26), TOUR = 'C'.repeat(26), all = [{ id: A, title: 'Hurricane Season 2017' }, { id: B, title: 'Sea Ice' }], found = [{ id: A, t: 'Hurricane Season 2017', about: '' }];
say('loads what was asked for', check({ say: 'Here.', act: 'load', id: A }, 'Show me 2017', found).act === 'load');
const A2 = { say: 'Hurricane Season 2017 is now shown.', act: 'load', id: A };
say('a no is a no, and does not claim otherwise', ["Don't load hurricanes; just explain them", 'Don’t show me that', 'Explain it without loading anything'].every(q => { const r = check(A2, q, found); return r.act === 'offer' && !/shown/.test(r.say); }));
say('nor in other words', ["I'm showing you the 2017 season.", 'The 2017 season is loading.'].every(say => check({ ...A2, say }, 'Why do storms spin?', found).say === 'I can show you Hurricane Season 2017.'));
say('a yes is only for what was offered', check(A2, 'yes please', found, A).act === 'load' && check(A2, 'yes please', found, B).act === 'offer' && check(A2, 'ok', found).act === 'offer');
say('only offers when it was not', check({ say: 'Here.', act: 'load', id: A }, 'Why do hurricanes spin?', found).act === 'offer');
const mood = (say, mood, q = 'q') => check({ say, act: 'none', mood }, q, found).mood;
say('passes a mood on, and only a real one', mood('Hi!', 'happy') === 'happy' && mood('Hi!', 'furious') === 'plain' && check({ say: 'x', act: 'none' }, 'q', found).mood === 'plain');
say('is never cheerful about harm', mood('That storm killed 64 people.', 'excited') === 'solemn' && mood('Go to a basement.', 'happy', 'A tornado is coming, is this an emergency?') === 'solemn' && mood('The Dead Sea is very salty.', 'surprised') === 'surprised');
say('nods by its own words', mood('Yes, tiny plants make it.', 'plain') === 'yes' && mood('No, I am an AI.', 'happy') === 'no' && mood('It is the largest hot desert.', 'yes') === 'plain' && mood('No, I have nothing on that.', 'unsure') === 'unsure' && mood('No one knows.', 'plain') === 'plain');
say('is unsure when it could not', check({ say: 'Here!', act: 'face', mood: 'happy' }, 'q', found).mood === 'unsure');
say('nods only for words that are shown', check({ say: 'Yes, it is now shown.', act: 'load', id: A, mood: 'happy' }, 'Why do hurricanes spin?', found).mood === 'happy' && check({ say: 'Yes, here it is.', act: 'load', id: A }, 'Show me 2017', found).mood === 'yes');
say('stays solemn when it could not', ['load', 'face'].every(act => { const r = check({ say: 'Here.', act, id: B, lon: 999, mood: 'solemn' }, 'Show me where the storm killed people', found); return r.act === 'none' && r.mood === 'solemn'; }));
say('ignores a dataset it was not given', check({ say: 'Here.', act: 'load', id: B }, 'Show me ice', found).act === 'none');
say('ignores an action that does not exist, and a wild longitude', check({ say: 'x', act: 'delete' }, 'q', found).act === 'none' && check({ say: 'x', act: 'face', lon: 999 }, 'q', found).act === 'none');
say('does not claim what it did not do', !/Australia/.test(check({ say: 'Here is Australia.', act: 'face' }, 'q', found).say) && !/Here/.test(check({ say: 'Here.', act: 'load', id: B }, 'Show me ice', found).say));
say('never says an id', !check({ say: 'See ' + A, act: 'none' }, 'q', found).say.includes(A));
say('nothing usable is no answer', check('nonsense', 'q', found) === null && check({ act: 'none' }, 'q', found) === null);

const kept = new Map(), park = new Park({ setWebSocketAutoResponse() {}, storage: { get: async k => kept.get(k), put: async (k, v) => void kept.set(k, v) } });
let runs = 0, reply = { response: { say: 'Hello.', act: 'none' }, usage: { prompt_tokens: 400, completion_tokens: 30, neurons: 12.2 } }, seen, ok = true, asked = [], hidden = '', fails = 0;
const env = { PARK: { getByName: () => park }, ASK: { limit: async () => ({ success: ok }) }, AI: { run: async (m, o) => { runs++; seen = o; if (reply instanceof Error) throw reply; return reply; } } };
const json = (o, s = 200) => Response.json(o, { status: s }), help = { json, oops: (s, m) => json({ error: m }, s), shown: async () => all, dataset: async () => all[1], showable: async id => id !== hidden, ask: async p => { asked.push(p); if (fails) throw Error('down'); return { datasets: [{ id: TOUR, title: 'A tour' }, { id: A, abstract_snippet: 'Storms.' }] }; } };
const go = (b, h = {}, e = env) => orbit(new Request('https://island.test/orbit/ask', { method: 'POST', headers: { Origin: 'https://island.test', 'Content-Type': 'application/json', ...h }, body: typeof b === 'string' ? b : JSON.stringify(b) }), e, help);
let r = await go({ q: 'Hi', cur: B, h: [['a', 'b'], ['c', 'd'], ['e', 'f'], 'junk', [1, 2]] });
say('answers', r.status === 200 && (await r.json()).say === 'Hello.'); say('counts what it cost', kept.get('orbit').n === 13);
say('knows what is on the globe, and leaves tours out', /ON THE GLOBE: Sea Ice/.test(seen.messages[0].content) && !seen.messages[0].content.includes(TOUR));
await go({ q: 'yes please', last: A, h: [['a', 'b']] }); say('takes what TerraViz keeps off globes out', await (async () => { hidden = A; await go({ q: 'Hi' }); hidden = ''; return !seen.messages[0].content.includes(A); })());
asked = []; await go({ q: 'and now?', h: [['x'.repeat(300), 'b']] }); await go({ q: 'é'.repeat(299) + '😀' }); say('searches in 200 characters, this question first', asked.length === 2 && asked.every(p => [...decodeURIComponent(p.split('q=')[1])].length <= 200) && asked[0].includes('q=and%20now'));
asked = []; await go({ q: 'We have been learning about the ocean. '.repeat(6) + 'Please show us sea ice' }); say('and keeps the end of a long one', /sea%20ice$/.test(asked[0]));
await go({ q: 'yes please', last: A, h: [['a', 'b']] }); say('remembers what it offered', JSON.parse(seen.messages[2].content).id === A && seen.response_format.json_schema.properties.id.enum.join() === ',' + A);
say('refuses other sites, and no site', (await go({ q: 'Hi' }, { Origin: 'https://else.test' })).status === 403 && (await go({ q: 'Hi' }, { Origin: '' })).status === 403);
say('refuses nonsense', (await go('{')).status === 400 && (await go({ q: ' ' })).status === 400 && (await go({ q: 7 })).status === 400 && (await go({ q: 'x', pad: 'x'.repeat(9500) })).status === 400);
say('takes a long talk in any script', (await go({ q: '海'.repeat(300), h: Array(2).fill(['海'.repeat(300), '海'.repeat(700)]) })).status === 200);
{ let read = 0; const big = new ReadableStream({ pull(c) { read++; c.enqueue(new Uint8Array(4000).fill(97)); } }, { highWaterMark: 0 }); const r = await orbit(new Request('https://island.test/orbit/ask', { method: 'POST', duplex: 'half', headers: { Origin: 'https://island.test', 'Content-Type': 'application/json' }, body: big }), env, help); say('stops reading a huge request', r.status === 400 && read <= 4); }
ok = false; say('slows a busy address', (await go({ q: 'Hi' })).status === 429); ok = true;
reply = new Error('broken'); r = await (await go({ q: 'Hi' })).json(); say('points at a dataset when the AI fails', r.quiet === 'off' && r.offers[0].id === A); reply = { response: { say: 'Hello.', act: 'none' }, usage: { prompt_tokens: 7000, completion_tokens: 260 } };
runs = 0; for (let i = 0; i < 20; i++) r = await (await go({ q: 'Hi' })).json(); say(`stops at the day's limit, after ${runs} big answers and ${kept.get('orbit').n} of ${DAILY}`, r.quiet === 'spent' && kept.get('orbit').n <= DAILY && kept.get('orbit').n > DAILY - HOLD);
asked = []; fails = 1; r = await (await go({ q: 'Show me the hurricanes' })).json(); say('then suggests by title, without a search', r.quiet === 'spent' && !asked.length && r.offers[0].id === A); fails = 0;
kept.get('orbit').day--; say('and starts over the next day', (await (await go({ q: 'Hi' })).json()).say === 'Hello.');
{ const was = Date.now, t = Date.UTC(2030, 0, 1, 23, 59, 59); Date.now = () => t; const d = await (await park.spend(HOLD)).text(); Date.now = () => t + 5000; await park.spend(HOLD); await park.spend(28 - HOLD, +d); say('a refund from before midnight leaves the new day alone', kept.get('orbit').n === HOLD); Date.now = was; kept.clear(); }
say('works without the AI', (await (await go({ q: 'Hi' }, {}, {})).json()).quiet === 'off');
say('the longest question costs less than what is set aside', (Buffer.byteLength(prompt(all[0], Array(6).fill({ ...found[0], about: 'x'.repeat(900) }))) + 2400 + 500) * .024546 + 260 * .077273 < HOLD);
say('reads the checked facts, and is told datasets are not all it knows', /1,392 people/.test(prompt(null, [])) && /not what you know/.test(prompt(null, [])));
say('the instructions stay short', prompt(all[0], Array(6).fill({ ...found[0], about: 'x'.repeat(900) })).length < 6500);

// TerraViz's Orbit answers when there's a key, and the backup when it can't
{
  const real = fetch, quietly = console.error, V = 'ab-12'; let sent, next, logged = ''; console.error = (...a) => { logged += a.join(' '); };
  globalThis.fetch = async (u, o) => { sent = { u, o, b: JSON.parse(o.body) }; if (next instanceof Error) throw next; return Response.json(next[1], { status: next[0] }); };
  const keyed = { ...env, ORBIT_KEY: 'tvo_secret' }, node = 'https://tv.test'; help.node = node; kept.clear(); reply = { response: { say: 'Backup.', act: 'none' }, usage: { neurons: 12 } };
  const ans = (o = {}) => [200, { answer: 'The sea is deep.', mood: 'happy', act: null, suggestions: [], fallback: null, ...o }], put = async (n, b = { q: 'Hi' }) => { next = n; runs = 0; const r = await go(b, {}, keyed); return { s: r.status, ...await r.json() }; };
  let r = await put(ans(), { q: 'How deep?', cur: B, at: '2005-08-28T12:00Z', last: A, v: V, h: [['a', 'b']] });
  say('asks TerraViz with the key, and not its own AI', r.say === 'The sea is deep.' && r.mood === 'happy' && r.act === 'none' && !runs && !kept.size && sent.u === node + '/api/v1/orbit/ask' && sent.o.headers.Authorization === 'Bearer tvo_secret');
  say('sends what TerraViz asks for', JSON.stringify(sent.b) === JSON.stringify({ question: 'How deep?', dataset: B, time: '2005-08-28T12:00Z', offered: A, history: [{ question: 'a', answer: 'b' }], can: ['offer', 'load', 'face', 'north', 'south', 'earth', 'spin', 'still', 'play', 'pause'], visitor: V }));
  for (const at of ['2005-02-31', '2005-13-01', 'August', 5, '2005-08-28 IGNORE']) { await put(ans(), { q: 'Hi', cur: B, at }); say('leaves out a date that is not one: ' + at, !('time' in sent.b)); }
  await put(ans(), { q: 'Hi', at: '2005-08-28' }); say('and one with no dataset', !('time' in sent.b));
  await put(ans(), { q: 'Hi', v: 'not a tag!' }); say('leaves out what it does not have', Object.keys(sent.b).join() === 'question,history,can');
  r = await put(ans({ act: { type: 'load', dataset: { id: A, title: 'Hurricanes' } } })); say('loads', r.act === 'load' && r.id === A && r.t === 'Hurricanes');
  r = await put(ans({ act: { type: 'face', latitude: 36, longitude: 138 } })); say('turns to a place', r.act === 'face' && r.lon === 138 && r.lat === 36);
  r = await put(ans({ answer: '海'.repeat(900) })); say('keeps an answer short enough to send back', r.say.length === 700);
  r = await put(ans({ act: { type: 'pause' }, mood: 'yes' })); say('takes a simple act and a nod', r.act === 'pause' && r.mood === 'yes');
  r = await put(ans({ act: { type: 'dance' }, mood: 'giddy' })); say('ignores an act and a mood it does not know', r.act === 'none' && r.mood === 'plain' && r.say === 'The sea is deep.');
  for (const why of ['daily_limit', 'quota_exhausted']) { r = await put(ans({ answer: null, fallback: why, suggestions: [{ id: A, title: 'Hurricanes' }] })); say('stops for the day: ' + why, r.quiet === 'spent' && r.offers[0].t === 'Hurricanes' && !runs); }
  for (const error of ['place_off', 'feature_disabled']) { r = await put([403, { error }]); say('does not get around being turned off: ' + error, r.quiet === 'off' && !runs); }
  say('passes on that it is too fast', (await put([429, { error: 'rate_limited' }])).s === 429 && !runs);
  for (const [n, x] of [['a wrong key', [401, { error: 'invalid_key' }]], ['an outage', [503, {}]], ['no answer', ans({ answer: null, fallback: 'unavailable' })], ['a reason it does not know', ans({ answer: null, fallback: 'new' })], ['a lost connection', new TypeError('down')], ['a slow one', new DOMException('', 'TimeoutError')]]) say('the backup answers after ' + n, (await put(x)).say === 'Backup.' && runs === 1);
  say('logs why, without the key or the question', /401 invalid_key/.test(logged) && !/secret|Hi/.test(logged));
  globalThis.fetch = real; console.error = quietly;
}
