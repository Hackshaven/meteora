// Live talks in Crawford Hall. One Stage looks after the whole island, so every copy of it sees the same talk.
// A presenter's screen and voice go to Cloudflare's Realtime relay, and from there to each person in the auditorium.
// They never pass through here. The Stage keeps the list of talks, checks host links, and makes the introductions.
//
// It needs settings that aren't in this public code (README.md, "Live talks"). Without them, talks are simply off:
//   SFU_APP, SFU_SECRET    the Realtime app
//   HALL_KEY               opens the page that makes host links
//
// Someone in a seat sends:   {t:'watch'}  {t:'answer',sdp}  {t:'leave'}  {t:'hand',who}   who is the number behind their made-up name, or -1
//   and hears:               {t:'state',live:{title,turn,quiet,v}|null,next}  {t:'offer',sdp}  {t:'hand',up}  {t:'no',why}
// A presenter sends:         {t:'hello',key} first, then {t:'publish',n,sdp,tracks:[[mid,name],...]}  {t:'live',turn}  {t:'set',turn,quiet}  {t:'seen',i}  {t:'end'}
//   and hears:               {t:'hi',title,at,until,live}  {t:'answer',n,sdp}  {t:'on',since}  {t:'room',n,hands}  {t:'again'}  {t:'over',why}  {t:'no',why}
export const WATCH = 60, LONGEST = 4 * 3600_000, AFTER = 12 * 3600_000;
// Cloudflare gives away 1,000 GB a month and charges after that. Talks stop taking viewers before then, and stop altogether at MOST.
// Both count minutes of one person watching, at no more than about 12 MB a minute
export const MONTH = 70_000, MOST = 80_000, MB = 12;
const OPEN = 1, MINUTE = 60_000, LOST = 150_000, NAMES = ['screen', 'voice', 'sound'];
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(n => n.toString(16).padStart(2, '0')).join('');
const hash = async t => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const fresh = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const quarter = n => [0, 90, 180, 270].includes(n) ? n : 0;
const ready = env => !!(env.STAGE && env.SFU_APP && env.SFU_SECRET && env.HALL_KEY);

// The one door in. Like together() in park.mjs, it only answers the island's own pages
export async function talk(request, env) {
  const url = new URL(request.url), path = url.pathname, ws = request.headers.get('Upgrade')?.toLowerCase() === 'websocket';
  if (/^(cross-site|same-site)$/.test(request.headers.get('Sec-Fetch-Site') || '')) return json({ error: 'This is only for the island' }, 403);
  if (path === '/talk/now' && request.method === 'GET') return ready(env) ? env.STAGE.getByName('hall').fetch(request) : json({ live: null, next: null, off: 1 });
  if (!(ws && (path === '/talk/seat' || path === '/talk/host')) && !(path === '/talk/manage' && request.method === 'POST')) return json({ error: 'Nothing here' }, 404);
  let from = ''; try { from = new URL(request.headers.get('Origin')).host; } catch {}
  if (from !== url.host) return json({ error: 'This is only for the island' }, 403);
  if (!ready(env)) return json({ error: 'Live talks are not set up yet' }, 503);
  const { success } = await env.DOOR.limit({ key: 'talk ' + (request.headers.get('CF-Connecting-IP') || 'local') });
  if (!success) return json({ error: 'Too many tries. Wait a minute' }, 429);
  return env.STAGE.getByName('hall').fetch(request);
}

export class Stage {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.kv = ctx.storage.kv;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  /* What's kept: the talks, the one that's live, and how much has been watched this month */
  get talks() { return this.kv.get('talks') || []; }
  set talks(l) { this.kv.put('talks', l); }
  get live() { return this.kv.get('live') || null; }
  set live(l) { l ? this.kv.put('live', l) : this.kv.delete('live'); }
  used(add = 0) { const m = new Date().toISOString().slice(0, 7), u = this.kv.get('used'), n = (u?.m === m ? u.n : 0) + add; if (add) this.kv.put('used', { m, n }); return n; }
  good(t) { return t && !t.off && Date.now() < t.until; }
  news() {
    const l = this.live, now = Date.now(), n = this.talks.filter(t => this.good(t) && t.id !== l?.id && t.at > now - 30 * MINUTE).sort((a, b) => a.at - b.at)[0];
    return { live: l && { title: l.title, turn: l.turn, quiet: l.quiet, v: l.v }, next: n ? { title: n.title, at: n.at } : null };
  }

