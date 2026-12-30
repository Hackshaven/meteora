// Serves the island on this computer, with the Worker answering /tv/ as it does online.
//   node tests/serve.mjs 8124
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import worker from '../src/worker.mjs';

const root = fileURLToPath(new URL('../public', import.meta.url)), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
const ASSETS = { async fetch(r) {
  const p = new URL(r.url).pathname, f = path.join(root, path.normalize(p === '/' ? '/index.html' : p));
  try { return new Response(await fs.readFile(f), { headers: { 'Content-Type': types[path.extname(f)] || 'text/plain' } }); } catch { return new Response('Not found', { status: 404 }); }
} };
export const serve = port => new Promise(ok => {
  const s = http.createServer(async (q, r) => {
    try {
      const a = await worker.fetch(new Request('http://localhost' + q.url, { method: q.method, headers: q.headers }), { ASSETS });
      const h = Object.fromEntries(a.headers); r.writeHead(a.status, h);
      a.body ? Readable.fromWeb(a.body).on('error', () => r.destroy()).pipe(r) : r.end();
    } catch (e) { r.writeHead(500); r.end(String(e)); }
  }).listen(port, '127.0.0.1', () => ok(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { await serve(+process.argv[2] || 8124); console.log('Ready'); }
