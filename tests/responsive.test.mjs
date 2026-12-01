/* Width-sweep checks in real Chromium. Verifies that the SPA shell switches
   navigation modes and never overflows horizontally at the supported sizes.
   Run with: node --test tests/responsive.test.mjs */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { launchBrowser, sleep, startIsolatedServer } from './browser.mjs';

const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const ROUTES = ['/', '/demo/components', '/demo/studio', '/demo/web-elements', '/demo/everything'];

let browser;
let server;
let cdp;

before(async () => {
  server = await startIsolatedServer();
  browser = await launchBrowser();
  cdp = browser.cdp;
});

after(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
});

async function open(route, width) {
  cdp.clearErrors();
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width, height: 900, deviceScaleFactor: 1, mobile: width < 768
  });
  await cdp.send('Page.bringToFront');
  await cdp.send('Page.navigate', { url: server.base + route });
  await cdp.waitForExpression(
    "document.readyState === 'complete' && document.querySelector('main') && document.querySelector('main').textContent.length > 30",
    'render of ' + route + ' at ' + width
  );
  await sleep(180);
}

test('all sampled pages fit every supported width without horizontal overflow', async () => {
  const failures = [];
  for (const width of WIDTHS) {
    for (const route of ROUTES) {
      await open(route, width);
      const result = await cdp.evaluate(`(() => {
        const display = selector => {
          const node = document.querySelector(selector);
          return node ? getComputedStyle(node).display : null;
        };
        const shown = selector => {
          const node = document.querySelector(selector);
          if (!node) return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && getComputedStyle(node).visibility !== 'hidden';
        };
        const main = document.querySelector('main').getBoundingClientRect();
        return {
          viewport: window.innerWidth,
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          mainWidth: main.width,
          menu: shown('[aria-label="Open navigation menu"]'),
          command: shown('[aria-label="Open command palette"]'),
          nav: shown('nav[aria-label="Primary navigation"]'),
          sidebar: shown('aside[class*="lg:flex"]')
        };
      })()`);
      const label = width + 'px ' + route;
      if (result.viewport !== width) failures.push(label + ': viewport ' + result.viewport);
      if (result.documentWidth > width + 1) failures.push(label + ': document width ' + result.documentWidth);
      if (result.bodyWidth > width + 1) failures.push(label + ': body width ' + result.bodyWidth);
      if (result.mainWidth <= 0) failures.push(label + ': main has no width');
      if (result.menu !== (width < 1024)) failures.push(label + ': menu display ' + result.menu);
      if (result.command !== (width >= 768)) failures.push(label + ': command display ' + result.command);
      if (result.nav !== (width >= 1024)) failures.push(label + ': primary nav display ' + result.nav);
      if (result.sidebar !== (width >= 1024)) failures.push(label + ': sidebar display ' + result.sidebar);
      if (cdp.exceptions.length) failures.push(label + ': ' + cdp.exceptions.join(' | '));
    }
  }
  assert.deepEqual(failures, [], 'responsive failures');
});

test('mobile widths keep the drawer trigger reachable on every sampled page', async () => {
  for (const width of [320, 360, 375, 390, 430]) {
    for (const route of ROUTES) {
      await open(route, width);
      const state = await cdp.evaluate(`(() => {
        const button = document.querySelector('[aria-label="Open navigation menu"]');
        const rect = button.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          left: rect.left,
          right: rect.right,
          viewport: window.innerWidth,
          expanded: button.getAttribute('aria-expanded')
        };
      })()`);
      assert.ok(state.width >= 32 && state.height >= 32, width + 'px ' + route + ': button too small');
      assert.ok(state.left >= 0 && state.right <= state.viewport + 1, width + 'px ' + route + ': button off-screen');
      assert.equal(state.expanded, 'false', width + 'px ' + route + ': button state');
    }
  }
});
