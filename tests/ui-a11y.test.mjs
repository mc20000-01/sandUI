/* Real-browser UI and accessibility checks: structure, dialogs, focus and toast
   sinks. Run with: node --test tests/ui-a11y.test.mjs */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import fs from 'node:fs';
import path from 'node:path';

import { launchBrowser, sleep, startIsolatedServer } from './browser.mjs';
import { runBrowserCheck } from './browser-check.mjs';

const ROUTES = [
  '/', '/demo/toolkit', '/demo/studio', '/demo/web-elements', '/demo/elements',
  '/demo/everything', '/demo/components', '/demo/ideas', '/demo/admin',
  '/demo/idea-toolbars', '/demo/overview', '/demo/example-data',
  '/ideas', '/ideas/id1795998040912-ihvkdr', '/ideas/id1795994180991-7r54os',
  '/ideas/id1795996134547-9kqgaj', '/ideas/id1796051910626-4826bf6c',
  '/ideas/id1796052005550-c50cb44c', '/ideas/id9999999999999-test'
];

let browser;
let server;
let cdp;

async function open(route, width = 1280) {
  cdp.clearErrors();
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width, height: 900, deviceScaleFactor: 1, mobile: width < 768
  });
  await cdp.send('Page.bringToFront');
  await cdp.send('Page.navigate', { url: server.base + route });
  await cdp.waitForExpression(
    "document.readyState === 'complete' && document.querySelector('main') && document.querySelector('main').textContent.length > 30",
    'render of ' + route
  );
  await sleep(200);
}

async function press(key, code, keyCode) {
  for (const type of ['keyDown', 'keyUp']) {
    await cdp.send('Input.dispatchKeyEvent', {
      type, key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode
    });
  }
  await sleep(120);
}

async function clickRatio(selector, ratio) {
  await cdp.evaluate(`(() => {
    const node = document.querySelector(${JSON.stringify(selector)});
    if (!node) throw new Error('Missing ' + ${JSON.stringify(selector)});
    const rect = node.getBoundingClientRect();
    const x = rect.left + (rect.width * ${ratio});
    const y = rect.top + (rect.height / 2);
    const down = {
      bubbles: true, cancelable: true, clientX: x, clientY: y,
      pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1
    };
    node.dispatchEvent(new PointerEvent('pointerdown', down));
    node.dispatchEvent(new PointerEvent('pointerup', { ...down, buttons: 0 }));
  })()`);
  await sleep(150);
}

async function ratingState(selector) {
  return cdp.evaluate(`(() => {
    const slider = document.querySelector(${JSON.stringify(selector)});
    return {
      value: slider.getAttribute('aria-valuenow'),
      text: slider.getAttribute('aria-valuetext'),
      clips: Array.from(slider.querySelectorAll('[style*="clip-path"]'), node => node.style.clipPath)
    };
  })()`);
}

before(async () => {
  server = await startIsolatedServer();
  browser = await launchBrowser();
  cdp = browser.cdp;
});

after(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
});

test('every sampled route renders one main landmark without duplicate ids or unnamed controls', async () => {
  for (const route of ROUTES) {
    await open(route);
    const audit = await cdp.evaluate(`(() => {
      const ids = Array.from(document.querySelectorAll('[id]'), node => node.id);
      const duplicates = Array.from(new Set(ids.filter((id, index) => ids.indexOf(id) !== index)));
      const unnamedButtons = Array.from(document.querySelectorAll('button')).filter(button =>
        !(button.textContent || '').trim() && !button.getAttribute('aria-label') && !button.getAttribute('title')
      ).map(button => button.outerHTML.slice(0, 100));
      const unlabeledInputs = Array.from(document.querySelectorAll('input:not([type="hidden"])')).filter(input =>
        !input.getAttribute('aria-label') && !input.getAttribute('aria-labelledby') &&
        !(input.labels && input.labels.length) && !input.id
      ).map(input => input.outerHTML.slice(0, 100));
      const toast = document.getElementById('toastContainer');
      return {
        mains: document.querySelectorAll('main').length,
        duplicates,
        unnamedButtons,
        unlabeledInputs,
        toastRole: toast && toast.getAttribute('role'),
        toastLive: toast && toast.getAttribute('aria-live'),
        title: document.title
      };
    })()`);
    assert.equal(audit.mains, 1, route + ' main landmark');
    assert.deepEqual(audit.duplicates, [], route + ' duplicate ids');
    assert.deepEqual(audit.unnamedButtons, [], route + ' unnamed buttons');
    assert.deepEqual(audit.unlabeledInputs, [], route + ' unlabeled inputs');
    assert.equal(audit.toastRole, 'status', route + ' toast role');
    assert.equal(audit.toastLive, 'polite', route + ' toast live region');
    assert.ok(audit.title, route + ' has a title');
    assert.deepEqual(cdp.exceptions, [], route + ' uncaught page exceptions');
  }
});

