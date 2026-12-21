import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { RUNTIME_FILES, MAINLINE_EXTRAS } from './runtime-files.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const bundle = path.resolve(here, '..');
const src = path.resolve(bundle, '..', '实验室原型');
const dist = path.join(bundle, 'dist');
const mainline = path.resolve(here, '../../../../应用/zones/lab');
const defaultTests = path.resolve(here, '../../../../../..', 'Projects', 'rea');
const argv = process.argv.slice(2);
const cmd = argv[0] || '';
const has = (name) => argv.includes(name);
const flag = (name, fallback = '') => {
  const key = name.startsWith('--') ? name : `--${name}`;
  const i = argv.indexOf(key);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};
const META_FILES = ['README.md', 'LICENSE', 'plugin.json'];
const DIST_FILES = [...RUNTIME_FILES, ...META_FILES];

const plugin = JSON.parse(fs.readFileSync(path.join(bundle, 'plugin.json'), 'utf8'));
const toPosix = (p) => p.replace(/\\/g, '/');
const sha256 = (file) => {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(file));
  return hash.digest('hex');
};

function readManifest() {
  const raw = fs.readFileSync(path.join(src, 'lab-manifest.js'), 'utf8');
  return JSON.parse(raw.replace(/^window\.LAB_MANIFEST=/, '').replace(/;\s*$/, ''));
}

function runNode(args, timeout = 280000) {
  const started = Date.now();
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout });
  return { code: r.status, signal: r.signal, out: ((r.stdout || '') + (r.stderr || '')).trim(), ms: Date.now() - started, error: r.error };
}

function tail(text, lines = 3) {
  return text.split(/\r?\n/).filter((line) => line.trim()).slice(-lines).join(' | ');
}

function summaryCounts(out) {
  const lines = out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const last = lines[lines.length - 1] || '';
  let m = /(\d+)\/(\d+) PASS/.exec(last);
  if (m) return { last, pass: Number(m[1]), total: Number(m[2]) };
  m = /(\d+)\s+PASS\s*\/\s*(\d+)\s+FAIL/.exec(last);
  if (m) return { last, pass: Number(m[1]), total: Number(m[1]) + Number(m[2]) };
  m = /TOTAL\s+(\d+)\/(\d+)/.exec(last);
  if (m) return { last, pass: Number(m[1]), total: Number(m[2]) };
  return { last, pass: -1, total: -1 };
}

function build() {
  const manifestRun = runNode([path.join(here, 'build-manifest.mjs')]);
  if (manifestRun.code !== 0) {
    console.log('build FAIL · manifest · ' + tail(manifestRun.out, 6));
    process.exit(1);
  }
  console.log(manifestRun.out.split(/\r?\n/).filter(Boolean).slice(-1)[0]);
  const packRun = runNode([path.join(here, 'pack.mjs')]);
  if (packRun.code !== 0) {
    console.log('build FAIL · pack · ' + tail(packRun.out, 6));
    process.exit(1);
  }
  const finalLine = packRun.out.split(/\r?\n/).filter(Boolean).slice(-1)[0] || '';
  console.log(finalLine);
  const distCount = fs.readdirSync(dist).length;
  console.log(`build PASS · v${plugin.version} · dist ${distCount} files · ${manifestRun.ms + packRun.ms}ms`);
}

