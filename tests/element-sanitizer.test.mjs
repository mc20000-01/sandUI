/* Strict sanitizer fixtures: hostile attributes, URLs, classes and colors must
   never reach the rendered DOM. Run with: node --test tests/element-sanitizer.test.mjs */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SAFE_TAGS, escapeText, safeClass, safeColor, safeHref,
  sanitizeFragment, sanitizeNode
} from '../assets/element-sanitizer.js';

function fixture(tagName, attributes = {}, children = []) {
  return { nodeType: 1, tagName, attributes, childNodes: children };
}
function fixtureText(value) {
  return { nodeType: 3, nodeValue: value };
}
const api = {
  createElement(tag) {
    return {
      tag, attributes: {}, children: [],
      setAttribute(name, value) { this.attributes[name] = value; },
      appendChild(child) { this.children.push(child); }
    };
  },
  createTextNode(value) { return { text: value }; }
};

function clean(node) {
  return sanitizeNode(node, api, 0, { count: 0 });
}

test('allowlisted tags and text survive sanitizing', () => {
  const result = clean(fixture('DIV', { class: 'sand-card px-4' }, [
    fixtureText('hello'),
    fixture('strong', {}, [fixtureText('world')])
  ]));
  assert.ok(result);
  assert.equal(result.tag, 'div');
  assert.equal(result.attributes.class, 'sand-card px-4');
  assert.equal(result.children[0].text, 'hello');
  assert.equal(result.children[1].tag, 'strong');
  assert.equal(result.children[1].children[0].text, 'world');
  assert.ok(SAFE_TAGS.has('button') && SAFE_TAGS.has('table'));
});

test('event handlers, style, srcdoc and formaction are removed', () => {
  const result = clean(fixture('button', {
    onclick: 'alert(1)', onmouseover: 'x()', onerror: 'x()',
    style: 'position:fixed', srcdoc: '<script>x</script>', formaction: 'javascript:alert(1)',
    type: 'button', 'aria-label': 'Safe <button>'
  }));
  assert.deepEqual(result.attributes, { type: 'button', 'aria-label': 'Safe &lt;button&gt;' });
});

test('dangerous URLs are replaced and safe URLs are kept', () => {
  assert.equal(clean(fixture('a', { href: 'javascript:alert(1)' })).attributes.href, '#');
  assert.equal(clean(fixture('a', { href: 'data:text/html,<script>x</script>' })).attributes.href, '#');
  assert.equal(clean(fixture('a', { href: '//evil.example/path' })).attributes.href, '#');
  assert.equal(clean(fixture('a', { href: 'vbscript:msgbox(1)' })).attributes.href, '#');
  assert.equal(clean(fixture('a', { href: ' https://example.com/x ' })).attributes.href, 'https://example.com/x');
  assert.equal(clean(fixture('a', { href: '/demo/buttons', target: '_blank', rel: 'noopener noreferrer evil' })).attributes.href, '/demo/buttons');
  assert.equal(clean(fixture('a', { rel: 'noopener noreferrer evil' })).attributes.rel, 'noopener noreferrer');
  assert.equal(clean(fixture('a', { target: '_self' })).attributes.target, undefined);
  assert.equal(safeHref('\u0000javascript:alert(1)'), '#');
  assert.equal(safeHref('#local'), '#local');
});

test('class-injection overlays and arbitrary data attributes are stripped', () => {
  const result = clean(fixture('div', {
    class: 'sand-card p-4 fixed inset-0 z-[9999] top-0 left-0 pointer-events-auto opacity-0 bg-[url(x)] w-screen',
    'data-rendered': '1', 'data-foo': 'bar', 'data-sand-element': 'button', 'data-color': 'red'
  }));
  assert.equal(result.attributes.class, 'sand-card p-4');
  assert.equal(result.attributes['data-rendered'], undefined);
  assert.equal(result.attributes['data-foo'], undefined);
  assert.equal(result.attributes['data-sand-element'], 'button');
  assert.equal(result.attributes['data-color'], 'red');
  assert.equal(safeClass('sand-btn px-4 absolute'), 'sand-btn px-4');
});

