#!/usr/bin/env node
/* sandUI toolkit: doctor, routes, pages, snippets, palettes, ideas, bans and page scaffolding.
   Usage: node scripts/sandui-toolkit.js <command> [arguments] */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BASE = (process.env.SANDUI_URL || 'http://localhost:4548').replace(/\/+$/, '');
const ADMIN_USER = process.env.SANDUI_ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.SANDUI_ADMIN_PASSWORD || process.env.SANDUI_ADMIN_PASS || '';

const SNIPPET_KINDS = ['button', 'card', 'input', 'badge', 'switch', 'progress', 'toast', 'avatar', 'chip', 'link', 'alert'];

function escapeText(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function componentName(slug) {
  return slug.split('-').map(titleCase).join('') + 'Page';
}

async function request(route, options) {
  const opts = options || {};
  const response = await fetch(BASE + route, {
    method: opts.method || 'GET',
    headers: opts.headers || {},
    body: opts.body,
    redirect: opts.redirect || 'follow'
  });
  const text = await response.text();
  let data = text;
  try { data = JSON.parse(text); } catch (err) { /* plain text response */ }
  return { response, data, text };
}

function pageKeys() {
  const source = fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8');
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

function moduleFiles() {
  const dir = path.join(ROOT, 'assets/app-pages');
  return fs.readdirSync(dir).filter(name => name.endsWith('.js')).sort();
}

function htmlFiles() {
  return fs.readdirSync(ROOT).filter(name => name.endsWith('.html')).sort();
}

function loadPalettes() {
  const source = fs.readFileSync(path.join(ROOT, 'assets/core.js'), 'utf8');
  const marker = 'const themePalettes = {';
  const start = source.indexOf(marker);
  if (start < 0) return {};
  const open = source.indexOf('{', start);
  let depth = 0;
  let end = -1;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) { end = i; break; }
    }
  }
  if (end < 0) return {};
  const literal = source.slice(open, end + 1);
  return Function('return (' + literal + ')')();
}

async function checkRoutes() {
  const checks = [
    { path: '/', expected: 200 },
    { path: '/demo', expected: 200 },
    { path: '/ideas', expected: 200 },
    { path: '/ideas/id1795998040912-ihvkdr', expected: 200 },
    { path: '/ideas/id1795994180991-7r54os', expected: 200 },
    { path: '/ideas/id1795996134547-9kqgaj', expected: 200 },
    { path: '/ideas/id1796051910626-4826bf6c', expected: 200 },
    { path: '/ideas/id1796052005550-c50cb44c', expected: 200 },
    { path: '/app.html', expected: 200 },
    { path: '/health', expected: 200 },
    { path: '/files/', expected: 200 },
    { path: '/assets/core.js', expected: 200 },
    { path: '/assets/styles.css', expected: 200 },
    { path: '/assets/app.js', expected: 200 },
    { path: '/api/ideas', expected: 200 },
    { path: '/api/admin/status', expected: 200 },
    { path: '/api/admin/bans', expected: 401 },
    // 403 means no admin IP has been claimed; 401 means no valid session.
    { path: '/api/admin/ideas', expected: [401, 403] }
  ];
  pageKeys().forEach(key => checks.push({ path: '/demo/' + key, expected: 200 }));
  moduleFiles().forEach(name => checks.push({ path: '/assets/app-pages/' + name, expected: 200 }));
  htmlFiles().forEach(name => checks.push({ path: '/files/' + name, expected: 200 }));

  const results = [];
  for (const check of checks) {
    const expected = Array.isArray(check.expected) ? check.expected : [check.expected];
    try {
      const { response } = await request(check.path);
      results.push(Object.assign({}, check, { status: response.status, ok: expected.includes(response.status) }));
    } catch (err) {
      results.push(Object.assign({}, check, { status: 0, ok: false, error: err.message }));
    }
  }
  return results;
}

function printRoutes(results) {
  results.forEach(item => {
    const flag = item.ok ? 'ok  ' : 'FAIL';
    const expected = Array.isArray(item.expected) ? item.expected.join(' or ') : item.expected;
    console.log(flag + ' ' + String(item.status).padEnd(4) + ' ' + item.path + ' (expected ' + expected + ')');
  });
  const failures = results.filter(item => !item.ok).length;
  console.log(failures ? failures + ' route(s) failed.' : 'All ' + results.length + ' routes passed.');
  return failures;
}

