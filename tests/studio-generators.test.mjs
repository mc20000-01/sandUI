/* Generated Studio snippets must parse, be structurally valid and keep hostile
   prop values inert. Run with: node --test tests/studio-generators.test.mjs */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

import {
  CATALOG, GENERATOR_IDS, LANGUAGES, STATE_LABS,
  generateCss, generateHtml, generateJsx, generateText, formatCode, validateGenerated
} from '../assets/studio-generators.js';

const NASTY = '" \' \\ ${something} </script> <element> &test `';
const ALL_LABS = STATE_LABS.reduce((map, item) => Object.assign(map, { [item.key]: true }), {});
const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

function syntaxOk(code) {
  const result = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: code, encoding: 'utf8' });
  return { ok: result.status === 0, message: (result.stderr || '').trim() };
}

function checkMarkup(markup) {
  const issues = [];
  const stack = [];
  const tagPattern = /<\/?([A-Za-z][\w:-]*)\b([^>]*)>/g;
  let match;
  while ((match = tagPattern.exec(markup)) !== null) {
    const raw = match[0];
    const tag = match[1].toLowerCase();
    const attrs = match[2];
    if (/\son[a-z]+\s*=/i.test(attrs)) issues.push('inline event handler on <' + tag + '>');
    if (/javascript\s*:/i.test(attrs)) issues.push('javascript URL on <' + tag + '>');
    const unquoted = /\s([A-Za-z_:][\w:.-]*)\s*=\s*(?!["'])[^\s>]+/.test(attrs);
    if (unquoted) issues.push('unquoted attribute on <' + tag + '>');
    if (raw.startsWith('</')) {
      const open = stack.pop();
      if (open !== tag) issues.push('expected </' + open + '>, found </' + tag + '>');
    } else if (!VOID_TAGS.has(tag) && !/\/>$/.test(raw.trim())) {
      stack.push(tag);
    }
  }
  if (stack.length) issues.push('unclosed tags: ' + stack.join(', '));
  if (/<script\b/i.test(markup)) issues.push('embedded script');
  return issues;
}

function nastyProps(defaults, entryId) {
  const props = {};
  Object.keys(defaults).forEach(key => {
    const value = defaults[key];
    if (typeof value === 'boolean') props[key] = false;
    else if (typeof value === 'number') props[key] = key === 'value' ? 42 : value;
    else props[key] = NASTY;
  });
  if (entryId === 'progress' || entryId === 'datatable') props.value = 42;
  return props;
}

test('catalog exposes the 13 Studio components with unique ids and complete languages', () => {
  assert.equal(GENERATOR_IDS.length, 13);
  assert.equal(new Set(GENERATOR_IDS).size, 13);
  assert.deepEqual(GENERATOR_IDS, CATALOG.map(item => item.id));
  assert.deepEqual(LANGUAGES.map(item => item.value), ['jsx', 'jsx-standalone', 'html', 'css', 'text']);
  CATALOG.forEach(entry => {
    assert.ok(entry.label && entry.category && entry.icon, entry.id + ' has catalog metadata');
    assert.ok(Array.isArray(entry.fields) && entry.fields.length > 0, entry.id + ' has fields');
    entry.fields.forEach(field => assert.ok(Object.prototype.hasOwnProperty.call(entry.defaults, field.key),
      entry.id + ' field ' + field.key + ' has a default'));
  });
});

for (const mode of ['jsx', 'jsx-standalone']) {
  for (const entry of CATALOG) {
    test(mode + ': ' + entry.id + ' generates parseable code with default and hostile props', () => {
      for (const props of [entry.defaults, nastyProps(entry.defaults, entry.id)]) {
        const code = generateJsx(entry, props, ALL_LABS, { language: mode });
        assert.deepEqual(validateGenerated(code, mode), [], entry.id + ' structured validation');
        assert.match(code, /export default function [A-Za-z]/);
        assert.match(code, /return html`/);
        assert.ok(code.includes('previewState'), entry.id + ' exposes state-lab classes');
        const parsed = syntaxOk(code);
        assert.ok(parsed.ok, mode + ' ' + entry.id + ' syntax: ' + parsed.message + '\n' + code);
        const formatted = formatCode(code);
        assert.equal(syntaxOk(formatted).ok, true, 'formatCode keeps ' + mode + ' ' + entry.id + ' parseable');
      }
    });
  }
}

for (const entry of CATALOG) {
  test('html: ' + entry.id + ' generates safe, balanced markup with hostile props', () => {
    const props = nastyProps(entry.defaults, entry.id);
    const markup = generateHtml(entry, props, ALL_LABS);
    assert.deepEqual(validateGenerated(markup, 'html'), [], entry.id + ' structured validation');
    assert.deepEqual(checkMarkup(markup), [], entry.id + ' markup\n' + markup);
    assert.ok(markup.includes('sand-studio-example'), entry.id + ' keeps the preview wrapper');
    assert.ok(!markup.includes('<element>'), entry.id + ' escapes hostile element text');
    assert.ok(!markup.includes('&test'), entry.id + ' escapes ampersands in hostile text');
  });

  test('css/text: ' + entry.id + ' generate structurally valid output', () => {
    const css = generateCss(entry, nastyProps(entry.defaults, entry.id), ALL_LABS);
    assert.deepEqual(validateGenerated(css, 'css'), [], entry.id + ' CSS validation');
    assert.ok(css.includes('.sand-studio-example'), entry.id + ' CSS targets the preview');
    assert.ok(!/url\s*\(/i.test(css), entry.id + ' CSS has no url() injection');
    const text = generateText(entry, nastyProps(entry.defaults, entry.id), ALL_LABS);
    assert.ok(text.includes(entry.label));
    assert.ok(text.includes('State lab:'));
  });
}

test('generated JSX keeps quotes, backslashes, template markers and closing tags inert', () => {
  const entry = CATALOG.find(item => item.id === 'button');
  const jsx = generateJsx(entry, { ...entry.defaults, label: NASTY }, {}, { language: 'jsx' });
  assert.ok(jsx.includes(JSON.stringify(NASTY)), 'nasty label is a JSON string literal');
  assert.equal(syntaxOk(jsx).ok, true);
});

test('formatCode removes trailing whitespace without changing behavior', () => {
  const source = 'const a = 1;   \n\nconst b = 2;\t\n';
  assert.equal(formatCode(source), 'const a = 1;\n\nconst b = 2;\n');
});
