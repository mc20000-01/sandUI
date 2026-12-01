/* Isolated-data integration tests for server.js. No production data, ports or
   credentials are used. Run with: node --test tests/server.test.mjs */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PASSWORD = 'test-only-password';

async function startServer(extraEnv = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sandui-server-test-'));
  fs.writeFileSync(path.join(dataDir, 'admin.json'), JSON.stringify({ ip: '127.0.0.1' }) + '\n');
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: '0',
      HOST: '127.0.0.1',
      SANDUI_DATA_DIR: dataDir,
      SANDUI_ADMIN_PASSWORD: PASSWORD,
      ...extraEnv
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let output = '';
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('server start timed out: ' + output)), 10000);
    const onData = chunk => {
      output += chunk.toString();
      const match = /listening on http:\/\/localhost:(\d+)/.exec(output);
      if (match) {
        clearTimeout(timer);
        resolve(Number(match[1]));
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('exit', code => {
      clearTimeout(timer);
      reject(new Error('server exited early (' + code + '): ' + output));
    });
  });
  return { child, dataDir, port, base: 'http://127.0.0.1:' + port };
}

async function stopServer(server) {
  if (!server) return;
  if (server.child.exitCode === null && server.child.signalCode === null) {
    server.child.kill('SIGTERM');
    await Promise.race([
      new Promise(resolve => server.child.once('exit', resolve)),
      new Promise(resolve => setTimeout(resolve, 2500))
    ]);
    if (server.child.exitCode === null && server.child.signalCode === null) server.child.kill('SIGKILL');
  }
  fs.rmSync(server.dataDir, { recursive: true, force: true });
}

function url(base, route) {
  return base + route;
}

async function request(base, route, options = {}) {
  const response = await fetch(url(base, route), options);
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch (err) { /* Plain text/HTML response. */ }
  return { status: response.status, headers: response.headers, text, json };
}

function rawRequest(server, targetPath, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1', port: server.port, path: targetPath,
      method: options.method || 'GET', headers: options.headers || {}
    }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({
        status: res.statusCode, headers: res.headers,
        text: Buffer.concat(chunks).toString('utf8')
      }));
    });
    req.on('error', reject);
    req.end(options.body || undefined);
  });
}

function jsonPost(body, headers = {}) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body)
  };
}