async function adminCookie() {
  if (!ADMIN_PASS) {
    throw new Error('Set SANDUI_ADMIN_PASSWORD before running admin commands');
  }
  const result = await request('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: ADMIN_USER, password: ADMIN_PASS })
  });
  if (!result.data || !result.data.ok) {
    throw new Error((result.data && result.data.error) || 'Admin login failed');
  }
  const header = result.response.headers.get('set-cookie') || '';
  const match = header.match(/sandui_admin=[^;]+/);
  if (!match) throw new Error('Admin login returned no session cookie');
  return match[0];
}

function snippetFor(kind) {
  const map = {
    button: {
      preact: '<${Button} accent={true} onClick=${save}><${Icon} name="arrow-right" class="w-4 h-4" /> Continue</${Button}>',
      legacy: '<button class="sand-btn sand-btn-accent"><i data-lucide="arrow-right" class="w-4 h-4"></i> Continue</button>'
    },
    card: {
      preact: '<${Card} interactive>\n  <h2 class="text-base font-bold text-white">Title</h2>\n  <p class="text-xs text-sand-secondary">Reusable card surface.</p>\n</${Card}>',
      legacy: '<div class="sand-card sand-card-interactive p-5 filterable-item">\n  <h2 class="text-base font-bold text-white">Title</h2>\n  <p class="text-xs text-sand-secondary">Reusable card surface.</p>\n</div>'
    },
    input: {
      preact: '<label class="block space-y-1.5">\n  <span class="text-[11px] text-sand-muted">Label</span>\n  <input value=${value} onInput=${event => setValue(event.currentTarget.value)} class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-sm text-white" />\n</label>',
      legacy: '<label class="block space-y-1.5">\n  <span class="text-[11px] text-sand-muted">Label</span>\n  <input type="text" class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-sm text-white" />\n</label>'
    },
    badge: {
      preact: '<span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sand-pill border border-sand-border text-sand-secondary">Label</span>',
      legacy: '<span class="sand-chip"><i data-lucide="hash" class="w-3 h-3"></i> Label</span>'
    },
    switch: {
      preact: '<${Switch} checked=${enabled} onChange=${setEnabled} label="Notifications" />',
      legacy: '<button type="button" role="switch" aria-checked="false" aria-label="Notifications" class="sand-switch"></button>'
    },
    progress: {
      preact: '<${Progress} value=${68} label="Review progress" />',
      legacy: '<div class="w-full h-2 rounded-full bg-black border border-sand-border overflow-hidden"><div class="h-full rounded-full theme-bg-primary" style="width:68%"></div></div>'
    },
    toast: {
      preact: '<${Button} onClick=${() => window.showToast("Saved", "mint")}>Save</${Button}>',
      legacy: '<button class="sand-btn" onclick="showToast(\'Saved\', \'mint\')">Save</button>'
    },
    avatar: {
      preact: '<span class="sand-avatar sand-avatar-md theme-bg-primary">SU<span class="sand-presence online"></span></span>',
      legacy: '<span class="sand-avatar sand-avatar-md sand-presence online">SU</span>'
    },
    chip: {
      preact: '<span class="sand-chip sand-chip-accent"><${Icon} name="hash" class="w-3 h-3" /> Label</span>',
      legacy: '<span class="sand-chip sand-chip-accent"><i data-lucide="hash" class="w-3 h-3"></i> Label</span>'
    },
    link: {
      preact: '<${Link} to="/demo/components">Components &rarr;</${Link}>',
      legacy: '<a href="components.html" class="theme-text-primary hover:underline">Components &rarr;</a>'
    },
    alert: {
      preact: '<div class="sand-alert sand-alert-info"><span class="theme-text-primary">i</span><div><strong class="text-white">Title</strong><p class="text-sand-secondary mt-0.5">Use plain language.</p></div></div>',
      legacy: '<div class="sand-alert sand-alert-info"><span class="theme-text-primary">i</span><div><strong class="text-white">Title</strong><p class="text-sand-secondary mt-0.5">Use plain language.</p></div></div>'
    }
  };
  return map[kind] || null;
}

function printSnippet(kind) {
  const snippet = snippetFor(kind);
  if (!snippet) return false;
  console.log('--- ' + kind + ' / Preact + htm ---');
  console.log(snippet.preact);
  console.log('');
  console.log('--- ' + kind + ' / legacy HTML ---');
  console.log(snippet.legacy);
  console.log('');
  return true;
}

