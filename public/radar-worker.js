// Unpacks NOAA's national radar mosaic (MRMS) and stacks its height slices into storms you can walk around.
// Each slice is a gzipped GRIB2 file holding one 7000 by 3500 picture of radar echoes, 0.01 degree to a side.
const NORTH = 55, WEST = -130, COLS = 7000, ROWS = 3500, TAU = Math.PI * 2, sets = new Map();

async function slice(url, pool) {
  const r = await fetch(url); if (!r.ok) throw Error('radar ' + r.status);
  const d = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), dv = new DataView(d.buffer);
  let p = 16, ref = 0, scale = 1, png = 0;
  while (p < d.length - 4) {
    const n = dv.getUint32(p), s = d[p + 4]; if (n < 5 || n > d.length) break;
    if (s === 5) { ref = dv.getFloat32(p + 11); const e = dv.getUint16(p + 15), t = dv.getUint16(p + 17), sg = x => x & 0x8000 ? -(x & 0x7fff) : x; if (sg(e)) throw Error('radar packing'); scale = 10 ** -sg(t); }
    if (s === 7) { png = p + 5; break; } p += n;
  }
  if (!png || d[png + 1] !== 80) throw Error('radar format');
  const parts = []; let q = png + 8, w = 0, h = 0, bytes = 1;
  for (;;) { const n = dv.getUint32(q), k = String.fromCharCode(d[q + 4], d[q + 5], d[q + 6], d[q + 7]); if (k === 'IHDR') { w = dv.getUint32(q + 8); h = dv.getUint32(q + 12); bytes = d[q + 16] / 8; } if (k === 'IDAT') parts.push(d.subarray(q + 8, q + 8 + n)); if (k === 'IEND') break; q += n + 12; }
  if (w !== COLS || h !== ROWS || bytes !== 2 && bytes !== 1) throw Error('radar size');
  // Rows arrive a few at a time, so the whole 49 MB picture never has to sit in memory
  const W = w * bytes, ow = Math.ceil(w / pool), oh = Math.ceil(h / pool), out = new Uint8Array(ow * oh), rd = new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let prev = new Uint8Array(W), cur = new Uint8Array(W), at = -1, f = 0, y = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    for (let i = 0; i < value.length;) {
      if (at < 0) { f = value[i++]; at = 0; continue; }
      const n = Math.min(value.length - i, W - at);
      for (let e = at + n; at < e; at++, i++) { const a = at >= bytes ? cur[at - bytes] : 0, u = prev[at]; let v = 0; if (f === 1) v = a; else if (f === 2) v = u; else if (f === 3) v = (a + u) >> 1; else if (f === 4) { const c = at >= bytes ? prev[at - bytes] : 0, z = a + u - c, A = Math.abs(z - a), B = Math.abs(z - u), C = Math.abs(z - c); v = A <= B && A <= C ? a : B <= C ? u : c; } cur[at] = value[i] + v; }
      if (at === W) {
        const o = (y / pool | 0) * ow;
        for (let x = 0; x < w; x++) { const z = (ref + (bytes === 2 ? cur[2 * x] << 8 | cur[2 * x + 1] : cur[x])) * scale; if (z >= 15) { const k = o + (x / pool | 0), b = Math.min(255, z * 2); if (b > out[k]) out[k] = b; } }
        [prev, cur] = [cur, prev]; at = -1; y++;
      }
    }
  }
  if (y !== h) throw Error('radar cut short');
  return { v: out, w: ow, h: oh };
}

