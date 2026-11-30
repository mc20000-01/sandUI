/* Full real-browser interaction sweep.
   Opens every SPA and raw HTML route, exercises every visible control once,
   records before/after ASCII frames, and checks that arrow controls keep an
   arrow glyph after activation. No external packages. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

import { ROOT, launchBrowser, startIsolatedServer, sleep } from './browser.mjs';

const INSTALL = `(() => {
  var GLYPHS = {
    'arrow-left': '<-', 'arrow-right': '->', 'arrow-up': '^', 'arrow-down': 'v',
    'chevron-left': '<', 'chevron-right': '>', 'chevron-up': '^', 'chevron-down': 'v',
    'caret-left': '<', 'caret-right': '>', 'caret-up': '^', 'caret-down': 'v',
    'move-left': '<-', 'move-right': '->', 'move-up': '^', 'move-down': 'v',
    'corner-up-left': '<-', 'corner-up-right': '->',
    'minus': '-', 'plus': '+', 'x': 'x', 'check': '[ok]', 'copy': '[cp]',
    'download': '[dl]', 'upload': '[ul]', 'refresh-cw': '[re]', 'rotate-ccw': '[re]',
    'pencil': '[ed]', 'trash-2': '[x]', 'search': '[?]', 'settings': '[*]',
    'play': '>', 'pause': '||', 'star': '*', 'heart': '<3'
  };
  var ARROW_RE = /(^|[-_])(arrow|chevron|caret)([-_]|$)|^(move|corner)[-_](left|right|up|down)$/i;
  var controls = [];
  var inputs = [];
  var counter = 0;

  function short(value, size) {
    return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim().slice(0, size || 60);
  }

  function visible(el) {
    if (!el || el.closest('[hidden]')) return false;
    var rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function safe(el) {
    return !el.querySelector('input[type="file"]');
  }

  function iconNames(el) {
    return Array.prototype.slice.call(el.querySelectorAll('[data-lucide],svg,[class*="lucide-"]'))
      .map(function (node) {
        var attr = node.getAttribute && node.getAttribute('data-lucide');
        if (attr) return attr;
        var cls = Array.prototype.slice.call(node.classList || []).find(function (name) {
          return name.indexOf('lucide-') === 0;
        });
        return cls ? cls.slice(7) : '';
      })
      .filter(Boolean);
  }

  function glyph(name) {
    return GLYPHS[name] || '[' + name + ']';
  }

  function labelOf(el) {
    var icons = iconNames(el);
    return short(el.getAttribute('aria-label') || el.getAttribute('title') ||
      el.innerText || el.getAttribute('data-kanban-move') ||
      (icons.length ? icons.join('+') : el.tagName), 70);
  }

  function contextOf(el) {
    var holder = el.closest('article,[data-kanban-card],li,[role="listitem"]');
    if (!holder) holder = el.parentElement && el.parentElement.parentElement;
    if (!holder || holder === el) return '';
    return short(holder.innerText || holder.textContent, 60);
  }

  function pathOf(el) {
    var parts = [];
    var node = el;
    while (node && node !== document.body && parts.length < 7) {
      var parent = node.parentElement;
      if (!parent) break;
      parts.unshift(node.tagName.toLowerCase() + ':' + (Array.prototype.indexOf.call(parent.children, node) + 1));
      node = parent;
    }
    return parts.join('>');
  }

  function idFor(el, prefix) {
    var id = el.getAttribute('data-sand-check-id');
    if (!id) {
      counter += 1;
      id = prefix + counter;
      el.setAttribute('data-sand-check-id', id);
    }
    return id;
  }

  function copy(record) {
    return {
      id: record.id, key: record.key, kind: record.kind, label: record.label,
      icons: record.icons.slice(), context: record.context, path: record.path,
      disabled: record.disabled, visible: record.visible
    };
  }

  function collect() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(
      'button:not([role="switch"]):not([role="checkbox"]), [role="button"]'
    ));
    controls = nodes.map(function (el) {
      var icons = iconNames(el);
      var label = labelOf(el);
      var context = contextOf(el);
      var domPath = pathOf(el);
      return {
        id: idFor(el, 'sc'), key: ['button', el.tagName, label, icons.join(','), context].join('|'),
        kind: 'button', label: label, icons: icons, context: context, path: domPath,
        disabled: !!el.disabled, visible: visible(el) && safe(el)
      };
    });
    return controls.map(copy);
  }

  function collectInputs() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(
      'main input, main textarea, main select, [role="switch"], [role="checkbox"]'
    ));
    inputs = nodes.filter(function (el) {
      var type = (el.getAttribute('type') || '').toLowerCase();
      return type !== 'hidden' && type !== 'file';
    }).map(function (el) {
      var label = labelOf(el);
      var context = contextOf(el);
      var domPath = pathOf(el);
      var type = (el.getAttribute('type') || el.tagName.toLowerCase()).toLowerCase();
      return {
        id: idFor(el, 'si'), key: ['input', el.tagName, type, label, context].join('|'),
        kind: 'input', label: label, icons: [], context: context, path: domPath,
        disabled: !!el.disabled, visible: visible(el) && safe(el)
      };
    });
    return inputs.map(copy);
  }

  function findRecord(ref) {
    var list = ref.kind === 'input' ? inputs : controls;
    if (!list.length) {
      if (ref.kind === 'input') collectInputs(); else collect();
      list = ref.kind === 'input' ? inputs : controls;
    }
    var found = list.find(function (item) { return item.id === ref.id || item.key === ref.key; });
    if (!found) {
      found = list.find(function (item) {
        return item.label === ref.label && item.icons.join(',') === (ref.icons || []).join(',') && item.context === ref.context;
      });
    }
    if (!found) {
      if (ref.kind === 'input') collectInputs(); else collect();
      list = ref.kind === 'input' ? inputs : controls;
      found = list.find(function (item) { return item.id === ref.id || item.key === ref.key; });
    }
    return found || null;
  }

  function nodeFor(ref) {
    var record = findRecord(ref);
    if (!record) return null;
    return document.querySelector('[data-sand-check-id="' + record.id + '"]');
  }

  function snapshot() {
    return { controls: collect(), inputs: collectInputs() };
  }

  function iconsFor(ref) {
    var record = findRecord(ref);
    return record ? record.icons : null;
  }

  function click(ref) {
    var node = nodeFor(ref);
    if (!node || node.disabled || !visible(node)) return null;
    node.click();
    return { id: ref.id, key: ref.key, kind: ref.kind, label: ref.label, icons: (ref.icons || []).slice() };
  }

  function exercise(ref) {
    var node = nodeFor(ref);
    if (!node || node.disabled || !visible(node)) return null;
    var tag = node.tagName;
    var type = (node.getAttribute('type') || '').toLowerCase();
    var role = node.getAttribute('role');
    var fire = function (name) {
      node.dispatchEvent(new Event(name, { bubbles: true, cancelable: true }));
    };
    if (tag === 'SELECT') {
      if (node.options.length > 1) node.selectedIndex = (node.selectedIndex + 1) % node.options.length;
      fire('change');
    } else if (type === 'checkbox' || type === 'radio' || role === 'switch' || role === 'checkbox') {
      node.click();
    } else if (type === 'range') {
      var min = Number(node.min || 0);
      var max = Number(node.max || 100);
      node.value = String(min + ((max - min) / 2));
      fire('input');
      fire('change');
    } else if (type === 'color') {
      node.value = '#bcefd5';
      fire('input');
      fire('change');
    } else {
      node.value = 'check';
      fire('input');
      fire('change');
    }
    return { id: ref.id, key: ref.key, kind: ref.kind, label: ref.label, icons: [] };
  }

  function frame() {
    var lines = [];
    var heading = document.querySelector('h1');
    lines.push('PATH ' + location.pathname);
    lines.push('TITLE ' + short(heading ? heading.innerText : document.title, 80));
    collect().forEach(function (item) {
      var marks = item.icons.map(glyph).join('');
      lines.push((item.disabled ? 'x ' : '> ') + '[' + item.kind + ':' + short(item.label, 32) + '] ' +
        marks + (item.context ? ' @ ' + short(item.context, 48) : ''));
    });
    collectInputs().forEach(function (item) {
      lines.push('~ [' + item.kind + ':' + short(item.label, 32) + '] ' + (item.context ? '@ ' + short(item.context, 48) : ''));
    });
    var textNode = document.querySelector('main') || document.body;
    lines.push('TEXT ' + short(textNode ? textNode.innerText : '', 1200));
    return lines;
  }

  function dismiss() {
    var dialog = document.querySelector('[role="dialog"][aria-modal="true"], .sand-dialog, .sand-drawer.open');
    if (!dialog || !visible(dialog)) return false;
    var close = dialog.querySelector('[aria-label="Close dialog"], [aria-label="Close navigation menu"], [data-dialog-close]');
    if (close && visible(close)) {
      close.click();
      return true;
    }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return true;
  }

  window.__sandCheck = {
    snapshot: snapshot,
    iconsFor: iconsFor,
    click: click,
    exercise: exercise,
    frame: frame,
    dismiss: dismiss,
    glyph: glyph,
    isArrow: function (name) { return ARROW_RE.test(name); }
  };
  return true;
})()`;

function pageKeys() {
  const source = fs.readFileSync(path.join(ROOT, 'assets', 'app.js'), 'utf8');
  const marker = 'const PAGES = {';
  const start = source.indexOf(marker);
  if (start < 0) return [];
  const section = source.slice(start + marker.length).split('\n};')[0];
  const pattern = /^\s{2}(?:'([^']+)'|([a-z0-9-]+))\s*:\s*\{/gm;
  const keys = [];
  let match;
  while ((match = pattern.exec(section))) keys.push(match[1] || match[2]);
  return keys;
}

function ideaPageIds() {
  const source = fs.readFileSync(path.join(ROOT, 'assets', 'app-pages', 'idea-pages.js'), 'utf8');
  const pattern = /^\s*'(\d{10,16}(?:-[a-z0-9]{4,12})?)'\s*:/gm;
  const ids = [];
  let match;
  while ((match = pattern.exec(source))) ids.push(match[1]);
  return ids;
}

export function spaRoutes() {
  const routes = ['/'];
  pageKeys().forEach(key => {
    if (key !== 'idea-page') routes.push('/demo/' + key);
  });
  routes.push('/ideas');
  ideaPageIds().forEach(id => routes.push('/ideas/id' + id));
  routes.push('/ideas/id9999999999999-test');
  return Array.from(new Set(routes));
}

export function htmlRoutes() {
  return fs.readdirSync(ROOT)
    .filter(name => name.endsWith('.html') && name !== 'app.html')
    .sort()
    .map(name => '/' + name);
}

export function allRoutes() {
  return Array.from(new Set([...spaRoutes(), ...htmlRoutes()]));
}

function box(lines, width = 100) {
  const edge = '+' + '-'.repeat(width - 2) + '+';
  const inner = width - 4;
  const wrapped = [];
  String(lines && lines.length ? lines.join('\n') : '').split('\n').forEach(line => {
    const text = line.replace(/\s+/g, ' ').trim();
    if (!text) { wrapped.push(''); return; }
    for (let i = 0; i < text.length; i += inner) wrapped.push(text.slice(i, i + inner));
  });
  return [edge, ...wrapped.map(line => '| ' + line.padEnd(inner) + ' |'), edge].join('\n');
}

function isArrow(name) {
  return /(^|[-_])(arrow|chevron|caret)([-_]|$)|^(move|corner)[-_](left|right|up|down)$/i.test(name);
}

function refFromControl(control, kind) {
  return {
    id: control.id, key: control.key, kind: kind || control.kind, label: control.label,
    icons: (control.icons || []).slice(), context: control.context
  };
}

async function openRoute(cdp, base, route) {
  cdp.clearErrors();
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 900, deviceScaleFactor: 1, mobile: false
  });
  await cdp.send('Page.bringToFront');
  await cdp.send('Page.navigate', { url: base + route });
  await cdp.waitForExpression(
    "document.readyState === 'complete' && document.body && document.body.innerText.length > 40 && (document.querySelector('main') || document.querySelector('[data-kanban-board]'))",
    'render of ' + route
  );
  await sleep(150);
  await cdp.evaluate(INSTALL);
}

export async function runBrowserCheck({
  cdp,
  server,
  routes,
  framesPath = path.join('/tmp/opencode', 'sandui-browser-frames.txt'),
  sleepMs = 120,
  maxInteractionsPerRoute = 300,
  onRoute
} = {}) {
  if (!cdp) throw new Error('runBrowserCheck requires a CDP client');
  const base = server ? server.base : '';
  const checkedRoutes = routes || allRoutes();
  const report = [];
  const failures = [];
  let interactions = 0;
  let routesRendered = 0;

  fs.mkdirSync(path.dirname(framesPath), { recursive: true });
  report.push('sandUI browser interaction sweep');
  report.push('generated: ' + new Date().toISOString());
  report.push('routes: ' + checkedRoutes.length);

  for (const route of checkedRoutes) {
    let snapshot;
    try {
      await openRoute(cdp, base, route);
      if (cdp.exceptions.length) {
        failures.push({ route, message: 'render exceptions: ' + cdp.exceptions.join(' | ') });
        cdp.exceptions.length = 0;
      }
      snapshot = await cdp.evaluate('window.__sandCheck.snapshot()');
      routesRendered += 1;
    } catch (err) {
      failures.push({ route, message: 'render failed: ' + err.message });
      continue;
    }

    const queue = [];
    const seen = new Set();
    const enqueue = (control, kind) => {
      if (!control || !control.visible || control.disabled) return;
      const token = kind + ':' + control.key;
      if (seen.has(token)) return;
      seen.add(token);
      queue.push(refFromControl(control, kind));
    };
    snapshot.controls.forEach(control => enqueue(control, 'button'));
    snapshot.inputs.forEach(control => enqueue(control, 'input'));

    let routeInteractions = 0;
    while (queue.length && routeInteractions < maxInteractionsPerRoute) {
      const ref = queue.shift();
      const urlBefore = await cdp.evaluate('location.href');
      const beforeFrame = await cdp.evaluate('window.__sandCheck.frame()');
      const beforeIcons = await cdp.evaluate(
        'window.__sandCheck.iconsFor(' + JSON.stringify(ref) + ')'
      ) || [];

      let clicked;
      try {
        clicked = await cdp.evaluate(
          'window.__sandCheck.' + (ref.kind === 'input' ? 'exercise' : 'click') + '(' + JSON.stringify(ref) + ')'
        );
      } catch (err) {
        failures.push({ route, ref, message: 'interaction threw: ' + err.message });
        continue;
      }
      if (!clicked) continue;

      await sleep(sleepMs);
      const afterFrame = await cdp.evaluate('window.__sandCheck.frame()');
      const urlAfter = await cdp.evaluate('location.href');
      const afterIcons = await cdp.evaluate(
        'window.__sandCheck.iconsFor(' + JSON.stringify(ref) + ')'
      );
      const exceptions = cdp.exceptions.slice();
      cdp.clearErrors();
      interactions += 1;
      routeInteractions += 1;

      const entryFailures = [];
      if (exceptions.length) {
        entryFailures.push('uncaught exception: ' + exceptions.join(' | '));
      }
      if (beforeIcons.some(isArrow)) {
        if (afterIcons === null) {
          entryFailures.push('arrow control disappeared after click');
        } else if (!afterIcons.some(isArrow)) {
          entryFailures.push('arrow glyph lost: ' + beforeIcons.join(',') + ' -> ' + afterIcons.join(','));
        }
      }
      entryFailures.forEach(message => failures.push({ route, ref, message }));

      report.push('');
      report.push('=== ' + route + ' :: ' + ref.kind + ' ' + JSON.stringify(ref.label) + ' ===');
      report.push('ref ' + JSON.stringify(ref));
      report.push('BEFORE');
      report.push(box(beforeFrame));
      report.push('AFTER');
      report.push(box(afterFrame));
      report.push('ICONS ' + beforeIcons.join(',') + ' -> ' + (afterIcons === null ? '<removed>' : afterIcons.join(',')));
      if (urlAfter !== urlBefore) report.push('NAVIGATED ' + urlBefore + ' -> ' + urlAfter);
      if (exceptions.length) report.push('EXCEPTION ' + exceptions.join(' | '));
      entryFailures.forEach(message => report.push('FAIL ' + message));

      if (urlAfter !== urlBefore) break;

      const current = await cdp.evaluate('window.__sandCheck.snapshot()');
      current.controls.forEach(control => enqueue(control, 'button'));
      current.inputs.forEach(control => enqueue(control, 'input'));
      await cdp.evaluate('window.__sandCheck.dismiss()');
    }

    if (onRoute) onRoute({ route, interactions: routeInteractions, queue: queue.length });
  }

  fs.writeFileSync(framesPath, report.join('\n') + '\n', 'utf8');
  return {
    routes: checkedRoutes.length,
    routesRendered,
    interactions,
    failures,
    framesPath
  };
}

export async function runStandaloneBrowserCheck(options = {}) {
  const server = await startIsolatedServer();
  const browser = await launchBrowser();
  try {
    return await runBrowserCheck({
      ...options,
      cdp: browser.cdp,
      server
    });
  } finally {
    await browser.close();
    await server.close();
  }
}