function newPage(slug, title) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '')) {
    console.error('Use a lowercase slug with dashes, for example: springy-dock');
    process.exitCode = 1;
    return;
  }
  const name = componentName(slug);
  const safeTitle = escapeText(title || 'Untitled Page');
  const spaTarget = path.join(ROOT, 'assets/app-pages', slug + '.js');
  const legacyTarget = path.join(ROOT, slug + '.html');
  const legacyScriptTarget = path.join(ROOT, 'assets/pages', slug + '.js');
  const targets = [spaTarget, legacyTarget, legacyScriptTarget];
  const existing = targets.filter(target => fs.existsSync(target));
  if (existing.length) {
    console.error('Refusing to overwrite: ' + existing.map(item => path.relative(ROOT, item)).join(', '));
    process.exitCode = 1;
    return;
  }

  const spaContent = '/* Generated sandUI SPA page: ' + safeTitle + ' */\n' +
    "import { html, Icon, Link, Card, PageHead, SectionTitle, EmptyState, useIcons } from './shared.js';\n\n" +
    'export function ' + name + '() {\n' +
    '  useIcons([]);\n\n' +
    '  return html`\n' +
    '    <div class="spa-page space-y-8">\n' +
    '      <${PageHead} eyebrow="Generated Page" title=${' + JSON.stringify(safeTitle) + '} description="Replace this copy with the real page description." icon="sparkles" />\n\n' +
    '      <${Card} class="space-y-4">\n' +
    '        <${SectionTitle} title="Getting started" hint="Edit this module, then register it in assets/app.js." icon="wrench" />\n' +
    '        <div class="sand-icon-box mint"><${Icon} name="blocks" class="w-4 h-4" /></div>\n' +
    '        <p class="text-xs text-sand-secondary">Reuse shared components so this page follows the active palette.</p>\n' +
    '        <${EmptyState} title="Nothing here yet" description="Add your first element inside this card." />\n' +
    '      <//>\n\n' +
    '      <${Card} class="flex flex-wrap gap-4 text-xs">\n' +
    '        <${Link} to="/demo/toolkit">Toolkit &rarr;</${Link}>\n' +
    '        <${Link} to="/demo/components">Components &rarr;</${Link}>\n' +
    '        <${Link} to="/demo/examples">Examples hub &rarr;</${Link}>\n' +
    '      <//>\n' +
    '    </div>\n' +
    '  `;\n' +
    '}\n';

  const legacyContent = '<!DOCTYPE html>\n' +
    '<html lang="en" class="dark">\n' +
    '<head>\n' +
    '  <meta charset="UTF-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
    '  <title>' + safeTitle + ' - sandUI</title>\n\n' +
    '  <link rel="preconnect" href="https://fonts.googleapis.com">\n' +
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">\n\n' +
    '  <script src="https://cdn.tailwindcss.com"><\/script>\n' +
    '  <script src="assets/tailwind.config.js"><\/script>\n' +
    '  <link rel="stylesheet" href="assets/styles.css">\n' +
    '  <script src="https://unpkg.com/lucide@latest"><\/script>\n' +
    '</head>\n' +
    '<body data-page="' + slug + '" class="min-h-screen flex flex-col selection:bg-sand-lavender/30 selection:text-white">\n\n' +
    '  <div id="toastContainer" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>\n' +
    '  <div id="appHeader"></div>\n\n' +
    '  <div class="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-8 py-6 sm:px-8 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 lg:gap-12">\n' +
    '    <aside id="sidebarMenu" class="hidden md:flex flex-col justify-between gap-6"></aside>\n\n' +
    '    <main class="min-w-0 space-y-10">\n' +
    '      <section id="sec-' + slug + '" class="ui-section space-y-8">\n' +
    '        <div class="space-y-3">\n' +
    '          <div class="flex flex-wrap items-center gap-2 text-[11px] text-sand-muted">\n' +
    '            <a href="index.html" class="hover:text-white transition">Overview</a><span>/</span>\n' +
    '            <span class="theme-text-primary">' + safeTitle + '</span>\n' +
    '          </div>\n' +
    '          <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">' + safeTitle + '</h1>\n' +
    '          <p class="text-sand-secondary text-[15px] max-w-2xl leading-relaxed">Replace this copy with the real page description.</p>\n' +
    '        </div>\n\n' +
    '        <div class="sand-card p-6 space-y-3 filterable-item">\n' +
    '          <div class="sand-icon-box mint"><i data-lucide="blocks" class="w-4 h-4"></i></div>\n' +
    '          <h2 class="text-base font-bold text-white">Getting started</h2>\n' +
    '          <p class="text-xs text-sand-secondary">Edit this file and its page script, then add the slug to the SPA registry.</p>\n' +
    '        </div>\n\n' +
    '        <div class="sand-card p-6 flex flex-wrap gap-4 text-xs">\n' +
    '          <a href="toolkit.html" class="theme-text-primary hover:underline">Toolkit &rarr;</a>\n' +
    '          <a href="components.html" class="text-sand-secondary hover:text-white">Components &rarr;</a>\n' +
    '          <a href="examples.html" class="text-sand-secondary hover:text-white">Examples &rarr;</a>\n' +
    '          <a href="index.html" class="text-sand-secondary hover:text-white">Overview &rarr;</a>\n' +
    '        </div>\n' +
    '      </section>\n' +
    '    </main>\n' +
    '  </div>\n\n' +
    '  <div id="appFooter"></div>\n\n' +
    '  <script src="assets/core.js"><\/script>\n' +
    '  <script src="assets/shell.js"><\/script>\n' +
    '  <script src="assets/pages/' + slug + '.js"><\/script>\n' +
    '</body>\n' +
    '</html>\n';

  const legacyScript = "/* Interactions for the raw " + slug + " page. */\n" +
    "(function () {\n" +
    "  'use strict';\n\n" +
    "  document.addEventListener('DOMContentLoaded', function () {\n" +
    '    if (window.sandRefreshIcons) window.sandRefreshIcons();\n' +
    '    if (window.showToast) window.showToast("' + safeTitle + ' page ready", "mint");\n' +
    '  });\n' +
    '})();\n';

  fs.writeFileSync(spaTarget, spaContent, 'utf8');
  fs.writeFileSync(legacyTarget, legacyContent, 'utf8');
  fs.writeFileSync(legacyScriptTarget, legacyScript, 'utf8');

  console.log('Created:');
  console.log('  assets/app-pages/' + slug + '.js');
  console.log('  ' + slug + '.html');
  console.log('  assets/pages/' + slug + '.js');
  console.log('Next steps:');
  console.log('  1. Import ' + name + ' in assets/app.js.');
  console.log('  2. Register "' + slug + '" in PAGES, ALIASES and GROUPS.');
  console.log('  3. Link the page from at least two sibling pages.');
  console.log('  4. Check it: node scripts/sandui-toolkit.js routes');
}