  /* Who's connected. What's known of them lives on their sockets, because the Stage sleeps between messages */
  all(kind) { return this.ctx.getWebSockets(kind).filter(s => s.readyState === OPEN).map(s => [s, s.deserializeAttachment()]).filter(([, a]) => a && !a.gone); }
  say(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  hosts(id) { return this.all('host').filter(([, a]) => a.id === id); }
  tellSeats() { const m = { t: 'state', ...this.news() }; for (const [s] of this.all('seat')) this.say(s, m); }
  tellHost() {
    const l = this.live; if (!l) return; const seats = this.all('seat').map(([, a]) => a);
    const m = { t: 'room', n: seats.filter(a => a.s).length, hands: seats.filter(a => a.hand >= 0).sort((a, b) => a.up - b.up).map(a => [a.i, a.hand]) };
    for (const [s] of this.hosts(l.id)) this.say(s, m);
  }

  /* The relay */
  async sfu(method, path, body, some) {
    const r = await fetch(`${this.env.SFU_URL || 'https://rtc.live.cloudflare.com/v1'}/apps/${this.env.SFU_APP}${path}`, { method, headers: { Authorization: 'Bearer ' + this.env.SFU_SECRET, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => ({})), wrong = j.tracks?.filter(t => t.errorCode) || [], bad = j.errorCode ? j : some && wrong.length < j.tracks?.length ? null : wrong[0];
    if (!r.ok || bad) throw new Error(`The relay answered ${r.status} ${bad?.errorCode || ''}`);
    return j;
  }
  // Stops sending someone the talk. Closing their socket alone wouldn't
  async cut(s, mids) { if (s && mids?.length) await this.sfu('PUT', `/sessions/${s}/tracks/close`, { tracks: mids.map(mid => ({ mid })), force: true }).catch(() => this.sfu('PUT', `/sessions/${s}/tracks/close`, { tracks: mids.map(mid => ({ mid })), force: true })).catch(() => {}); }
  // Adds someone's time in the talk to the month's. Call it before a.s changes, and save a afterwards
  count(a) { if (!a.s) return; const now = Date.now(); this.used(Math.max(.1, (now - a.from) / MINUTE)); a.from = now; }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/talk/now') return json(this.news());
    if (path === '/talk/manage') return this.manage(request);
    const kind = path === '/talk/host' ? 'host' : 'seat';
    // When it's full, whoever has waited longest without showing a host link, or without watching, makes way
    const here = this.all(kind); if (here.length >= (kind === 'host' ? 20 : 150)) { const idle = here.filter(([, a]) => !a.id && !a.s && !a.busy).sort((a, b) => a[1].at - b[1].at)[0]; if (!idle) return json({ error: 'Full' }, 503); await this.webSocketClose(idle[0]); }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [kind]);
    server.serializeAttachment(kind === 'host' ? { k: 'host', at: Date.now(), n: 0 } : { k: 'seat', at: Date.now(), i: fresh(4), n: 0, hand: -1 });
    if (kind === 'seat') this.say(server, { t: 'state', ...this.news() });
    return new Response(null, { status: 101, webSocket: client });
  }

  /* The page that makes host links. Only hashes of the links are kept, so a lost one is replaced, not looked up */
  async manage(request) {
    const key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
    if (await hash(key) !== await hash(this.env.HALL_KEY)) return json({ error: 'That manager link does not work' }, 403);
    const text = await request.text(); let q; try { q = text.length < 2000 ? JSON.parse(text) : null; } catch {}
    if (!q || typeof q !== 'object') return json({ error: 'Not understood' }, 400);
    let link, list = this.talks.filter(t => t.until > Date.now()); const t = list.find(t => t.id === q.id);
    if (q.do === 'add') {
      const title = typeof q.title === 'string' ? q.title.replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 80) : '', at = +q.at;
      if (!title || !Number.isFinite(at) || at < Date.now() - AFTER / 2 || at > Date.now() + 400 * 86400_000) return json({ error: 'It needs a title, and a time that has not passed' }, 400);
      if (list.length >= 50) return json({ error: 'That is as many talks as it keeps. Cancel one first' }, 400);
      link = fresh(16); list.push({ id: fresh(6), title, at, until: at + AFTER, hash: await hash(link) }); list.sort((a, b) => a.at - b.at);
    } else if (q.do !== 'list') {
      if (!t) return json({ error: 'That talk is gone' }, 404);
      if (q.do === 'renew') { link = fresh(16); t.hash = await hash(link); }
      else if (q.do === 'cancel') list = list.filter(x => x !== t);
      else if (q.do !== 'end') return json({ error: 'Not understood' }, 400);
    }
    this.talks = list;
    // Once a link is replaced or cancelled, whoever holds the old one is off the stage
    if (t) { const why = { renew: 'This host link was replaced', cancel: 'This talk was cancelled', end: 'The talk was ended' }[q.do]; if (this.live?.id === t.id) await this.end(why); if (q.do !== 'end') this.out(t.id, why); }
    if (q.do !== 'list') this.tellSeats();
    const l = this.live; return json({ link, talks: this.talks.map(({ id, title, at, until }) => ({ id, title, at, until, live: l?.id === id })), gb: Math.round(this.used() * MB / 1000), most: Math.round(MONTH * MB / 1000) });
  }
  out(id, why) { for (const [s, a] of this.hosts(id)) { this.say(s, { t: 'no', why }); a.gone = 1; s.serializeAttachment(a); try { s.close(1000); } catch {} } }

