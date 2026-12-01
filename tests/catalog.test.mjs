/* Catalog contract tests: one registry, one runtime, one Studio catalog.
   These run without a browser; the runtime is evaluated in JSDOM so each code
   snippet is actually upgraded, not just regex-checked. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import {
  ALIASES, BY_ID, ELEMENT_IDS, ELEMENTS, PREACT_ONLY_BY_ID, PREACT_ONLY_IDS,
  canonicalId, codeFor, normalizeElement, propsText
} from '../assets/element-catalog.js';
import { CATALOG } from '../assets/studio-generators.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const everythingSource = read('assets/app-pages/everything.js');
const runtimeSource = read('assets/element-runtime.js');
const styles = read('assets/styles.css') + '\n' + read('assets/tailwind.generated.css');

function createRuntime() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    runScripts: 'outside-only',
    url: 'http://localhost/'
  });
  const { window } = dom;
  window.__SANDUI_EMBED_CSS__ = true;
  window.showToast = () => {};
  window.lucide = { createIcons() {}, icons: {} };
  window.eval(runtimeSource);
  return { dom, window };
}

function renderEntry(window, id, attrs = '') {
  const host = window.document.createElement('div');
  host.innerHTML = `<element data="${id}" ${attrs}>${BY_ID[id].label}</element>`;
  window.document.body.appendChild(host);
  window.SandElements.upgrade(host);
  return { host, node: host.querySelector('element') };
}

function cssHasClass(token) {
  const escaped = '.' + token.replace(/[:[\]/.#%(),]/g, character => '\\' + character);
  return styles.includes(escaped);
}

test('the registry is the canonical 55 and aliases never add specimens', () => {
  assert.equal(ELEMENT_IDS.length, 55);
  assert.equal(new Set(ELEMENT_IDS).size, 55);
  for (const [alias, id] of Object.entries(ALIASES)) {
    assert.ok(BY_ID[id], 'alias ' + alias + ' points at missing ' + id);
    assert.ok(!BY_ID[alias], 'alias ' + alias + ' is also a canonical id');
    assert.equal(canonicalId(alias), id);
  }
  for (const item of ELEMENTS) {
    assert.ok(item.attrs.length > 0 || ['divider', 'media', 'skeleton'].includes(item.id));
    assert.match(item.label, /\S/);
    assert.match(item.note, /\S/);
    assert.doesNotMatch(item.note, /\.\.\./);
  }
});

test('Everything contains exactly the canonical ids after normalization', () => {
  const raw = [...everythingSource.matchAll(/^      id: '([^']+)'/gm)].map(match => match[1]);
  const effective = [...new Set(raw.map(canonicalId).filter(id => BY_ID[id]))].sort();
  assert.deepEqual(effective, [...ELEMENT_IDS].sort());
  const normalized = raw.map(id => normalizeElement({ id })).filter(Boolean);
  assert.equal(normalized.length, 55);
  for (const item of normalized) {
    assert.equal(item.props, propsText(BY_ID[item.id]));
    assert.equal(item.code, codeFor(BY_ID[item.id]));
    assert.ok(item.studio == null || CATALOG.some(entry => entry.id === item.studio));
  }
});

test('Every runtime canonical type has a renderer and the registry shapes the output', () => {
  const { window } = createRuntime();
  assert.deepEqual(Array.from(window.SandElements.canonicalTypes), [...ELEMENT_IDS].sort());
  for (const id of ELEMENT_IDS) {
    const { host, node } = renderEntry(window, id);
    assert.ok(node, id + ' did not render an element');
    assert.ok(node.getAttribute('data-rendered'), id + ' was not upgraded');
    assert.notEqual(node.getAttribute('data-rendered'), 'error', id + ' threw while rendering');
    assert.equal(node.getAttribute('data-element-type'), id, id + ' fell back to another renderer');
    const classes = [...host.querySelectorAll('*')].flatMap(child => [...child.classList]);
    assert.ok(classes.some(cssHasClass), id + ' rendered no class defined in styles.css or the compiled CSS');
  }
});

test('every code snippet is class-clean, parses and carries only declared attributes', () => {
  for (const item of ELEMENTS) {
    const code = codeFor(item);
    assert.doesNotMatch(code, /\.\.\./);
    assert.doesNotMatch(code, /\$\{/);
    const dom = new JSDOM(code);
    const node = dom.window.document.querySelector('element');
    assert.ok(node, item.id + ' code did not parse to an element');
    assert.equal(node.getAttribute('data'), item.id);
    for (const attribute of node.getAttributeNames()) {
      if (attribute === 'data') continue;
      assert.ok(item.attrs.includes(attribute), item.id + ' code uses undeclared attribute ' + attribute);
    }
    for (const token of [...code.matchAll(/class="([^"]+)"/g)].flatMap(match => match[1].split(/\s+/))) {
      assert.ok(cssHasClass(token), item.id + ' code references missing class ' + token);
    }
  }
});

test('Studio ids are either mapped canonical elements or justified Preact-only composites', () => {
  const studioIds = CATALOG.map(item => item.id).sort();
  const expected = new Set([
    ...ELEMENTS.filter(item => item.studio).map(item => item.studio),
    ...PREACT_ONLY_IDS
  ]);
  assert.deepEqual(studioIds, [...expected].sort());
  for (const id of PREACT_ONLY_IDS) {
    assert.match(PREACT_ONLY_BY_ID[id], /\S/, id + ' needs a justification');
    assert.ok(CATALOG.some(item => item.id === id), id + ' is not a Studio generator');
  }
  for (const item of ELEMENTS) {
    if (item.studio) assert.ok(CATALOG.some(entry => entry.id === item.studio), item.id + ' maps to missing Studio generator ' + item.studio);
  }
});

test('pages use the committed build artifacts and never the Tailwind CDN', () => {
  const pages = fs.readdirSync(ROOT).filter(name => name.endsWith('.html'));
  assert.ok(pages.length >= 30);
  for (const page of pages) {
    const source = read(page);
    assert.doesNotMatch(source, /cdn\.tailwindcss\.com/, page + ' still loads the Tailwind CDN');
    assert.match(source, /assets\/tailwind\.generated\.css/, page + ' does not load the compiled stylesheet');
  }
  assert.ok(fs.statSync(path.join(ROOT, 'ui.js')).size > 100000);
  assert.ok(fs.statSync(path.join(ROOT, 'assets', 'tailwind.generated.css')).size > 10000);
  assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'vendor', 'lucide.min.js')));
});

test('interactive specimens respond to keyboard and pointer input', () => {
  const { window } = createRuntime();
  const press = (target, key) => target.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const click = target => target.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const carousel = renderEntry(window, 'carousel').host.querySelector('.sand-carousel');
  const caption = () => carousel.querySelector('.sand-carousel-slide span').textContent;
  assert.notEqual(caption(), 'Slide 2 / 4');
  const first = caption();
  press(carousel, 'ArrowRight');
  assert.notEqual(caption(), first);
  const afterKey = caption();
  click(carousel.querySelector('[aria-label="Next slide"]'));
  assert.notEqual(caption(), afterKey);
  press(carousel, 'End');
  assert.match(caption(), /Release/);

  const calendar = renderEntry(window, 'calendar', 'month="2026-11" selected="2026-11-17"').host.querySelector('.sand-calendar');
  const selectedBefore = calendar.querySelector('.sand-calendar-day.is-selected').getAttribute('aria-label');
  press(calendar.querySelector('.sand-calendar-day.is-selected'), 'ArrowRight');
  const selectedAfter = calendar.querySelector('.sand-calendar-day.is-selected').getAttribute('aria-label');
  assert.notEqual(selectedAfter, selectedBefore);
  click(calendar.querySelector('[aria-label="Next month"]'));
  assert.match(calendar.querySelector('.sand-calendar-head span').textContent, /December 2026/);

  const context = renderEntry(window, 'context-menu').host.querySelector('.sand-context-menu');
  click(context.querySelector('button[aria-haspopup="menu"]'));
  assert.equal(context.querySelector('[role="menu"]').classList.contains('hidden'), false);
  press(context, 'ArrowDown');
  assert.ok(context.querySelector('[role="menuitem"]'));
  press(context, 'Escape');
  assert.equal(context.querySelector('[role="menu"]').classList.contains('hidden'), true);

  const drawerHost = renderEntry(window, 'drawer').host;
  click(drawerHost.querySelector('button'));
  assert.ok(window.document.querySelector('.sand-drawer'));
  press(window.document, 'Escape');
  assert.equal(window.document.querySelector('.sand-drawer'), null);

  const tabs = renderEntry(window, 'tabs').host.querySelector('.sand-tabs');
  const tabButtons = tabs.querySelectorAll('.sand-tab');
  click(tabButtons[1]);
  assert.equal(tabButtons[1].classList.contains('active'), true);
});