test('every rendered Lucide icon resolves against the installed icon set', async () => {
  for (const route of ROUTES) {
    await open(route);
    await sleep(350);
    const unresolved = await cdp.evaluate(`Array.from(document.querySelectorAll('i[data-lucide]')).map(node => node.getAttribute('data-lucide'))`);
    assert.deepEqual(unresolved, [], route + ' has unresolved Lucide icon names');
  }
});

test('mobile drawer traps focus, closes on Escape and restores focus', async () => {
  await open('/', 320);
  const opened = await cdp.evaluate(`(() => {
    const button = document.querySelector('[aria-label="Open navigation menu"]');
    button.focus();
    button.click();
    return { expanded: button.getAttribute('aria-expanded') };
  })()`);
  assert.equal(opened.expanded, 'false', 'aria-expanded updates after Preact render');
  await cdp.waitForExpression("!!document.querySelector('#sand-mobile-navigation')", 'drawer to open');
  await sleep(150);

  const state = await cdp.evaluate(`(() => {
    const button = document.querySelector('[aria-label="Open navigation menu"]');
    const drawer = document.querySelector('.sand-mobile-drawer');
    return {
      expanded: button.getAttribute('aria-expanded'),
      controls: button.getAttribute('aria-controls'),
      focusInside: drawer.contains(document.activeElement),
      overflow: document.body.style.overflow,
      inertBackground: document.querySelector('header') && document.querySelector('header').inert
    };
  })()`);
  assert.equal(state.expanded, 'true');
  assert.equal(state.controls, 'sand-mobile-navigation');
  assert.equal(state.focusInside, true, 'focus moves into the drawer');
  assert.equal(state.overflow, 'hidden', 'body scroll is locked');
  assert.equal(state.inertBackground, true, 'background is inert');

  await press('Escape', 'Escape', 27);
  await cdp.waitForExpression("!document.querySelector('#sand-mobile-navigation')", 'drawer to close');
  const closed = await cdp.evaluate(`(() => {
    const button = document.querySelector('[aria-label="Open navigation menu"]');
    return {
      expanded: button.getAttribute('aria-expanded'),
      restored: document.activeElement === button,
      overflow: document.body.style.overflow,
      inertBackground: document.querySelector('header').inert
    };
  })()`);
  assert.equal(closed.expanded, 'false');
  assert.equal(closed.restored, true, 'focus returns to the menu button');
  assert.equal(closed.overflow, '');
  assert.equal(closed.inertBackground, false);
});

test('command palette focuses its input, navigates results and restores focus', async () => {
  await open('/', 1280);
  await cdp.evaluate("(() => { const button = document.querySelector('[aria-label=\"Open command palette\"]'); button.focus(); button.click(); })()");
  await cdp.waitForExpression("!!document.querySelector('.sand-command-input')", 'command palette');
  await sleep(150);
  const initial = await cdp.evaluate(`(() => ({
    focused: document.activeElement.classList.contains('sand-command-input'),
    expanded: document.querySelector('[aria-label="Open command palette"]').getAttribute('aria-expanded'),
    options: document.querySelectorAll('[role="option"]').length,
    active: document.querySelector('.sand-command-input').getAttribute('aria-activedescendant')
  }))()`);
  assert.equal(initial.focused, true);
  assert.equal(initial.expanded, 'true');
  assert.ok(initial.options > 1);
  assert.ok(initial.active);

  await press('ArrowDown', 'ArrowDown', 40);
  const moved = await cdp.evaluate("document.querySelector('.sand-command-input').getAttribute('aria-activedescendant')");
  assert.notEqual(moved, initial.active, 'ArrowDown moves the active option');

  await press('Escape', 'Escape', 27);
  await cdp.waitForExpression("!document.querySelector('.sand-command-input')", 'command palette to close');
  const restored = await cdp.evaluate(`(() => ({
    focused: document.activeElement.getAttribute('aria-label') === 'Open command palette',
    expanded: document.querySelector('[aria-label="Open command palette"]').getAttribute('aria-expanded')
  }))()`);
  assert.equal(restored.focused, true);
  assert.equal(restored.expanded, 'false');
});

