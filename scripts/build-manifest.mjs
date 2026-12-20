import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const bundle = path.resolve(here, '..');
const src = path.resolve(bundle, '..', '实验室原型');
const plugin = JSON.parse(fs.readFileSync(path.join(bundle, 'plugin.json'), 'utf8'));

function runWindowScript(file) {
  const ctx = { window: {}, document: { addEventListener() {} }, setTimeout() {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(src, file), 'utf8'), ctx);
  return ctx.window;
}

function extractModels() {
  const code = fs.readFileSync(path.join(src, 'lab-app.js'), 'utf8');
  const start = code.indexOf('var models={');
  if (start < 0) throw new Error('models table not found');
  let i = start + 'var models='.length;
  let depth = 0, quote = '', esc = false, end = -1;
  for (; i < code.length; i++) {
    const c = code[i];
    if (quote) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === quote) quote = '';
      continue;
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '/' && code[i + 1] === '/') { i = code.indexOf('\n', i) - 1; continue; }
    if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 1; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  if (end < 0) throw new Error('models table unbalanced');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code.slice(start, end) + '; this.models=models;', ctx);
  return ctx.models;
}

const exp = runWindowScript('experiments-data.js');
const rx = runWindowScript('reaction-data.js');
const pt = runWindowScript('periodic-data.js');
const info = runWindowScript('lab-info.js').LabInfo;
const stage = runWindowScript('demo-stage.js').DemoStage;
const math = runWindowScript('math-lab.js').MathLab;
const models = extractModels();

const labs = exp.LAB_CATALOG.labs;
const bySubject = {};
const groups = {};
const demoScenes = new Set();
for (const l of labs) {
  bySubject[l.s] = (bySubject[l.s] || 0) + 1;
  demoScenes.add(stage.sceneOf(l).name);
}
for (const m of Object.values(models)) {
  const g = m.group || 'chem';
  groups[g] = (groups[g] || 0) + 1;
}

const manifest = {
  schema: 'workbench/lab-manifest/v2',
  version: plugin.version,
  generated: '2026-12-20',
  counts: {
    experiments: labs.length,
    bySubject,
    interactiveLabs: info.keys().length,
    infoModules: info.blocks.length,
    models: Object.keys(models).length,
    modelGroups: groups,
    mathModules: math.keys.length,
    reactions: rx.REACTION_DATA.length,
    elements: pt.PERIODIC_TABLE.elements.length,
    demo: {
      labs: labs.length,
      scenes: demoScenes.size,
      exclusive: labs.filter(l => l.visual).length,
      details: stage.detailCount()
    }
  }
};

fs.writeFileSync(path.join(src, 'lab-manifest.js'), 'window.LAB_MANIFEST=' + JSON.stringify(manifest) + ';\n');
console.log('manifest', manifest.version, JSON.stringify(manifest.counts));