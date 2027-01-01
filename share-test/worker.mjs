// Introduces a phone that's sharing its screen to the devices watching it. Pictures and sound go straight
// from device to device and never through here. Nothing is stored.
import page from './page.html';
const HEAD = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' };
const no = (s, m) => new Response(m, { status: s, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') return new Response(page, { headers: HEAD });
    if (url.pathname !== '/room') return no(404, 'Not found');
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return no(426, 'Only for the test page');
    let from = ''; try { from = new URL(request.headers.get('Origin')).host; } catch {}
    if (from !== url.host) return no(403, 'Only for the test page');
    const { success } = await env.DOOR.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
    if (!success) return no(429, 'Too many tries');
    const code = url.searchParams.get('code') || '';
    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return no(400, 'Bad code');
    return env.ROOM.getByName(code).fetch(request);
  },
};

const OPEN = 1, WATCHERS = 4;
export class Room {
  constructor(ctx) { this.ctx = ctx; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  all() { return this.ctx.getWebSockets().filter(s => s.readyState === OPEN).map(s => [s, s.deserializeAttachment()]).filter(([, a]) => a); }
  async fetch(request) {
    const q = new URL(request.url).searchParams, key = q.get('host'), here = this.all(), host = here.find(([, a]) => a.key);
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const refuse = why => { server.send(JSON.stringify({ t: 'no', why })); server.close(1000, why); return new Response(null, { status: 101, webSocket: client }); };
    if (key) {
      if (!/^[0-9a-f]{32}$/.test(key)) return refuse('bad');
      if (host && host[1].key !== key) return refuse('taken');
      if (host) { host[0].serializeAttachment(null); host[0].close(1000, 'Replaced'); }
      server.serializeAttachment({ id: 'host', key, n: 0 });
      server.send(JSON.stringify({ t: 'hi', watchers: here.filter(([, a]) => !a.key).map(([, a]) => a.id) }));
    } else {
      if (!host) return refuse('nobody');
      if (here.length > WATCHERS) return refuse('full');
      const id = crypto.randomUUID().slice(0, 8);
      server.serializeAttachment({ id, n: 0 });
      server.send(JSON.stringify({ t: 'hi' }));
      host[0].send(JSON.stringify({ t: 'join', id }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, text) {
    const a = ws.deserializeAttachment(); if (!a) return;
    a.n++; ws.serializeAttachment(a);
    if (typeof text !== 'string' || text.length > 20000 || a.n > 2000) return this.webSocketClose(ws);
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return;
    for (const [s, b] of this.all()) {
      if (a.key ? !b.key && (!m.to || m.to === b.id) : b.key) try { s.send(JSON.stringify({ t: 'msg', from: a.id, d: m.d })); } catch {}
    }
  }
  webSocketClose(ws) {
    const a = ws.deserializeAttachment(); if (!a) return;
    ws.serializeAttachment(null); try { ws.close(1000); } catch {}
    if (!a.key) for (const [s, b] of this.all()) if (b.key) try { s.send(JSON.stringify({ t: 'left', id: a.id })); } catch {}
  }
  webSocketError(ws) { this.webSocketClose(ws); }
}