test('ad-hoc dialog traps focus and closes with Escape', async () => {
  await open('/demo/elements');
  const clicked = await cdp.evaluate(`(() => {
    const button = Array.from(document.querySelectorAll('button')).find(item => (item.textContent || '').trim() === 'Open dialog');
    if (!button) return false;
    button.click();
    return true;
  })()`);
  assert.equal(clicked, true, 'element page has an Open dialog button');
  await cdp.waitForExpression("!!document.querySelector('[role=\"dialog\"][aria-modal=\"true\"]')", 'element dialog');
  await sleep(150);
  const state = await cdp.evaluate(`(() => {
    const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
    return {
      focusInside: dialog.contains(document.activeElement),
      overflow: document.body.style.overflow,
      label: document.getElementById(dialog.getAttribute('aria-labelledby')) && document.getElementById(dialog.getAttribute('aria-labelledby')).textContent
    };
  })()`);
  assert.equal(state.focusInside, true);
  assert.equal(state.overflow, 'hidden');
  assert.ok(state.label, 'dialog has an accessible name');

  await press('Escape', 'Escape', 27);
  await cdp.waitForExpression("!document.querySelector('[role=\"dialog\"][aria-modal=\"true\"]')", 'dialog to close');
  assert.equal(await cdp.evaluate('document.body.style.overflow'), '');
});

test('toasts render hostile text as text, never as markup', async () => {
  await open('/');
  const result = await cdp.evaluate(`(() => {
    window.showToast('<img src=x onerror="window.__pwned=1">', 'mint');
    const box = document.getElementById('toastContainer');
    return {
      text: box.textContent,
      html: box.innerHTML,
      images: box.querySelectorAll('img').length,
      pwned: Boolean(window.__pwned)
    };
  })()`);
  assert.ok(result.text.includes('<img src=x onerror="window.__pwned=1">'));
  assert.equal(result.images, 0);
  assert.equal(result.pwned, false);
  assert.ok(!result.html.includes('<img'), 'the payload stays escaped');
});

