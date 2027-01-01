// Rebuilds public/orbit-body.js, the look and the gestures of Orbit, from TerraViz's own source:
//   git clone https://github.com/zyra-project/terraviz ../terraviz
//   node tools/orbit/build.mjs ../terraviz
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), from = path.resolve(process.argv[2] || '../terraviz'), services = path.join(from, 'src/services');
if (!existsSync(services)) { console.error('No TerraViz at ' + from); process.exit(1); }
const at = execFileSync('git', ['-C', from, 'rev-parse', '--short=12', 'HEAD']).toString().trim();
await build({
  entryPoints: [path.join(here, 'entry.ts')], outfile: path.join(here, '../../public/orbit-body.js'), bundle: true, minify: true, format: 'iife', legalComments: 'none', define: { __BUNDLED_DEV__: 'false' },
  banner: { js: `// Orbit, from TerraViz (https://github.com/zyra-project/terraviz, commit ${at}). Copyright 2026 The Zyra Project. Apache-2.0, in orbit-license.txt beside this file. Changed for Meteora: bundled, without its Earth.\n// Built by tools/orbit/build.mjs. Change it there, not here.` },
  plugins: [{ name: 'meteora', setup(b) {
    // The island already has three.js on the page
    b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'page' }));
    b.onLoad({ filter: /.*/, namespace: 'page' }, () => ({ contents: 'module.exports=window.THREE' }));
    b.onResolve({ filter: /photorealEarth$/ }, () => ({ path: path.join(here, 'earth.ts') }));
    b.onResolve({ filter: /^terraviz\// }, a => ({ path: path.join(services, a.path.slice(9) + '.ts') }));
  } }],
});
copyFileSync(path.join(from, 'LICENSE'), path.join(here, '../../public/orbit-license.txt'));
console.log('public/orbit-body.js is from TerraViz ' + at);