describe('server with isolated data', () => {
  let server;
  let adminCookie;

  before(async () => { server = await startServer(); });
  after(async () => { await stopServer(server); });

  test('health and routes work without leaking filesystem details', async () => {
    const health = await request(server.base, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);
    assert.ok(Number.isFinite(health.json.uptime));
    assert.ok(!health.text.includes('root'));
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('x-frame-options'), 'DENY');
    assert.ok(health.headers.get('content-security-policy'));
    assert.equal(health.headers.get('access-control-allow-origin'), null);

    for (const route of ['/', '/demo', '/demo/buttons', '/files/', '/assets/core.js', '/app.html', '/favicon.svg']) {
      const result = await request(server.base, route);
      assert.equal(result.status, 200, route);
    }
    const head = await request(server.base, '/', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.text, '');
  });

  test('the SPA shell drops inline script while raw demo files keep it', async () => {
    const spa = await request(server.base, '/');
    const spaScript = spa.headers.get('content-security-policy').split(';').map(part => part.trim()).find(part => part.startsWith('script-src'));
    assert.ok(spaScript);
    assert.ok(!spaScript.includes("'unsafe-inline'"), 'SPA script-src has no unsafe-inline');

    const raw = await request(server.base, '/files/demo.html');
    const rawScript = raw.headers.get('content-security-policy').split(';').map(part => part.trim()).find(part => part.startsWith('script-src'));
    assert.ok(rawScript.includes("'unsafe-inline'"), 'raw legacy page keeps inline handlers working');
  });

  test('assets revalidate with ETags and compress text responses', async () => {
    const gzip = await rawRequest(server, '/assets/core.js', { headers: { 'Accept-Encoding': 'gzip' } });
    assert.equal(gzip.status, 200);
    assert.equal(gzip.headers['content-encoding'], 'gzip');
    assert.equal(gzip.headers.vary, 'Accept-Encoding');
    assert.match(gzip.headers['cache-control'], /max-age=0, must-revalidate/);
    assert.ok(gzip.headers.etag, 'asset has an ETag');

    const cached = await rawRequest(server, '/assets/core.js', {
      headers: { 'Accept-Encoding': 'gzip', 'If-None-Match': gzip.headers.etag }
    });
    assert.equal(cached.status, 304);
    assert.equal(cached.text, '');

    const brotli = await rawRequest(server, '/assets/core.js', { headers: { 'Accept-Encoding': 'br' } });
    assert.equal(brotli.status, 200);
    assert.equal(brotli.headers['content-encoding'], 'br');
  });

  test('private files, data files, dotfiles and traversal are not served', async () => {
    for (const route of [
      '/files/data/admin.json', '/files/data/ideas.json', '/files/data/bans.json',
      '/files/.gitignore', '/files/server.log', '/files/.git/config',
      '/files/..%2fserver.js', '/assets/..%2fserver.js'
    ]) {
      const result = await request(server.base, route);
      assert.notEqual(result.status, 200, route);
      assert.ok(result.status === 400 || result.status === 404, route + ' -> ' + result.status);
    }
    const listing = await request(server.base, '/files/');
    assert.ok(!listing.text.includes('admin.json'));
    assert.ok(!listing.text.includes('.git'));
  });

  test('malformed URLs and cookies fail safely', async () => {
    assert.equal((await rawRequest(server, '/%')).status, 400);
    assert.equal((await rawRequest(server, '/%ZZ')).status, 400);
    const badCookie = await request(server.base, '/api/ideas', { headers: { Cookie: 'sandui_admin=%; other=%E0%A4%A' } });
    assert.equal(badCookie.status, 200);
    assert.equal(badCookie.json.ok, true);
  });

  test('write methods require JSON, same-origin and valid sizes', async () => {
    const wrongType = await request(server.base, '/api/ideas', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'x' });
    assert.equal(wrongType.status, 415);
    const malformed = await request(server.base, '/api/ideas', jsonPostRaw('{not json'));
    assert.equal(malformed.status, 400);
    const oversized = await request(server.base, '/api/ideas', jsonPostRaw(JSON.stringify({ text: 'x'.repeat(20000) })));
    assert.equal(oversized.status, 413);

    const crossOrigin = await request(server.base, '/api/ideas', jsonPost({ text: 'cross origin attempt' }, { Origin: 'https://evil.example' }));
    assert.equal(crossOrigin.status, 403);
    const crossSite = await request(server.base, '/api/ideas', jsonPost({ text: 'cross site attempt' }, { 'Sec-Fetch-Site': 'cross-site' }));
    assert.equal(crossSite.status, 403);
    const sameOrigin = await request(server.base, '/api/ideas', jsonPost({ text: 'same origin idea' }, { Origin: server.base }));
    assert.equal(sameOrigin.status, 201);

    const options = await rawRequest(server, '/api/ideas', { method: 'OPTIONS' });
    assert.equal(options.status, 204);
    assert.match(options.headers.allow || '', /POST/);
    assert.equal(options.headers['access-control-allow-origin'], undefined);
  });

  test('ideas are capped at five per IP and can be deleted by their owner', async () => {
    for (let index = 1; index <= 4; index += 1) {
      const result = await request(server.base, '/api/ideas', jsonPost({ text: 'Local idea number ' + index }));
      assert.equal(result.status, 201, 'submission ' + index);
    }
    const sixth = await request(server.base, '/api/ideas', jsonPost({ text: 'One idea too many' }));
    assert.equal(sixth.status, 409);
    const mine = await request(server.base, '/api/ideas');
    assert.equal(mine.json.ideas.length, 5);
    assert.equal(mine.json.remaining, 0);

    const removed = await request(server.base, '/api/ideas?id=' + encodeURIComponent(mine.json.ideas[0].id), { method: 'DELETE' });
    assert.equal(removed.status, 200);
    const afterDelete = await request(server.base, '/api/ideas');
    assert.equal(afterDelete.json.ideas.length, 4);
    const retry = await request(server.base, '/api/ideas', jsonPost({ text: 'After deleting one' }));
    assert.equal(retry.status, 201);
    assert.deepEqual(fs.readdirSync(server.dataDir).filter(name => name.endsWith('.tmp')), [], 'no temp files remain');
  });

  test('idea pages are public by exact id without exposing the IP list', async () => {
    const mine = await request(server.base, '/api/ideas');
    const idea = mine.json.ideas[0];
    assert.ok(idea && idea.id);

    const shared = await request(server.base, '/api/ideas/' + encodeURIComponent(idea.id));
    assert.equal(shared.status, 200);
    assert.equal(shared.json.ok, true);
    assert.equal(shared.json.idea.id, idea.id);
    assert.equal(shared.json.idea.text, idea.text);
    assert.equal(shared.json.idea.ip, undefined, 'public lookup does not expose the submitter IP');
    assert.equal(shared.json.ideas, undefined, 'public lookup does not return the IP idea list');

    const numeric = await request(server.base, '/api/ideas/' + idea.id.split('-')[0]);
    assert.equal(numeric.status, 200, 'the numeric id prefix also resolves');

    const missing = await request(server.base, '/api/ideas/0000000000000-nope');
    assert.equal(missing.status, 404);
    const wrongMethod = await request(server.base, '/api/ideas/' + encodeURIComponent(idea.id), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
    });
    assert.equal(wrongMethod.status, 405);
    assert.equal(wrongMethod.headers.get('allow'), 'GET');
  });

  test('admin login is env-only, session-bound and rate limited', async () => {
    const status = await request(server.base, '/api/admin/status');
    assert.equal(status.status, 200);
    assert.equal(status.json.adminClaimed, true);
    assert.equal(status.json.isAdminIp, true);
    assert.equal(status.json.authenticated, false);

    const denied = await request(server.base, '/api/admin/ideas');
    assert.equal(denied.status, 401);
    const wrong = await request(server.base, '/api/admin/login', jsonPost({ username: 'admin', password: 'wrong' }));
    assert.equal(wrong.status, 401);

    const login = await request(server.base, '/api/admin/login', jsonPost({ username: 'admin', password: PASSWORD }));
    assert.equal(login.status, 200);
    const setCookie = login.headers.get('set-cookie') || '';
    assert.match(setCookie, /sandui_admin=[a-f0-9]{48}/);
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /SameSite=Lax/);
    adminCookie = setCookie.split(';')[0];

    const authed = await request(server.base, '/api/admin/ideas', { headers: { Cookie: adminCookie } });
    assert.equal(authed.status, 200);
    assert.ok(authed.json.totalSubmissions >= 5);
    assert.equal(authed.json.adminIp, '127.0.0.1');

    const ideaId = mineId(authed.json.ideas);
    const patched = await request(server.base, '/api/ideas?id=' + encodeURIComponent(ideaId) + '&ip=127.0.0.1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'demo' })
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.json.idea.status, 'demo');

    const banned = await request(server.base, '/api/admin/bans', jsonPost({ ip: '198.51.100.4', reason: 'test ban' }, { Cookie: adminCookie }));
    assert.equal(banned.status, 200);
    const banList = await request(server.base, '/api/admin/bans', { headers: { Cookie: adminCookie } });
    assert.ok(banList.json.bans.some(item => item.ip === '198.51.100.4'));
    const unbanned = await request(server.base, '/api/admin/bans?ip=198.51.100.4', { method: 'DELETE', headers: { Cookie: adminCookie } });
    assert.equal(unbanned.status, 200);
    const badIp = await request(server.base, '/api/admin/bans', jsonPost({ ip: 'not-an-ip' }, { Cookie: adminCookie }));
    assert.equal(badIp.status, 400);

    const logout = await request(server.base, '/api/admin/logout', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: adminCookie }, body: '{}'
    });
    assert.equal(logout.status, 200);
    const afterLogout = await request(server.base, '/api/admin/ideas', { headers: { Cookie: adminCookie } });
    assert.equal(afterLogout.status, 401);
  });

  test('methods not defined for a route return 405 with Allow', async () => {
    for (const [route, method] of [['/health', 'POST'], ['/app.html', 'PATCH'], ['/files/', 'DELETE']]) {
      const result = await request(server.base, route, { method });
      assert.equal(result.status, 405, route + ' ' + method);
      assert.ok(result.headers.get('allow'));
    }
  });

  test('X-Forwarded-For is ignored without a trusted proxy', async () => {
    const current = await request(server.base, '/api/ideas');
    await request(server.base, '/api/ideas?id=' + encodeURIComponent(current.json.ideas[0].id), { method: 'DELETE' });
    const submitted = await request(server.base, '/api/ideas',
      jsonPost({ text: 'ignored xff idea' }, { 'X-Forwarded-For': '203.0.113.5' }));
    assert.equal(submitted.status, 201);
    const own = await request(server.base, '/api/ideas');
    assert.equal(own.json.ip, '127.0.0.1');
    assert.ok(own.json.ideas.some(idea => idea.text === 'ignored xff idea'));
  });
});