function help() {
  console.log('sandUI toolkit');
  console.log('');
  console.log('Usage: node scripts/sandui-toolkit.js <command> [arguments]');
  console.log('');
  console.log('Commands:');
  console.log('  help                                  Show this reference.');
  console.log('  doctor                                Check health, routes and registry counts.');
  console.log('  routes                                Print HTTP status for every route.');
  console.log('  pages                                 List registered SPA pages and raw files.');
  console.log('  snippets                              Print every reusable snippet.');
  console.log('  snippet <name>                        Print one snippet: ' + SNIPPET_KINDS.join(', '));
  console.log('  palette [key] [--css]                 Show a theme preset or its CSS variables.');
  console.log('  ideas                                 Show ideas from this IP.');
  console.log('  bans                                  List banned IPs. Requires admin session.');
  console.log('  ban <ip> [reason]                     Ban an IP. Requires admin session.');
  console.log('  unban <ip>                            Unban an IP. Requires admin session.');
  console.log('  new-page <slug> "Title"               Scaffold SPA and legacy page files.');
  console.log('');
  console.log('Environment:');
  console.log('  SANDUI_URL             Base URL, default http://localhost:4548');
  console.log('  SANDUI_ADMIN_USER      Admin username, default admin');
  console.log('  SANDUI_ADMIN_PASSWORD  Admin password, required for admin commands');
  console.log('  SANDUI_ADMIN_PASS      Legacy alias for SANDUI_ADMIN_PASSWORD');
}