const OUTER = 20, CORE = 35, COLOR = [[28, 0x8f, 0xd8, 0xff], [35, 0x4f, 0xc9, 0x78], [42, 0xff, 0xdc, 0x50], [50, 0xff, 0x93, 0x30], [60, 0xe2, 0x3a, 0x2e], [999, 0xd4, 0x45, 0xd6]].map(([d, ...c]) => [d, ...c.map(v => (v / 255) ** 2.2 * 255)]);// three.js wants linear color
const band = z => { for (let i = 0; i < 6; i++) if (z < COLOR[i][0]) return i; return 5; };
// Turns the slices over one stretch of map into two shells: light echoes to see through, and solid cores
function build({ id, cx, cy, K, tw, td, nx, nz }) {
  const set = sets.get(id); if (!set) return null;
  const { s, km, pool } = set, L = s.length, cells = new Uint8Array(nx * nz * L), C = .01 * pool, X = i => tw * (i / nx - .5), Z = j => td * (j / nz - .5);
  const c0 = new Int32Array(nx + 1), r0 = new Int32Array(nz + 1);
  for (let i = 0; i <= nx; i++) c0[i] = Math.floor(((cx + X(i) / K) * 360 - 180 - WEST) / C);
  for (let j = 0; j <= nz; j++) r0[j] = Math.floor((NORTH - (Math.atan(Math.exp((.5 - cy - Z(j) / K) * TAU)) * 360 / Math.PI - 90)) / C);
  for (let l = 0; l < L; l++) { const { v, w, h } = s[l];
    for (let j = 0; j < nz; j++) { const a = Math.max(0, r0[j]), b = Math.min(h, Math.max(r0[j] + 1, r0[j + 1])); if (a >= b) continue;
      for (let i = 0; i < nx; i++) { const e = Math.min(w, Math.max(c0[i] + 1, c0[i + 1])); let m = 0; for (let y = a; y < b; y++) for (let x = Math.max(0, c0[i]); x < e; x++) { const q = v[y * w + x]; if (q > m) m = q; } cells[(l * nz + j) * nx + i] = m >> 1; } } }
  const edge = km.map((k, i) => i ? (km[i - 1] + k) / 2 : 0); edge.push(km[L - 1] + (km[L - 1] - km[L - 2]) / 2);
  const shell = min => {
    const pos = [], col = [], get = (i, j, l) => i < 0 || j < 0 || i >= nx || j >= nz || l >= L ? 0 : cells[(l * nz + j) * nx + i];
    const put = (c, k, a) => { pos.push(...a); for (let n = 0; n < 4; n++) col.push(COLOR[c][1] * k, COLOR[c][2] * k, COLOR[c][3] * k); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = X(i), x2 = X(i + 1), z = Z(j), z2 = Z(j + 1);
      for (let l = 0; l < L; l++) if (get(i, j, l) >= min && get(i, j, l + 1) < min) { const t = edge[l + 1]; put(band(get(i, j, l)), 1, [x, t, z, x, t, z2, x2, t, z2, x2, t, z]); }
      for (const [di, dj, k, f] of [[1, 0, .86, (a, b) => [x2, a, z, x2, b, z, x2, b, z2, x2, a, z2]], [-1, 0, .8, (a, b) => [x, a, z2, x, b, z2, x, b, z, x, a, z]], [0, 1, .92, (a, b) => [x2, a, z2, x2, b, z2, x, b, z2, x, a, z2]], [0, -1, .72, (a, b) => [x, a, z, x, b, z, x2, b, z, x2, a, z]]])
        for (let l = 0; l < L;) { const c = get(i, j, l); if (c < min || get(i + di, j + dj, l) >= min) { l++; continue; } const b = band(c); let e = l + 1; while (e < L && get(i, j, e) >= min && band(get(i, j, e)) === b && get(i + di, j + dj, e) < min) e++; put(b, k, f(edge[l], edge[e])); l = e; }
    }
    return { pos: new Float32Array(pos), col: new Uint8Array(col) };
  };
  return { outer: shell(OUTER), core: shell(CORE) };
}
// The tallest storms: a strong core of 45 dBZ or more in the lowest 5 km, followed up without a gap to where its echo fades.
// Sends back the best of each 2 degree square, so the page can pick the tallest one that's over land
function tallest(set) {
  const { s, km, pool } = set, n = Math.max(1, Math.round(6 / pool)), w = Math.floor(s[0].w / n), h = Math.floor(s[0].h / n); const bins = new Map(), low = km.filter(k => k <= 5).length; let wet = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const m = s.map(({ v, w: W }) => { let a = 0, k = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = v[(j * n + y) * W + i * n + x]; if (q >= 36) k++; if (q > a) a = q; } return k > 1 || n === 1 ? a : 0; });
    if (Math.max(...m) >= 40) wet++; let c = m.findIndex(q => q >= 90); if (c < 0 || c >= low) continue; let t = c; while (t + 1 < m.length && m[t + 1] >= 36) t++;
    const p = Math.max(...m), bin = (i * n * pool / 200 | 0) + ',' + (j * n * pool / 200 | 0), best = bins.get(bin); if (!best || t > best.t || t === best.t && p > best.p) bins.set(bin, { t, p, i, j });
  }
  return { wet, tops: [...bins.values()].sort((a, b) => b.t - a.t || b.p - a.p).map(q => ({ km: km[q.t], dbz: q.p / 2, lon: WEST + (q.i + .5) * n * pool * .01, lat: NORTH - (q.j + .5) * n * pool * .01 })) };
}

onmessage = async ({ data: m }) => {
  try {
    if (m.do === 'load') {
      let n = 0; const s = new Array(m.urls.length), q = m.urls.map((u, i) => [u, i]);
      await Promise.all([0, 1].map(async () => { for (let j; j = q.shift();) { s[j[1]] = await slice(j[0], m.pool); postMessage({ do: 'progress', id: m.id, n: ++n, of: s.length }); } }));
      const set = { s, km: m.km, pool: m.pool }; sets.set(m.id, set); postMessage({ do: 'loaded', id: m.id, ...tallest(set) });
    } else if (m.do === 'build') { const r = build(m); postMessage({ do: 'built', job: m.job, id: m.id, view: { cx: m.cx, cy: m.cy, K: m.K }, r }, r ? [r.outer.pos.buffer, r.outer.col.buffer, r.core.pos.buffer, r.core.col.buffer] : []); } else if (m.do === 'drop') sets.delete(m.id);
  } catch (e) { postMessage({ do: 'failed', id: m.id, job: m.job, error: String(e.message || e) }); }
};
