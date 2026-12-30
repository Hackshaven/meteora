// Plays scenes from this folder in a simulated browser and prints anything unexpected.
//   node tests/run.js d:n7 m:q2        d is a desktop window, m is a phone-sized one
// Set BASE_URL to test a running site; otherwise it serves public/ itself.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out');
const three = path.join(__dirname, '../node_modules/three/build/three.min.js');
const quiet = /GL Driver|deprecated|ERR_FAILED/;

const kept = new Map();
async function relay(r) {
  const u = r.request().url();
  try {
    if (!kept.has(u)) kept.set(u, (async () => { const a = await fetch(u, { headers: { 'User-Agent': 'meteora-tests' } }); return { status: a.status, headers: { 'Content-Type': a.headers.get('content-type') || '', 'Access-Control-Allow-Origin': '*' }, body: Buffer.from(await a.arrayBuffer()) }; })());
    await r.fulfill(await kept.get(u));
  } catch { kept.delete(u); await r.abort().catch(() => {}); }
}

async function play(browser, base, spec) {
  const [size, scene] = spec.split(':'), mob = size === 'm', say = (...a) => console.log(`[${spec}]`, ...a);
  const p = await browser.newPage(mob ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1100, height: 700 } });
  let bad = 0;
  p.on('console', m => { if (/error|warn/.test(m.type()) && !quiet.test(m.text())) say(m.type(), m.text().slice(0, 400)); });
  p.on('pageerror', e => { bad++; say('PAGE ERROR', e.message); });
  await p.route('**/three@0.160.0/**', r => r.fulfill({ path: three, contentType: 'text/javascript' }));
  await p.route('**/hls.js@*/**', r => r.fulfill({ path: path.join(__dirname, '../node_modules/hls.js/dist/hls.min.js'), contentType: 'text/javascript' }));
  await p.route('**/metadata.sosexplorer.gov/clouds*', async r => { try { const a = await fetch(r.request().url()); await r.fulfill({ status: a.status, headers: { 'Content-Type': 'image/jpeg', 'Access-Control-Allow-Origin': '*', 'Last-Modified': a.headers.get('last-modified') }, body: Buffer.from(await a.arrayBuffer()) }); } catch { await r.abort(); } });
  await p.route('**/maplibre-gl@*/dist/*', r => { const f = path.basename(new URL(r.request().url()).pathname); return r.fulfill({ path: path.join(__dirname, '../node_modules/maplibre-gl/dist', f), contentType: f.endsWith('css') ? 'text/css' : 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' } }); });
  // The test browser can't reach the internet by itself here, so Node fetches the map's public files for it
  await p.route(/^https:\/\/(tiles\.openfreemap\.org|gibs\.earthdata\.nasa\.gov|s3\.amazonaws\.com|noaa-mrms-pds\.s3\.amazonaws\.com|api\.weather\.gov)\//, relay);
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto(base);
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
    server = await (await import('./serve.mjs')).serve(0); // answers /tv/ from TerraViz, so the globe scenes need the internet
    base = `http://127.0.0.1:${server.address().port}/`;
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const done = await Promise.allSettled(process.argv.slice(2).map(s => play(browser, base, s)));
  await browser.close(); server?.close();
  done.forEach((r, i) => { if (r.status === 'rejected') { console.log(`[${process.argv[i + 2]}] FAILED`, r.reason.message); process.exitCode = 1; } });
})();
