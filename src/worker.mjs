// Serves the island's files, connects visitors to each other (park.mjs), runs live talks (talk.mjs),
// answers questions at the globe (orbit.mjs), and lends the island
// TerraViz's public datasets for the big globe.
// A browser may only read another site's data if that site allows it, and TerraViz allows its own pages.
// So the globe asks this Worker, and the Worker reads TerraViz. It answers only for datasets in
// TerraViz's public catalog, and only to this site's own pages. Only Orbit needs a key (ORBIT_KEY, a secret), and works without it.
import { Park, together } from './park.mjs';
import { Stage, talk } from './talk.mjs';
import { orbit } from './orbit.mjs';
export { Park, Stage };

const NODE = 'https://terraviz.zyra-project.org', MEDIA = 'https://video.zyra-project.org/videos/';
const ID = '[0-9A-Z]{26}', FILES = new RegExp(`^${ID}/(?:${ID}/)?(?:master\\.m3u8|stream_\\d+/[\\w-]+\\.(?:m3u8|ts|m4s|mp4)|segments/sha256/[0-9a-f]{64}\\.(?:ts|m4s|mp4))$`);
const HOSTS = [/^https:\/\/video\.zyra-project\.org\//, /^https:\/\/d3sik7mbbzunjo\.cloudfront\.net\//, /^https:\/\/s3\.amazonaws\.com\/metadata\.sosexplorer\.gov\//, /^https:\/\/player\.vimeo\.com\//];

const json = (o, s = 200, age = 300) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': s === 200 && age ? `public, max-age=${age}` : 'no-store' } });
const oops = (s, m) => json({ error: m }, s);
const known = u => typeof u === 'string' && HOSTS.some(h => h.test(u));
async function ask(path, ttl = 300) {
  const r = await fetch(NODE + path, { headers: { Accept: 'application/json' }, cf: !ttl ? {} : { cacheEverything: true, cacheTtlByStatus: { '200-299': ttl, '300-599': 0 } } });
  if (!r.ok) { const e = new Error('TerraViz answered ' + r.status); e.status = r.status === 404 ? 404 : 502; throw e; }
  return r.json();
}
const dataset = id => ask(`/api/v1/datasets/${id}`).then(r => r.dataset || r);
const showable = id => ask(`/api/exhibit/v1/datasets/${id}`).then(c => c.showable !== false);
const manifest = id => ask(`/api/v1/datasets/${id}/manifest`);

// Passes a file on, keeping what a video player needs to jump around in it
async function pass(request, url, age = 3600) {
  const h = new Headers(), range = request.headers.get('Range');
  if (range) h.set('Range', range);
  const r = await fetch(url, { method: request.method, headers: h });
  const type = r.headers.get('Content-Type') || '';
  if (!r.ok || type.startsWith('text/html')) { await r.body?.cancel(); return null; }
  const out = new Headers({ 'Cache-Control': `public, max-age=${age}`, 'X-Content-Type-Options': 'nosniff' });
  for (const k of ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges', 'ETag', 'Last-Modified']) if (r.headers.has(k)) out.set(k, r.headers.get(k));
  return new Response(r.body, { status: r.status, headers: out });
}

const shown = () => ask('/api/v1/catalog').then(r => r.datasets.filter(d => /^(image|video)\//.test(d.format)));
async function list() {
  return json((await shown()).map(d => ({
    id: d.id, t: d.title, v: d.format.startsWith('video') ? 1 : 0, c: d.tags || [], k: (d.enriched?.keywords || []).join(' '), w: d.weight || 0, th: d.thumbnailLink ? 1 : 0,
  })));
}

async function detail(id) {
  // The exhibit card is the one TerraViz writes for its Second Life kiosk. It says whether a globe may show the dataset.
  const [d, m, card] = await Promise.all([dataset(id), manifest(id), ask(`/api/exhibit/v1/datasets/${id}`)]);
  if (card.showable === false) return oops(403, 'TerraViz keeps this one off globes');
  const o = {
    id, title: d.title, text: d.abstractTxt || d.enriched?.description || '', org: d.organization || '', credit: card.credit || d.attributionText || '',
    license: d.licenseSpdx || '', terms: card.licenseText || d.licenseStatement || '', start: d.startTime || '', end: d.endTime || '', period: d.period || '',
    box: d.boundingBox || null, flip: !!d.isFlippedInY, lon: d.lonOrigin ?? null, movie: (d.tags || []).includes('Movies'), legend: known(d.legendLink),
    scale: d.renderEncoding === 'data-luma' ? d.colorScale : null, notice: [card.noticeLabel, card.noticeText].filter(Boolean).join('. '),
    page: NODE + (card.page || '/'),
  };
  if (m.kind === 'image') o.kind = 'image';
  else if (m.hls?.startsWith(MEDIA)) {
    const base = m.hls.slice(0, m.hls.lastIndexOf('/') + 1), text = await (await fetch(m.hls)).text(), sizes = [];
    for (const [, w, f] of text.matchAll(/#EXT-X-STREAM-INF:[^\n]*RESOLUTION=(\d+)x\d+[^\n]*\n([^\n#]+)/g)) sizes.push([+w, '/tv/v/' + (base + f.trim()).slice(MEDIA.length)]);
    if (!sizes.length) return oops(502, 'That video has no sizes to play');
    o.kind = 'hls'; o.sizes = sizes.sort((a, b) => a[0] - b[0]);
  } else if (m.files?.length) { o.kind = 'mp4'; }
  else return oops(502, 'That dataset has nothing to play');
  return json(o);
}

async function image(request, id) {
  const m = await manifest(id), want = Math.min(4096, +new URL(request.url).searchParams.get('w') || 2048);
  const v = [...(m.variants || [])].sort((a, b) => a.width - b.width), at = v.findIndex(x => x.width >= want);
  const order = at < 0 ? v.reverse() : [...v.slice(at), ...v.slice(0, at).reverse()];
  for (const u of [...order.map(x => x.url), m.fallback]) if (known(u)) { const r = await pass(request, u); if (r) return r; }
  return oops(502, 'That picture did not load');
}

async function mp4(request, id) {
  const m = await manifest(id), want = +new URL(request.url).searchParams.get('w') || 2160;
  const f = (m.files || []).filter(x => known(x.link)).sort((a, b) => (a.width || 0) - (b.width || 0));
  const pick = f.filter(x => (x.width || 0) <= want).pop() || f[0];
  return pick && await pass(request, pick.link, 600) || oops(502, 'That video did not load');
}

async function tv(request, path) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  if (/^(cross-site|same-site)$/.test(request.headers.get('Sec-Fetch-Site') || '')) return oops(403, 'This is only for the island');
  if (path === 'list') return list();
  if (path.startsWith('v/')) { const f = path.slice(2); return FILES.test(f) && await pass(request, MEDIA + f) || oops(404, 'No such file'); }
  const [, what, id] = path.match(new RegExp(`^(d|img|mp4|thumb|legend)/(${ID})$`)) || [];
  if (!id) return oops(404, 'No such dataset');
  if (what === 'd') return detail(id);
  if (what === 'img') return image(request, id);
  if (what === 'mp4') return mp4(request, id);
  const u = (await dataset(id))[what + (what === 'thumb' ? 'nailLink' : 'Link')];
  return known(u) && await pass(request, u, 86400) || oops(404, 'No picture');
}

// The weather map's station reports. aviationweather.gov asks for the one file with everything in it, at most
// once a minute, and doesn't let other websites read it. The page unpacks it, so this only passes it along.
async function wx(request, path) {
  if (request.method !== 'GET') return new Response('Not allowed', { status: 405, headers: { Allow: 'GET' } });
  if (/^(cross-site|same-site)$/.test(request.headers.get('Sec-Fetch-Site') || '')) return oops(403, 'This is only for the island');
  if (path !== 'stations') return oops(404, 'No such feed');
  const r = await fetch('https://aviationweather.gov/data/cache/metars.cache.csv.gz', { headers: { 'User-Agent': 'meteora-weather-map' }, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 120, '300-599': 0 } } });
  if (!r.ok) { await r.body?.cancel(); return oops(502, 'The station reports did not load'); }
  return new Response(r.body, { headers: { 'Content-Type': 'application/gzip', 'Cache-Control': 'public, max-age=120', 'X-Content-Type-Options': 'nosniff' } });
}

// Live readings for the data stories and for the weather in each land, from NOAA offices whose files other websites may not read.
// [address, how much of the file to send: from the start if positive, from the end if negative]
const FEEDS = {
  storms: ['https://www.nhc.noaa.gov/CurrentStorms.json', 200_000],
  buoys: ['https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt', 400_000],
  dart: ['https://www.ndbc.noaa.gov/data/realtime2/51407.dart', 6_000],
  coral: ['https://coralreefwatch.noaa.gov/product/vs/data/hawaii.txt', -4_000],
  // The five places the lands follow, each with a backup nearby, and the buoy off Newport, Oregon (TWINS in twins.js)
  lands: ['https://aviationweather.gov/api/data/metar?ids=PABR,PAWI,KEYW,KNQX,KOUN,KOKC,KONP,K6S2,KBDU,KBJC&format=json&hours=3', 200_000],
  newport: ['https://www.ndbc.noaa.gov/data/realtime2/46050.txt', 8_000],
  quakes: ['https://www.tsunami.gov/events/xml/PHEBAtom.xml', 40_000],
  quakes2: ['https://www.tsunami.gov/events/xml/PAAQAtom.xml', 40_000],
};
async function live(request, path) {
  if (request.method !== 'GET') return new Response('Not allowed', { status: 405, headers: { Allow: 'GET' } });
  if (/^(cross-site|same-site)$/.test(request.headers.get('Sec-Fetch-Site') || '')) return oops(403, 'This is only for the island');
  if (!Object.hasOwn(FEEDS, path)) return oops(404, 'No such feed');
  const [url, size] = FEEDS[path];
  const r = await fetch(url, { headers: { 'User-Agent': 'meteora-data-stories' }, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': 0 } } });
  if (!r.ok) { await r.body?.cancel(); return oops(502, 'That reading did not load'); }
  const text = await r.text();
  return new Response(size < 0 ? text.slice(size) : text.slice(0, size), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/together') return together(request, env);
    if (pathname.startsWith('/talk/')) return talk(request, env);
    if (pathname === '/orbit/ask') return orbit(request, env, { json, oops, node: NODE, ask, shown, dataset, showable }).catch(() => oops(502, 'Orbit did not answer'));
    if (!/^\/(tv|wx|live)\//.test(pathname)) return env.ASSETS.fetch(request);
    try { if (pathname.startsWith('/live/')) return await live(request, pathname.slice(6)); if (pathname.startsWith('/wx/')) return await wx(request, pathname.slice(4)); return await tv(request, pathname.slice(4)); } catch (e) { return oops(e.status || 502, e.message); }
  },
};
