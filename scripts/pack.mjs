import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const bundle = path.resolve(here, '..');
const src = path.resolve(bundle, '..', '实验室原型');
const dist = path.join(bundle, 'dist');
const runtime = [
  '演示总台.html', '分步演示.html', '实验目录.html', '物理演示.html', '化学演示.html', '生物演示.html', '数学演示.html', '模型演示.html',
  'lab-shell.css', 'lab-sci.css', 'lab-scene.css', 'lab-bases.css', 'lab-info.css', 'lab-v2.css', 'chem-balance.css', 'model-builder.css', 'periodic.css', 'bio-microscope.css', 'bio-plasmolysis.css', 'bio-respiration.css', 'bio-pigments.css', 'phy-circuit.css', 'chem-limit.css', 'demo-player.css', 'math-lab.css',
  'lab-manifest.js', 'lab-sci.js', 'lab-v2.js', 'lab-scope.js', 'lab-app.js', 'lab-basis.js', 'lab-info.js', 'lab-coach.js', 'chem-prep.js', 'chem-titration.js', 'chem-balance.js', 'chem-limit.js',
  'phy-projectile.js', 'phy-circuit.js', 'bio-microscope.js', 'bio-plasmolysis.js', 'bio-respiration.js', 'bio-pigments.js', 'bio-tabs.js', 'model-builder.js', 'reaction-data.js', 'periodic-data.js', 'periodic.js', 'catalog.js', 'experiments-data.js', 'demo-stage.js', 'demo-player.js', 'math-lab.js'
];
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
let total = 0;
for (const f of runtime) {
  const from = path.join(src, f);
  if (!fs.existsSync(from)) throw new Error('missing runtime file: ' + f);
  const to = path.join(dist, f);
  fs.copyFileSync(from, to);
  const n = fs.statSync(to).size; total += n;
  console.log(f.padEnd(24), String(n).padStart(8), 'bytes');
}
for (const f of ['README.md', 'LICENSE', 'plugin.json']) fs.copyFileSync(path.join(bundle, f), path.join(dist, f));
// 冒烟：确认每个 HTML 引用的本地脚本/样式均存在于 dist
const refs = new Set();
for (const f of runtime.filter(x => x.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dist, f), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))"/g)) refs.add(m[1]);
}
const missing = [...refs].filter(r => !fs.existsSync(path.join(dist, r)));
console.log('dist files:', fs.readdirSync(dist).length, 'total bytes:', total, 'missing refs:', missing.length ? missing : 'none');
if (missing.length) process.exitCode = 1;