test('fractional rating fill matches the chosen value and split count', async () => {
  const selector = '[role="slider"][aria-label="Rating"]';
  await open('/demo/everything');
  await cdp.waitForExpression(`!!document.querySelector(${JSON.stringify(selector)})`, 'gallery rating');
  const initial = await ratingState(selector);
  assert.equal(initial.value, '4');
  assert.equal(initial.text, '4 out of 5 stars');
  assert.deepEqual(initial.clips, [
    'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)',
    'inset(0px 0% 0px 0px)', 'inset(0px 100% 0px 0px)'
  ]);

  await cdp.evaluate(`(() => {
    const select = document.querySelector('select[id^="sand-rating-splits"]');
    select.value = '4';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await clickRatio(selector, 0.55);
  const partial = await ratingState(selector);
  assert.equal(partial.value, '2.75');
  assert.equal(partial.text, '2.75 out of 5 stars');
  assert.deepEqual(partial.clips, [
    'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)', 'inset(0px 25% 0px 0px)',
    'inset(0px 100% 0px 0px)', 'inset(0px 100% 0px 0px)'
  ]);

  await press('ArrowRight', 'ArrowRight', 39);
  assert.equal((await ratingState(selector)).value, '3');
  await press('Home', 'Home', 36);
  assert.equal((await ratingState(selector)).value, '0');
  await press('End', 'End', 35);
  assert.equal((await ratingState(selector)).value, '5');
});

test('plain HTML rating uses the same partial fill and split steps', async () => {
  await open('/demo/web-elements');
  const opened = await cdp.evaluate(`(() => {
    const button = Array.from(document.querySelectorAll('button')).find(item => (item.textContent || '').trim() === 'Catalog');
    if (!button) return false;
    button.click();
    return true;
  })()`);
  assert.equal(opened, true, 'element catalog tab is available');
  const selector = '.sand-web-element--rating [role="slider"]';
  await cdp.waitForExpression(`!!document.querySelector(${JSON.stringify(selector)})`, 'runtime rating');
  const initial = await ratingState(selector);
  assert.equal(initial.value, '3.5');
  assert.equal(initial.text, '3.5 out of 5 stars');
  assert.deepEqual(initial.clips, [
    'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)',
    'inset(0px 50% 0px 0px)', 'inset(0px 100% 0px 0px)'
  ]);

  await clickRatio(selector, 0.625);
  const next = await ratingState(selector);
  assert.equal(next.value, '3');
  assert.equal(next.text, '3 out of 5 stars');
  assert.deepEqual(next.clips, [
    'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)', 'inset(0px 0% 0px 0px)',
    'inset(0px 100% 0px 0px)', 'inset(0px 100% 0px 0px)'
  ]);
});

test('idea pages live at /ideas/id<idea-id> and use isolated or generic pages', async () => {
  await open('/ideas/id1795998040912-ihvkdr');
  const registered = await cdp.evaluate("document.querySelector('main').textContent");
  assert.ok(registered.includes('Toolbar Groups'), 'registered idea id renders its own page');
  assert.ok(registered.includes('Demo scope'), 'idea implementation stays inside the page');
  assert.ok(registered.includes('Public idea page'), 'registered idea page is marked public');
  assert.ok(registered.includes('Share link'), 'registered idea page is shareable');
  assert.deepEqual(cdp.exceptions, [], 'registered idea page has no exceptions');

  await open('/ideas/id9999999999999-test');
  await cdp.waitForExpression(
    "document.querySelector('main').textContent.includes('Idea page not found')",
    'generic idea page fallback'
  );
  const generic = await cdp.evaluate("document.querySelector('main').textContent");
  assert.ok(generic.includes('/ideas/id9999999999999-test'), 'generic page shows the requested permalink');
  assert.deepEqual(cdp.exceptions, [], 'generic idea page has no exceptions');
});

test('public idea pages reveal an idea to anyone with the exact link', async () => {
  const dataFile = path.join(server.dataDir, 'ideas.json');
  fs.writeFileSync(dataFile, JSON.stringify({
    '198.51.100.77': [
      {
        id: '1796000000001-share',
        text: 'Public idea text from another IP',
        chars: 33,
        createdAt: new Date().toISOString(),
        status: 'demo'
      }
    ]
  }, null, 2), 'utf8');

  try {
    await open('/ideas/id1796000000001-share');
    await cdp.waitForExpression(
      "document.querySelector('main').textContent.includes('Public idea text from another IP')",
      'public idea lookup across IPs'
    );
    const text = await cdp.evaluate("document.querySelector('main').textContent");
    assert.ok(text.includes('Public idea page'), 'public page is marked shareable');
    assert.ok(text.includes('Share link'), 'public page offers a share control');
    assert.deepEqual(cdp.exceptions, [], 'public idea page has no exceptions');
  } finally {
    fs.writeFileSync(dataFile, '{}', 'utf8');
  }
});

test('idea submitters see demo links only for ideas that have pages', async () => {
  const dataFile = path.join(server.dataDir, 'ideas.json');
  const now = new Date().toISOString();
  fs.writeFileSync(dataFile, JSON.stringify({
    '127.0.0.1': [
      { id: '1795998040912-ihvkdr', text: 'Toolbar demo', chars: 12, createdAt: now, status: 'demo' },
      { id: '1796051910626-4826bf6c', text: 'Unified tabs', chars: 12, createdAt: now, status: 'submitted' },
      { id: '1796000000000-nope', text: 'No demo yet', chars: 12, createdAt: now, status: 'submitted' }
    ]
  }, null, 2), 'utf8');

  try {
    await open('/demo/ideas');
    const links = await cdp.evaluate(`Array.from(document.querySelectorAll('main a[href^="/ideas/id"]')).map(a => ({
      href: a.getAttribute('href'), text: (a.textContent || '').trim()
    }))`);
    assert.deepEqual(links.map(item => item.href).sort(), [
      '/ideas/id1795998040912-ihvkdr',
      '/ideas/id1796051910626-4826bf6c'
    ].sort());
    assert.ok(links.every(item => item.text.includes('Open demo')), 'links are labelled as demos');
    assert.deepEqual(cdp.exceptions, [], 'submitter idea list has no exceptions');

    await open('/ideas.html');
    const rawLinks = await cdp.evaluate(`Array.from(document.querySelectorAll('a[href^="/ideas/id"]')).map(a => a.getAttribute('href'))`);
    assert.ok(rawLinks.includes('/ideas/id1795998040912-ihvkdr'), 'raw idea list links to the demo page');
    assert.deepEqual(cdp.exceptions, [], 'raw idea list has no exceptions');
  } finally {
    fs.writeFileSync(dataFile, '{}', 'utf8');
  }
});

test('Studio custom element builder validates, saves and previews a linked element', async () => {
  await open('/demo/studio');
  await cdp.evaluate("localStorage.removeItem('sandui:studio:custom-elements')");
  await open('/demo/studio');

  const opened = await cdp.evaluate(`(() => {
    const button = Array.from(document.querySelectorAll('button')).find(item =>
      (item.textContent || '').trim().includes('New custom element')
    );
    if (!button) return false;
    button.click();
    return true;
  })()`);
  assert.equal(opened, true, 'custom element builder is reachable');
  await cdp.waitForExpression("!!document.querySelector('.sand-studio-builder')", 'custom element builder');

  await cdp.evaluate(`(() => {
    const builder = document.querySelector('.sand-studio-builder');
    const set = (placeholder, value) => {
      const field = Array.from(builder.querySelectorAll('input, textarea')).find(item =>
        (item.getAttribute('placeholder') || '').includes(placeholder)
      );
      if (!field) throw new Error('Missing field with placeholder ' + placeholder);
      const setter = Object.getOwnPropertyDescriptor(field.constructor.prototype, 'value').set;
      setter.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    set('sand-timeline', 'sand-browser-element');
    set('Timeline', 'Browser Element');
    set('What this element is for', 'Added from the browser check');
    set('label=Upcoming', 'label=Activity');
    set('<div class=', '<div class="sand-card space-y-2 theme-bg-primary"><strong>{{label}}</strong></div>');
    return true;
  })()`);
  await cdp.waitForExpression(
    "Array.from(document.querySelectorAll('.sand-studio-checks p'), node => node.textContent).some(text => text.includes('Ready to save'))",
    'custom element guideline approval'
  );

  const saved = await cdp.evaluate(`(() => {
    const button = Array.from(document.querySelectorAll('.sand-studio-builder button')).find(item =>
      (item.textContent || '').trim() === 'Add to Studio'
    );
    if (!button) return { clicked: false };
    const disabled = button.disabled;
    button.click();
    return { clicked: true, disabled };
  })()`);
  assert.equal(saved.clicked, true, 'save button is present');
  assert.equal(saved.disabled, false, 'save button is enabled after validation');
  await cdp.waitForExpression("!document.querySelector('.sand-studio-builder')", 'builder to close after save');
  await cdp.waitForExpression(
    "Array.from(document.querySelectorAll('.sand-studio-item.active'), node => node.textContent).some(text => text.includes('Browser Element'))",
    'saved custom element to become active'
  );

  const result = await cdp.evaluate(`(() => ({
    stored: JSON.parse(localStorage.getItem('sandui:studio:custom-elements') || '[]').map(item => item.id),
    preview: document.querySelector('.sand-preview-stage').textContent,
    code: document.querySelector('.sand-studio-code').textContent
  }))()`);
  assert.deepEqual(result.stored, ['sand-browser-element']);
  assert.ok(result.preview.includes('Activity'), 'custom element preview resolves props');
  assert.ok(result.code.includes('sand-studio-example'), 'custom element generates code');
  assert.deepEqual(cdp.exceptions, [], 'custom element flow has no page exceptions');
});

test('browser sweep clicks every control once and keeps arrow glyphs', async () => {
  const framesPath = path.join('/tmp/opencode', 'sandui-browser-frames-test.txt');
  const result = await runBrowserCheck({
    cdp, server, framesPath,
    maxInteractionsPerRoute: 300
  });
  assert.equal(result.routesRendered, result.routes, 'every route rendered');
  assert.ok(result.interactions > 80, 'sweep exercised a meaningful number of controls');
  assert.deepEqual(result.failures, [], 'no control lost an arrow glyph or threw');
});