async function main() {
  const args = process.argv.slice(2);
  const command = args.shift() || 'help';

  if (command === 'help' || command === '--help' || command === '-h') {
    help();
    return;
  }

  if (command === 'routes' || command === 'doctor') {
    const results = await checkRoutes();
    if (command === 'routes') {
      printRoutes(results);
      if (results.some(item => !item.ok)) process.exitCode = 1;
      return;
    }
    const health = await request('/health');
    console.log('Server health: ' + JSON.stringify(health.data));
    console.log('Registered SPA pages: ' + pageKeys().length);
    console.log('SPA page modules: ' + moduleFiles().length);
    console.log('Raw HTML files: ' + htmlFiles().length);
    console.log('');
    printRoutes(results);
    if (results.some(item => !item.ok)) process.exitCode = 1;
    return;
  }

  if (command === 'pages') {
    console.log('Registered SPA pages (' + pageKeys().length + '):');
    pageKeys().forEach(key => console.log('  /demo/' + key));
    console.log('\nSPA modules (' + moduleFiles().length + '):');
    moduleFiles().forEach(name => console.log('  /assets/app-pages/' + name));
    console.log('\nRaw HTML files (' + htmlFiles().length + '):');
    htmlFiles().forEach(name => console.log('  /files/' + name));
    return;
  }

  if (command === 'snippets') {
    SNIPPET_KINDS.forEach(kind => printSnippet(kind));
    return;
  }

  if (command === 'snippet') {
    const kind = args[0];
    if (!kind || !printSnippet(kind)) {
      console.log('Unknown snippet. Choose one of: ' + SNIPPET_KINDS.join(', '));
      process.exitCode = 1;
    }
    return;
  }

  if (command === 'palette') {
    const palettes = loadPalettes();
    const key = args.find(item => !item.startsWith('--'));
    if (!key) {
      Object.keys(palettes).forEach(name => console.log(name + '  ' + palettes[name].name));
      return;
    }
    const palette = palettes[key];
    if (!palette) {
      console.error('Unknown palette: ' + key);
      process.exitCode = 1;
      return;
    }
    if (args.includes('--css')) {
      console.log(':root {');
      console.log('  --theme-primary: ' + palette.primary + ';');
      console.log('  --theme-secondary: ' + palette.secondary + ';');
      console.log('  --theme-deep: ' + palette.deep + ';');
      console.log('  --theme-vivid: ' + palette.vivid + ';');
      console.log('  --theme-primary-rgb: ' + palette.primaryRgb + ';');
      console.log('  --theme-secondary-rgb: ' + palette.secondaryRgb + ';');
      console.log('}');
      return;
    }
    console.log(JSON.stringify(palette, null, 2));
    return;
  }

  if (command === 'ideas') {
    const result = await request('/api/ideas');
    const data = result.data || {};
    console.log('IP: ' + (data.ip || 'unknown'));
    console.log('Used: ' + (data.ideas || []).length + '/' + (data.limit || 0));
    console.log('Total submissions: ' + data.totalSubmissions || 0);
    (data.ideas || []).forEach((idea, index) => {
      console.log('');
      console.log((index + 1) + '. [' + idea.status + '] ' + idea.id + ' (' + idea.chars + ' chars)');
      console.log(idea.text);
    });
    return;
  }

  if (command === 'bans' || command === 'ban' || command === 'unban') {
    const cookie = await adminCookie();
    const headers = { Cookie: cookie };
    if (command === 'bans') {
      const result = await request('/api/admin/bans', { headers });
      console.log(JSON.stringify(result.data, null, 2));
      return;
    }
    const ip = args[0];
    if (!ip) {
      console.error('An IP address is required.');
      process.exitCode = 1;
      return;
    }
    if (command === 'ban') {
      const reason = args.slice(1).join(' ') || 'Banned by toolkit';
      const result = await request('/api/admin/bans', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify({ ip, reason })
      });
      console.log(JSON.stringify(result.data, null, 2));
      if (!result.data || !result.data.ok) process.exitCode = 1;
      return;
    }
    const result = await request('/api/admin/bans?ip=' + encodeURIComponent(ip), { method: 'DELETE', headers });
    console.log(JSON.stringify(result.data, null, 2));
    if (!result.data || !result.data.ok) process.exitCode = 1;
    return;
  }

  if (command === 'new-page') {
    newPage(args[0], args.slice(1).join(' '));
    return;
  }

  console.error('Unknown command: ' + command + '. Run help to see available commands.');
  process.exitCode = 1;
}

main().catch(err => {
  console.error('Toolkit error: ' + err.message);
  process.exitCode = 1;
});