function verify() {
  const errors = [];
  const notes = [];
  const manifest = readManifest();
  const check = (ok, label, detail = '') => {
    if (ok) notes.push(label);
    else errors.push(label + (detail ? '：' + detail : ''));
  };
  check(manifest.version === plugin.version, '版本与清单一致', `plugin ${plugin.version} / manifest ${manifest.version}`);
  check(manifest.counts.models === 24 && manifest.counts.interactiveLabs === 14 && manifest.counts.infoModules === 9 && manifest.counts.mathModules === 24, '核心计数口径', JSON.stringify(manifest.counts));

  const missingSrc = RUNTIME_FILES.filter((f) => !fs.existsSync(path.join(src, f)));
  const missingDist = RUNTIME_FILES.filter((f) => !fs.existsSync(path.join(dist, f)));
  check(!missingSrc.length, '源码运行时文件齐全', missingSrc.join(','));
  check(!missingDist.length, 'dist 运行时文件齐全', missingDist.join(','));
  const mismatched = RUNTIME_FILES.filter((f) => fs.existsSync(path.join(src, f)) && fs.existsSync(path.join(dist, f)) && sha256(path.join(src, f)) !== sha256(path.join(dist, f)));
  check(!mismatched.length, 'dist 与源码逐文件一致', mismatched.slice(0, 8).join(','));

  const jsFiles = RUNTIME_FILES.filter((f) => f.endsWith('.js') && fs.existsSync(path.join(src, f)));
  const syntaxBad = [];
  for (const f of jsFiles) {
    const r = runNode(['--check', path.join(src, f)], 30000);
    if (r.code !== 0) syntaxBad.push(f);
  }
  check(!syntaxBad.length, '运行时 JS 语法检查', syntaxBad.join(','));

  const commentBad = [];
  for (const f of RUNTIME_FILES) {
    const p = path.join(src, f);
    if (!fs.existsSync(p)) continue;
    const text = fs.readFileSync(p, 'utf8');
    const hit = f.endsWith('.js')
      ? /(^|[^:])\/\//m.test(text) || /\/\*/.test(text)
      : f.endsWith('.css') ? /\/\*/.test(text) : /<!--/.test(text);
    if (hit) commentBad.push(f);
  }
  check(!commentBad.length, '运行时零注释契约', commentBad.join(','));

  const unitBad = [];
  const legacyUnit = /mol\/L|g\/mol|g\/mL|m\/s\b|°C/g;
  for (const f of RUNTIME_FILES.filter((x) => /\.(js|html)$/.test(x) && fs.existsSync(path.join(src, x)))) {
    const hits = [...new Set(fs.readFileSync(path.join(src, f), 'utf8').match(legacyUnit) || [])];
    if (hits.length) unitBad.push(`${f}:${hits.join('/')}`);
  }
  check(!unitBad.length, '单位规范（无旧斜杠写法）', unitBad.slice(0, 8).join(' '));

  const missingRefs = [];
  for (const f of RUNTIME_FILES.filter((x) => x.endsWith('.html') && fs.existsSync(path.join(dist, x)))) {
    const html = fs.readFileSync(path.join(dist, f), 'utf8');
    for (const m of html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))"/g)) {
      if (!fs.existsSync(path.join(dist, m[1]))) missingRefs.push(`${f}->${m[1]}`);
    }
  }
  check(!missingRefs.length, 'dist 页面引用无缺失', missingRefs.slice(0, 8).join(' '));

  const missingMain = [];
  const diffMain = [];
  for (const f of DIST_FILES) {
    const a = path.join(dist, f);
    const b = path.join(mainline, f);
    if (!fs.existsSync(b)) missingMain.push(f);
    else if (sha256(a) !== sha256(b)) diffMain.push(f);
  }
  const extraMain = fs.existsSync(mainline)
    ? fs.readdirSync(mainline).filter((f) => !DIST_FILES.includes(f) && !MAINLINE_EXTRAS.includes(f))
    : [];
  const missingMeta = META_FILES.filter((f) => !fs.existsSync(path.join(dist, f)));
  check(!missingMeta.length, 'dist 元数据齐全', missingMeta.join(','));
  check(!extraMain.length, '主线无多余文件', extraMain.slice(0, 8).join(','));
  const drift = [...new Set([...missingMain, ...diffMain])];
  if (has('--strict-mainline')) {
    check(!drift.length, '主线与 dist 一致', `missing ${missingMain.slice(0, 5).join(',')} diff ${diffMain.slice(0, 5).join(',')}`);
  } else if (drift.length) {
    notes.push(`主线漂移 ${drift.length} 文件（WARN：${drift.slice(0, 6).join(',')}）`);
    console.log('WARN 主线存在集成差异，未按 dist 覆盖：' + drift.slice(0, 10).join(', '));
  } else {
    notes.push('主线与 dist 一致');
  }

  if (errors.length) {
    errors.forEach((e) => console.log('FAIL ' + e));
    console.log(`verify FAIL · ${errors.length} 项 · ${notes.length} 项通过`);
    process.exit(1);
  }
  console.log(`verify PASS · ${notes.length}/${notes.length} · dist ${fs.readdirSync(dist).length} 文件 · 主线 ${fs.existsSync(mainline) ? fs.readdirSync(mainline).length : 0} 文件 · 主线漂移 ${drift.length}`);
}