  async webSocketMessage(ws, text) {
    const a = ws.deserializeAttachment(); if (!a || a.gone) return;
    a.n++; ws.serializeAttachment(a);
    let m; try { m = typeof text === 'string' && text.length < 60_000 && a.n < 3000 ? JSON.parse(text) : null; } catch {}
    if (!m || typeof m !== 'object') { try { ws.close(1008, 'Not understood'); } catch {} return this.webSocketClose(ws); }
    try { await (a.k === 'host' ? this.host(ws, a, m) : this.seat(ws, a, m)); }
    catch (e) { console.log(a.k, m.t, e.message); this.say(ws, { t: 'no', why: 'The relay did not answer', retry: 1 }); }
  }

  async host(ws, a, m) {
    if (m.t === 'hello') {
      const h = await hash(String(m.key)), t = this.talks.find(t => t.hash === h);
      if (!this.good(t)) { this.say(ws, { t: 'no', why: 'This host link has expired or was cancelled' }); return ws.close(1000); }
      // The newest page with this link has the stage
      for (const [s, b] of this.hosts(t.id)) if (s !== ws) { this.say(s, { t: 'no', why: 'This host link was opened somewhere else' }); b.gone = 1; s.serializeAttachment(b); s.close(1000); }
      a.id = t.id; ws.serializeAttachment(a); const l = this.live;
      this.say(ws, { t: 'hi', title: t.title, at: t.at, until: t.until, live: l?.id === t.id ? l.since : 0 }); return this.tellHost();
    }
    const t = this.talks.find(t => t.id === a.id), l = this.live, mine = l && l.id === a.id;
    if (!a.id || !t) return;
    if (m.t === 'publish') {
      if (l && !mine) return this.say(ws, { t: 'no', why: 'Another talk is on the stage', busy: 1 });
      if (!mine && !this.good(t)) return this.say(ws, { t: 'no', why: 'This host link has expired' });
      const tracks = Array.isArray(m.tracks) ? m.tracks.filter(x => Array.isArray(x) && /^[\w-]{1,16}$/.test(x[0]) && NAMES.includes(x[1])).slice(0, 3) : [];
      if (!tracks.length || typeof m.sdp !== 'string') return;
      // Only the newest publish counts. An older one the relay answers late would send people to a connection that's gone
      const mark = a.n, { sessionId } = (a.p = mark, ws.serializeAttachment(a), await this.sfu('POST', '/sessions/new'));
      const r = await this.sfu('POST', `/sessions/${sessionId}/tracks/new`, { sessionDescription: { type: 'offer', sdp: m.sdp }, tracks: tracks.map(([mid, trackName]) => ({ location: 'local', mid, trackName })) });
      const b = ws.deserializeAttachment(); if (b.gone || b.p !== mark) return this.cut(sessionId, tracks.map(t => t[0])); b.pub = { s: sessionId, tracks }; ws.serializeAttachment(b);
      this.say(ws, { t: 'answer', n: m.n, sdp: r.sessionDescription.sdp });
    } else if (m.t === 'live') {
      // The presenter is connected, so there's something to watch. It happens again if they lose the line and come back
      if (!a.pub || l && !mine || !mine && !this.good(t)) return;
      const now = Date.now(); this.live = { id: t.id, title: t.title, since: mine ? l.since : now, seen: now, v: Math.max(now, (l?.v || 0) + 1), turn: quarter(m.turn), quiet: m.quiet ? 1 : 0, s: a.pub.s, tracks: a.pub.tracks };
      if (!mine) await this.ctx.storage.setAlarm(now + MINUTE);
      this.say(ws, { t: 'on', since: this.live.since }); this.tellSeats(); this.tellHost();
    } else if (!mine) return;
    else if (m.t === 'set') { this.live = { ...l, turn: quarter(m.turn), quiet: m.quiet ? 1 : 0 }; this.tellSeats(); }
    else if (m.t === 'seen') { for (const [s, b] of this.all('seat')) if (b.i === m.i) { b.hand = -1; s.serializeAttachment(b); this.say(s, { t: 'hand', up: 0 }); } this.tellHost(); }
    else if (m.t === 'end') await this.end('');
  }