function mineId(ideas) {
  const idea = ideas.find(item => item.status === 'demo') || ideas[0];
  assert.ok(idea && idea.id);
  return idea.id;
}

function jsonPostRaw(body, headers = {}) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body };
}

describe('server behind a trusted proxy', () => {
  let server;

  before(async () => { server = await startServer({ SANDUI_TRUST_PROXY: '127.0.0.1' }); });
  after(async () => { await stopServer(server); });

  const as = (ip, headers = {}) => ({ ...headers, 'X-Forwarded-For': ip });

  test('X-Forwarded-For is honored from the trusted socket', async () => {
    const trusted = await request(server.base, '/api/ideas', jsonPost({ text: 'proxy idea' }, as('203.0.113.5')));
    assert.equal(trusted.status, 201);
    const proxyView = await request(server.base, '/api/ideas', { headers: as('203.0.113.5') });
    assert.equal(proxyView.json.ip, '203.0.113.5');
    assert.equal(proxyView.json.ideas.length, 1);

    const otherDelete = await request(server.base, '/api/ideas?id=' + encodeURIComponent(proxyView.json.ideas[0].id), {
      method: 'DELETE', headers: as('198.51.100.77')
    });
    assert.equal(otherDelete.status, 404);
  });

  test('spam ideas auto-ban the source IP across pages and APIs', async () => {
    const spam = await request(server.base, '/api/ideas', jsonPost({ text: 'spam spam spam spam spam spam' }, as('203.0.113.9')));
    assert.equal(spam.status, 403);
    assert.equal(spam.json.ban.source, 'auto');
    const api = await request(server.base, '/api/ideas', { headers: as('203.0.113.9') });
    assert.equal(api.status, 403);
    assert.equal(api.json.ok, false);
    const asset = await request(server.base, '/assets/core.js', { headers: as('203.0.113.9') });
    assert.equal(asset.status, 403);
    assert.match(asset.text, /Access denied/);
    assert.ok(!asset.text.includes('<script'));
  });

  test('login attempts are throttled per client IP', async () => {
    const statuses = [];
    for (let index = 0; index < 6; index += 1) {
      const result = await request(server.base, '/api/admin/login',
        jsonPost({ username: 'admin', password: 'wrong' }, as('198.51.100.20')));
      statuses.push(result.status);
    }
    assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429]);
    const otherIp = await request(server.base, '/api/admin/login',
      jsonPost({ username: 'admin', password: 'wrong' }, as('198.51.100.21')));
    assert.equal(otherIp.status, 401);
  });

  test('a session from one IP cannot be used from another', async () => {
    const login = await request(server.base, '/api/admin/login', jsonPost({ username: 'admin', password: PASSWORD }, as('203.0.113.5')));
    assert.equal(login.status, 200);
    const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
    const reused = await request(server.base, '/api/admin/ideas', { headers: { Cookie: cookie, 'X-Forwarded-For': '198.51.100.22' } });
    assert.equal(reused.status, 401);
  });
});