function sync() {
  if (!fs.existsSync(path.join(bundle, 'plugin.json'))) {
    console.log('sync FAIL · plugin.json 缺失');
    process.exit(1);
  }
  const drift = DIST_FILES.filter((f) => !fs.existsSync(path.join(mainline, f)) || sha256(path.join(dist, f)) !== sha256(path.join(mainline, f)));
  if (drift.length && !has('--force')) {
    console.log(`sync FAIL · 主线存在 ${drift.length} 处集成差异，未覆盖：${drift.slice(0, 10).join(', ')} · 确认覆盖加 --force`);
    process.exit(1);
  }
  fs.mkdirSync(mainline, { recursive: true });
  let copied = 0;
  for (const f of fs.readdirSync(dist)) {
    const from = path.join(dist, f);
    const to = path.join(mainline, f);
    if (!fs.statSync(from).isFile()) continue;
    fs.copyFileSync(from, to);
    copied++;
  }
  let removed = 0;
  for (const f of fs.readdirSync(mainline)) {
    if (DIST_FILES.includes(f) || MAINLINE_EXTRAS.includes(f)) continue;
    const p = path.join(mainline, f);
    if (fs.statSync(p).isFile()) {
      fs.unlinkSync(p);
      removed++;
    }
  }
  let diff = 0;
  for (const f of DIST_FILES) {
    const a = path.join(dist, f);
    const b = path.join(mainline, f);
    if (!fs.existsSync(b) || sha256(a) !== sha256(b)) diff++;
  }
  if (diff) {
    console.log(`sync FAIL · ${diff} 文件哈希不一致`);
    process.exit(1);
  }
  console.log(`sync PASS · copied ${copied} · removed ${removed} · 主线 ${fs.readdirSync(mainline).length} 文件（保留 ${MAINLINE_EXTRAS.join(',')}）`);
}

function regress() {
  const testsDir = path.resolve(flag('tests', process.env.LAB_TEST_DIR || defaultTests));
  const file = flag('file', '');
  const version = plugin.version;
  const parts = version.split('.').map((x) => Number(x));
  const latest = `test-v${parts[0]}${parts[1]}${parts[2]}.mjs`;
  const testFile = path.join(testsDir, file || latest);
  if (!fs.existsSync(testFile)) {
    console.log(`regress FAIL · 测试文件不存在：${testFile}`);
    process.exit(1);
  }
  const target = flag('target', 'both');
  const targets = target === 'both' ? ['source', 'dist'] : [target];
  if (targets.some((t) => !['source', 'dist'].includes(t))) {
    console.log('regress FAIL · --target 只能是 source / dist / both');
    process.exit(1);
  }
  const started = Date.now();
  const results = [];
  for (const t of targets) {
    const root = toPosix(t === 'source' ? src : dist) + '/';
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-workflow-'));
    try {
      const r = runNode([testFile, root, outDir], 285000);
      const counts = summaryCounts(r.out);
      const last = counts.last;
      const ok = r.code === 0 && counts.total > 0 && counts.pass === counts.total;
      results.push({ target: t, ok, ms: r.ms, tail: tail(r.out, ok ? 2 : 12), last });
      if (!ok) {
        console.log(`regress FAIL · ${t} · ${path.basename(testFile)} · ${r.ms}ms`);
        console.log(r.out.split(/\r?\n/).slice(-25).join('\n'));
        process.exit(1);
      }
    } finally {
      fs.rmSync(outDir, { recursive: true, force: true });
    }
  }
  const summary = results.map((r) => `${r.target} ${r.ms}ms`).join(' · ');
  console.log(`regress PASS · ${path.basename(testFile)} · ${summary} · total ${Date.now() - started}ms`);
}

if (cmd === 'build') build();
else if (cmd === 'verify') verify();
else if (cmd === 'sync') sync();
else if (cmd === 'regress') regress();
else {
  console.log('用法：node lab-workflow.mjs <build|verify|regress|sync> [--target source|dist|both] [--tests <dir>] [--file <test.mjs>]');
  process.exit(cmd ? 1 : 0);
}