  async seat(ws, a, m) {
    const l = this.live;
    if (m.t === 'watch') {
      if (!l || a.busy && Date.now() - a.busy < 15_000) return;
      if (!a.s && this.all('seat').filter(([, b]) => b.s || b.busy).length >= WATCH) return this.say(ws, { t: 'no', why: 'The talk is full' });
      // Whoever is already in stays in when the presenter shares again. MOST is what ends it for them
      if (a.in !== l.since && this.used() >= MONTH) return this.say(ws, { t: 'no', why: 'Talks have used up this month\'s free allowance' });
      this.count(a); const old = [a.s, a.mids]; a.busy = Date.now(); a.s = null; a.in = l.since; a.w = (a.w || 0) + 1; ws.serializeAttachment(a); await this.cut(...old);
      let s, r; try {
        ({ sessionId: s } = await this.sfu('POST', '/sessions/new'));
        // The relay forgets a track that has stopped, such as a screen that's no longer shared. The rest still counts
        r = await this.sfu('POST', `/sessions/${s}/tracks/new`, { tracks: l.tracks.map(([, trackName]) => ({ location: 'remote', sessionId: l.s, trackName })) }, 1);
      } catch (e) { const b = ws.deserializeAttachment(); b.busy = 0; ws.serializeAttachment(b); throw e; }
      // They may have left, or the talk ended, while the relay was answering
      const b = ws.deserializeAttachment(), mids = r.tracks.filter(t => !t.errorCode).map(t => t.mid); b.busy = 0;
      if (b.gone || b.w !== a.w || ws.readyState !== OPEN || this.live?.v !== l.v) { if (!b.gone) { ws.serializeAttachment(b); if (b.w === a.w) this.say(ws, { t: 'no', retry: 1 }); } return this.cut(s, mids); }
      b.s = s; b.mids = mids; b.from = Date.now(); ws.serializeAttachment(b);
      this.say(ws, { t: 'offer', sdp: r.sessionDescription.sdp }); this.tellHost();
    } else if (m.t === 'answer') { if (a.s && typeof m.sdp === 'string') await this.sfu('PUT', `/sessions/${a.s}/renegotiate`, { sessionDescription: { type: 'answer', sdp: m.sdp } }); }
    else if (m.t === 'leave') { this.count(a); const old = [a.s, a.mids]; a.s = null; a.in = 0; a.hand = -1; a.w = (a.w || 0) + 1; ws.serializeAttachment(a); this.tellHost(); await this.cut(...old); }
    else if (m.t === 'hand') { const who = Number.isInteger(m.who) && m.who >= 0 && m.who < 72 && l && a.s ? m.who : -1; if (who !== a.hand) { a.hand = who; a.up = Date.now(); ws.serializeAttachment(a); this.tellHost(); } this.say(ws, { t: 'hand', up: who >= 0 ? 1 : 0 }); }
  }

  async end(why) {
    const l = this.live; if (!l) return; this.live = null; await this.ctx.storage.deleteAlarm();
    for (const [s, a] of this.hosts(l.id)) { a.pub = null; s.serializeAttachment(a); this.say(s, { t: 'over', why }); }
    for (const [s, a] of this.all('seat')) { this.count(a); a.s = null; a.hand = -1; s.serializeAttachment(a); }
    this.tellSeats(); await this.cut(l.s, l.tracks.map(t => t[0]));
  }

  // Once a minute while a talk is on: count who's watching, and end it if the presenter is gone for good
  async alarm() {
    const l = this.live, now = Date.now(); if (!l) return;
    for (const [s, a] of this.all('seat')) if (a.s) { this.count(a); s.serializeAttachment(a); }
    if (this.used() >= MOST) return this.end('Talks have used up this month\'s free allowance');
    const here = this.hosts(l.id).find(([s]) => now - (+this.ctx.getWebSocketAutoResponseTimestamp(s) || 0) < 90_000);
    if (here) this.live = { ...l, seen: now };
    if (now - (here ? now : l.seen) > LOST) return this.end('The presenter was away too long');
    if (now - l.since > LONGEST) return this.end('Talks end after four hours');
    await this.ctx.storage.setAlarm(now + MINUTE);
    // The relay drops a track that sends nothing for 30 seconds, and then the presenter has to send it again
    try { const s = await this.sfu('GET', `/sessions/${l.s}`); if (here && s.tracks?.some(t => t.status === 'inactive')) this.say(here[0], { t: 'again' }); } catch { if (here && this.live?.v === l.v) this.say(here[0], { t: 'check' }); }
  }

  async webSocketClose(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.gone) return; this.count(a); a.gone = 1; ws.serializeAttachment(a); try { ws.close(1000); } catch {}
    if (a.k === 'seat') { this.tellHost(); await this.cut(a.s, a.mids); }
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
}
