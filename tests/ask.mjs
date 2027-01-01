// Checks the Worker's side of Orbit without the island, the internet or the AI: node tests/ask.mjs
import { orbit, check, prompt, DAILY, HOLD } from '../src/orbit.mjs';
import { Park } from '../src/park.mjs';
globalThis.WebSocketRequestResponsePair ??= class {};
const say = (n, ok) => { console.log(ok ? 'ok  ' : 'BAD ', n); if (!ok) process.exitCode = 1; };
const A = 'A'.repeat(26), B = 'B'.repeat(26), TOUR = 'C'.repeat(26), all = [{ id: A, title: 'Hurricane Season 2017' }, { id: B, title: 'Sea Ice' }], found = [{ id: A, t: 'Hurricane Season 2017', about: '' }];
say('loads what was asked for', check({ say: 'Here.', act: 'load', id: A }, 'Show me 2017', found).act === 'load');
say('only offers when it was not', check({ say: 'Here.', act: 'load', id: A }, 'Why do hurricanes spin?', found).act === 'offer');
say('ignores a dataset it was not given', check({ say: 'Here.', act: 'load', id: B }, 'Show me ice', found).act === 'none');
say('ignores an action that does not exist, and a wild longitude', check({ say: 'x', act: 'delete' }, 'q', found).act === 'none' && check({ say: 'x', act: 'face', lon: 999 }, 'q', found).act === 'none');
say('never says an id', !check({ say: 'See ' + A, act: 'none' }, 'q', found).say.includes(A));
say('nothing usable is no answer', check('nonsense', 'q', found) === null && check({ act: 'none' }, 'q', found) === null);

const kept = new Map(), park = new Park({ setWebSocketAutoResponse() {}, storage: { get: async k => kept.get(k), put: async (k, v) => void kept.set(k, v) } });
let runs = 0, reply = { response: { say: 'Hello.', act: 'none' }, usage: { neurons: 12.2 } }, seen, ok = true;
const env = { PARK: { getByName: () => park }, ASK: { limit: async () => ({ success: ok }) }, AI: { run: async (m, o) => { runs++; seen = o; if (reply instanceof Error) throw reply; return reply; } } };
const json = (o, s = 200) => Response.json(o, { status: s }), help = { json, oops: (s, m) => json({ error: m }, s), shown: async () => all, dataset: async () => all[1], ask: async () => ({ datasets: [{ id: TOUR, title: 'A tour' }, { id: A, abstract_snippet: 'Storms.' }] }) };
const go = (b, h = {}, e = env) => orbit(new Request('https://island.test/orbit/ask', { method: 'POST', headers: { Origin: 'https://island.test', 'Content-Type': 'application/json', ...h }, body: typeof b === 'string' ? b : JSON.stringify(b) }), e, help);
let r = await go({ q: 'Hi', cur: B, h: [['a', 'b'], ['c', 'd'], ['e', 'f'], 'junk', [1, 2]] });
say('answers', r.status === 200 && (await r.json()).say === 'Hello.'); say('counts what it cost', kept.get('orbit').n === 13);
say('knows what is on the globe, and leaves tours out', /ON THE GLOBE: Sea Ice/.test(seen.messages[0].content) && !seen.messages[0].content.includes(TOUR));
say('refuses other sites, and no site', (await go({ q: 'Hi' }, { Origin: 'https://else.test' })).status === 403 && (await go({ q: 'Hi' }, { Origin: '' })).status === 403);
say('refuses nonsense', (await go('{')).status === 400 && (await go({ q: ' ' })).status === 400 && (await go({ q: 7 })).status === 400 && (await go({ q: 'x', pad: 'x'.repeat(7000) })).status === 400);
ok = false; say('slows a busy address', (await go({ q: 'Hi' })).status === 429); ok = true;
reply = new Error('broken'); r = await (await go({ q: 'Hi' })).json(); say('points at a dataset when the AI fails', r.quiet === 'off' && r.offers[0].id === A); reply = { response: { say: 'Hello.', act: 'none' }, usage: { neurons: 500 } };
runs = 0; for (let i = 0; i < 20; i++) r = await (await go({ q: 'Hi' })).json(); say(`stops at the day's limit, after ${runs} big answers and ${kept.get('orbit').n} of ${DAILY}`, r.quiet === 'spent' && kept.get('orbit').n <= DAILY + 500 - HOLD && runs < 10);
kept.get('orbit').day--; say('and starts over the next day', (await (await go({ q: 'Hi' })).json()).say === 'Hello.');
say('works without the AI', (await (await go({ q: 'Hi' }, {}, {})).json()).quiet === 'off');
say('the instructions stay short', prompt(all[0], Array(6).fill({ ...found[0], about: 'x'.repeat(900) })).length < 6500);
