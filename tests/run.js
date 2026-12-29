// Plays scenes from this folder in a simulated browser and prints anything unexpected.
//   node tests/run.js d:n7 m:q2        d is a desktop window, m is a phone-sized one
// Set BASE_URL and PASSWORD to test a running Worker; otherwise it serves public/ itself.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../public'), out = path.join(__dirname, 'out');
const three = path.join(__dirname, '../node_modules/three/build/three.min.js');
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const quiet = /GL Driver|deprecated|ERR_FAILED/;

async function play(browser, base, spec) {
  const [size, scene] = spec.split(':'), mob = size === 'm', say = (...a) => console.log(`[${spec}]`, ...a);
  const p = await browser.newPage(mob ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } });
  let bad = 0;
  p.on('console', m => { if (/error|warn/.test(m.type()) && !quiet.test(m.text())) say(m.type(), m.text().slice(0, 400)); });
  p.on('pageerror', e => { bad++; say('PAGE ERROR', e.message); });
  await p.route('**/three@0.160.0/**', r => r.fulfill({ path: three, contentType: 'text/javascript' }));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto(base);
  if (process.env.PASSWORD) { await p.fill('#p', process.env.PASSWORD); await p.click('button'); }
  await p.waitForFunction('window.meteora', null, { timeout: 60000 });
  await require('./' + scene)(p, n => p.screenshot({ path: path.join(out, `${spec.replace(':', '_')}_${n}.png`) }));
  await p.close();
  if (bad) throw new Error(bad + ' page errors');
  say('finished');
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  let base = process.env.BASE_URL, server;
  if (!base) {
    server = http.createServer((q, r) => {
      const f = path.join(root, path.normalize(q.url === '/' ? '/index.html' : q.url.split('?')[0]));
      fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); r.end(b); });
    });
    await new Promise(ok => server.listen(0, '127.0.0.1', ok));
    base = `http://127.0.0.1:${server.address().port}/`;
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const done = await Promise.allSettled(process.argv.slice(2).map(s => play(browser, base, s)));
  await browser.close(); server?.close();
  done.forEach((r, i) => { if (r.status === 'rejected') { console.log(`[${process.argv[i + 2]}] FAILED`, r.reason.message); process.exitCode = 1; } });
})();
