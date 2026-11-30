/* Guideline checks for Studio custom elements. Pure helpers only: no DOM. */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CUSTOM_STORAGE_KEY, CUSTOM_PREFIX, parseProps, formatProps, parseIdeas,
  normalizeCustomElement, validateCustomElement, loadCustomElements,
  saveCustomElements, customCatalogEntry, resolveMarkup
} from '../assets/studio-guidelines.js';

const GOOD = {
  id: 'sand-timeline',
  label: 'Timeline',
  category: 'Data',
  description: 'Shows recent activity',
  markup: '<div class="sand-card space-y-2 theme-bg-primary"><strong>{{label}}</strong><i data-lucide="clock"></i></div>',
  props: { label: 'Activity' },
  ideaId: '1795994180991-7r54os',
  ideaText: 'Add a timeline element'
};

function memoryStorage() {
  const map = new Map();
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value))
  };
}

test('parseProps and formatProps round trip common value types', () => {
  const props = parseProps('label=Upcoming\ncount=3\nenabled=true\nquiet=false\nname="Two words"');
  assert.deepEqual(props, { label: 'Upcoming', count: 3, enabled: true, quiet: false, name: 'Two words' });
  assert.equal(formatProps(props), 'label=Upcoming\ncount=3\nenabled=true\nquiet=false\nname=Two words');
});

test('parseIdeas keeps only ideas with usable ids', () => {
  const ideas = parseIdeas([{ id: '1795994180991-7r54os', text: 'A timeline', status: 'demo' }, { id: '', text: 'No id' }]);
  assert.equal(ideas.length, 1);
  assert.equal(ideas[0].text, 'A timeline');
});

test('normalizeCustomElement clamps ids, props and idea references', () => {
  const element = normalizeCustomElement({ id: 'My Cool Thing', label: '  Cool  ', props: 'a=1', ideaId: 'short' });
  assert.equal(element.id, 'my-cool-thing');
  assert.equal(element.label, 'Cool');
  assert.equal(element.props.a, 1);
  assert.equal(element.ideaId, '');
});

test('a compliant custom element passes the guideline check', () => {
  const result = validateCustomElement(GOOD);
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
  assert.equal(result.element.id, 'sand-timeline');
});

test('unsafe markup is rejected rather than silently accepted', () => {
  const cases = [
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<div onclick="bad()">x</div>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<div style="margin: 13px">x</div>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<script>alert(1)</script>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<a href="javascript:bad()">x</a>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<img src="/x">', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<div class="p-13">x</div>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<div class="rounded-11">x</div>', props: {} },
    { id: 'sand-unsafe', label: 'Unsafe', markup: '<svg viewBox="0 0 10 10"></svg>', props: {} }
  ];
  cases.forEach(input => {
    const result = validateCustomElement(input);
    assert.equal(result.ok, false, JSON.stringify(input.markup));
    assert.ok(result.errors.length > 0, JSON.stringify(input.markup));
  });
});

test('missing prop defaults and emoji copy are reported', () => {
  const missing = validateCustomElement({ ...GOOD, markup: '<span>{{missing}}</span>' });
  assert.ok(missing.errors.some(issue => issue.includes('missing')));
  const emoji = validateCustomElement({ ...GOOD, label: 'Timeline \u2728' });
  assert.ok(emoji.errors.some(issue => issue.includes('emoji')));
});

test('custom catalog entries expose editable props and idea metadata', () => {
  const result = validateCustomElement(GOOD);
  const entry = customCatalogEntry(result.element);
  assert.equal(entry.id, CUSTOM_PREFIX + 'sand-timeline');
  assert.equal(entry.custom, true);
  assert.deepEqual(entry.defaults, { label: 'Activity' });
  assert.equal(entry.fields[0].key, 'label');
  assert.equal(entry.ideaId, GOOD.ideaId);
  assert.equal(entry.ideaText, GOOD.ideaText);
  assert.equal(entry.guidelineOk, true);
  assert.deepEqual(entry.guidelineIssues, []);
});

test('markup placeholders are escaped before rendering', () => {
  assert.equal(resolveMarkup('<strong>{{label}}</strong>', { label: '<img src=x>' }), '<strong>&lt;img src=x&gt;</strong>');
});

test('custom elements persist through an injected storage object', () => {
  const store = memoryStorage();
  assert.deepEqual(loadCustomElements(store), []);
  assert.equal(saveCustomElements([validateCustomElement(GOOD).element], store), true);
  const loaded = loadCustomElements(store);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'sand-timeline');
  assert.ok(store.getItem(CUSTOM_STORAGE_KEY));
});
