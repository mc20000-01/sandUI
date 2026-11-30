/* Fixture tests for scripts/check-css-scale.py: off-scale values, camelCase
   props, CSS-in-JS commas, arbitrary Tailwind, containers and stable JSON.
   Run with: node --test tests/css-scale.test.mjs */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECKER = path.join(ROOT, 'scripts', 'check-css-scale.py');
let dir;

before(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sandui-css-test-')); });
after(() => { if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

function fixture(name, content) {
  const target = path.join(dir, name);
  fs.writeFileSync(target, content, 'utf8');
  return target;
}

function run(args) {
  return spawnSync('python3', [CHECKER, ...args, '--json'], { cwd: ROOT, encoding: 'utf8' });
}

function violations(...args) {
  const result = run(args);
  assert.ok(result.status === 0 || result.status === 1, result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}

test('camelCase props are normalized before scale checks', () => {
  const file = fixture('camel.js', "const style = { borderRadius: '13px', paddingTop: '7px' };\n");
  const found = violations(file);
  assert.ok(found.some(item => item.property === 'border-radius' && item.value === '13px'), JSON.stringify(found));
  assert.ok(found.some(item => item.property === 'padding-top' && item.value === '7px'), JSON.stringify(found));
});

test('fractional and rounded-off values are rejected', () => {
  const css = fixture('fractional.css', '.x { padding: 4.5px; border-radius: 1rem; gap: 2.4px; }\n');
  const found = violations(css);
  assert.ok(found.some(item => item.property === 'padding' && item.value === '4.5px'));
  assert.ok(found.some(item => item.property === 'gap' && item.value === '2.4px'));
  assert.ok(!found.some(item => item.property === 'border-radius'), '16px from 1rem is exact');
});

test('CSS-in-JS commas do not swallow following declarations', () => {
  const file = fixture('inline.js', "const s = { style: { padding: '13px', borderRadius: '9px' } };\n");
  const found = violations(file);
  assert.ok(found.some(item => item.property === 'padding' && item.value === '13px'), JSON.stringify(found));
  assert.ok(found.some(item => item.property === 'border-radius' && item.value === '9px'), JSON.stringify(found));
});

test('arbitrary Tailwind spacing and radius are checked', () => {
  const file = fixture('tailwind.js', "<div class=\"p-[13px] rounded-[13px] gap-2.5 rounded-xl mb-[4.4px]\"></div>\n");
  const found = violations(file);
  assert.ok(found.some(item => item.property === 'p-[13px]' && item.kind === 'spacing'));
  assert.ok(found.some(item => item.property === 'rounded-[13px]' && item.kind === 'radius'));
  assert.ok(found.some(item => item.property === 'mb-[4.4px]' && item.kind === 'spacing'));
  assert.ok(!found.some(item => item.property === 'gap-2.5'), '10px is on scale');
  assert.ok(!found.some(item => item.property === 'rounded-xl'), '12px is on scale');
});

test('container selectors must use the shared padding token', () => {
  const css = fixture('containers.css', '.sand-card { color: red; }\n.sand-stat-tile { padding: 12px; }\n.sand-gallery-card { padding: var(--sand-space-card); }\n');
  const found = violations(css);
  assert.ok(found.some(item => item.property === '.sand-card' && item.kind === 'container'));
  assert.ok(found.some(item => item.property === '.sand-stat-tile' && item.kind === 'container'));
  assert.ok(!found.some(item => item.property === '.sand-gallery-card'), JSON.stringify(found));
});

test('missing paths and directories are reported instead of silently skipped', () => {
  const missing = path.join(dir, 'does-not-exist.css');
  const foundMissing = violations(missing);
  assert.ok(foundMissing.some(item => item.kind === 'path' && item.value === 'missing'));
  const nested = path.join(dir, 'nested');
  fs.mkdirSync(nested, { recursive: true });
  fs.writeFileSync(path.join(nested, 'bad.css'), '.a { padding: 13px; }\n');
  const foundDir = violations(nested);
  assert.ok(foundDir.some(item => item.property === 'padding' && item.value === '13px'));
});

test('JSON output has a stable schema, order and values', () => {
  const file = fixture('stable.css', '.b { gap: 13px; }\n.a { padding: 7px; }\n');
  const first = run([file]);
  const second = run([file]);
  assert.equal(first.stdout, second.stdout);
  const found = JSON.parse(first.stdout);
  assert.equal(found.length, 2);
  for (const item of found) {
    assert.deepEqual(Object.keys(item).sort(), ['file', 'kind', 'line', 'property', 'source', 'suggest', 'value']);
  }
  assert.deepEqual(found.map(item => item.property), ['gap', 'padding']);
});

test('the project itself passes the checker', () => {
  const result = run([]);
  assert.equal(result.status, 0, result.stdout);
  assert.equal(result.stdout.trim(), '[]');
});