test('ids are dropped so duplicates cannot collide', () => {
  const first = clean(fixture('div', { id: 'sand-modal-title' }));
  const second = clean(fixture('div', { id: 'sand-modal-title' }));
  assert.equal(first.attributes.id, undefined);
  assert.equal(second.attributes.id, undefined);
});

test('colors cannot contain CSS url() or expression payloads', () => {
  const payloads = [
    'url(https://evil.example/x.png)', 'red; background:url(x)',
    'expression(alert(1))', 'var(--x);url(y)', '"><script>x</script>'
  ];
  for (const payload of payloads) {
    assert.equal(safeColor(payload), '', payload);
    assert.equal(clean(fixture('span', { color: payload })).attributes.color, '#efbcd5', payload);
    assert.equal(clean(fixture('span', { 'data-color': payload })).attributes['data-color'], '#efbcd5', payload);
  }
  assert.equal(safeColor('#ABC'), '#abc');
  assert.equal(safeColor('rgb(1, 2, 3)'), 'rgb(1, 2, 3)');
  assert.equal(safeColor('var(--theme-primary)'), 'var(--theme-primary)');
});

test('rating split attributes accept positive numbers only', () => {
  const result = clean(fixture('element', {
    data: 'rating', value: '3.5', max: '5', splits: '4', label: 'Rating'
  }));
  assert.equal(result.attributes.data, 'rating');
  assert.equal(result.attributes.value, '3.5');
  assert.equal(result.attributes.max, '5');
  assert.equal(result.attributes.splits, '4');
  assert.equal(result.attributes.label, 'Rating');

  const invalid = clean(fixture('element', {
    data: 'rating', max: '<script>', splits: 'alert(1)', step: '0'
  }));
  assert.equal(invalid.attributes.max, undefined);
  assert.equal(invalid.attributes.splits, undefined);
  assert.equal(invalid.attributes.step, undefined);
});

test('script-like and unknown tags are rejected, custom element tags are normalized', () => {
  for (const tag of ['script', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'form', 'svg', 'math']) {
    assert.equal(clean(fixture(tag, {}, [fixtureText('x')])), null, tag);
  }
  const custom = clean(fixture('sand-alert', { data: 'alert', tone: 'success' }));
  assert.equal(custom.tag, 'element');
  assert.equal(custom.attributes.data, 'alert');
  assert.equal(custom.attributes.tone, 'success');
  const generic = clean(fixture('sand-widget'));
  assert.equal(generic.tag, 'element');
  assert.equal(generic.attributes.data, 'widget');
  assert.equal(clean(fixture('random-tag')), null, 'unknown non-sand tags are rejected');
});

test('node and depth budgets bound hostile documents', () => {
  const many = fixture('div', {}, Array.from({ length: 6000 }, () => fixtureText('x')));
  const result = clean(many);
  assert.ok(result);
  assert.ok(result.children.length < 6000, 'children are capped by the node budget');
  assert.ok(result.children.length <= 5001);

  let nested = fixtureText('deep');
  for (let index = 0; index < 50; index += 1) nested = fixture('div', {}, [nested]);
  const depth = node => {
    let current = node;
    let levels = 0;
    while (current && current.children && current.children.length) {
      current = current.children[0];
      levels += 1;
    }
    return levels;
  };
  assert.ok(depth(clean(nested)) <= 41, 'deep trees are truncated at the depth limit');
});

test('text is escaped for attribute and text sinks', () => {
  assert.equal(escapeText('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(escapeText('"\'&'), '&quot;&#39;&amp;');
  const result = clean(fixture('input', {
    placeholder: '<script>x</script>', value: '"><img src=x>', label: '&test'
  }));
  assert.equal(result.attributes.placeholder, '&lt;script&gt;x&lt;/script&gt;');
  assert.equal(result.attributes.value, '&quot;&gt;&lt;img src=x&gt;');
  assert.equal(result.attributes.label, '&amp;test');
});

test('fragment sanitizing drops rejected roots but keeps clean siblings', () => {
  const fragment = sanitizeFragment([
    fixture('script', {}, [fixtureText('bad')]),
    fixture('p', {}, [fixtureText('good')]),
    fixtureText('also good')
  ], api);
  assert.equal(fragment.length, 2);
  assert.equal(fragment[0].tag, 'p');
  assert.equal(fragment[1].text, 'also good');
});
