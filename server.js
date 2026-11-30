#!/usr/bin/env node
/* ==========================================================================
   sandUI demo server
   --------------------------------------------------------------------------
   GET /                          -> the split demo home (index.html)
   GET /demo                      -> same home
   GET /demo/{demoname}           -> {demoname}.html (e.g. /demo/devices)
   GET /files/{filename}          -> raw example/static file from this folder
   GET /files/                    -> JSON index of available files
   GET /assets/{filename}         -> shared CSS/JS assets
   GET /api/ideas                 -> ideas submitted from this IP
   POST /api/ideas                -> submit an idea (max 5 per IP, 400 chars)
   PATCH /api/ideas?id=...        -> admin sets status: submitted, demo or implemented
   DELETE /api/ideas?id=...       -> remove one of your own ideas
   GET /api/admin/status          -> admin claim and session status
   POST /api/admin/login          -> log in with env-configured credentials
   POST /api/admin/logout         -> clear the admin session
   GET /api/admin/ideas           -> all ideas, admin session required
   GET /api/admin/bans            -> list banned IPs, admin session required
   POST /api/admin/bans           -> ban an IP, admin session required
   DELETE /api/admin/bans?ip=...  -> unban an IP, admin session required
   GET /health                    -> small JSON health check

   Banned IPs receive 403 for every route, including pages, assets and APIs.
   Repeated-word spam ideas are auto-banned at submission time.

   No dependencies. Run with:  node server.js
   Port: PORT env var or 4548.
   ========================================================================== */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4548;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8'
};

const DEMO_ALIASES = {
  home: 'index.html',
  overview: 'index.html',
  full: 'demo.html',
  monolith: 'demo.html',
  buttons: 'example-buttons.html',
  cards: 'example-cards.html',
  forms: 'example-forms.html',
  data: 'example-data.html',
  feedback: 'example-feedback.html',
  gallery: 'examples.html',
  examples: 'examples.html',
  ideas: 'ideas.html',
  admin: 'admin.html',
  'admin-ideas': 'admin.html',
  demos: 'more-demos.html',
  navigation: 'demo-navigation.html',
  dashboard: 'demo-dashboard.html',
  files: 'demo-files.html',
  settings: 'demo-settings.html',
  profile: 'demo-profile.html',
  media: 'demo-media.html',
  chat: 'demo-chat.html',
  kanban: 'demo-kanban.html'
};

const DATA_DIR = path.join(ROOT, 'data');
const IDEAS_FILE = path.join(DATA_DIR, 'ideas.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const IDEA_LIMIT = 5;
const IDEA_MAX_CHARS = 400;
const IDEA_STATUSES = ['submitted', 'demo', 'implemented'];
const ADMIN_USERNAME = process.env.SANDUI_ADMIN_USER || 'admin';
const SECURE_COOKIES = process.env.SANDUI_SECURE_COOKIES === '1' || process.env.NODE_ENV === 'production';
const TRUSTED_PROXIES = new Set(String(process.env.SANDUI_TRUST_PROXY || '')
  .split(',').map(item => normalizeIp(item)).filter(ip => ip && ip !== 'unknown'));

/* Secrets come from the environment only. Prefer a SHA-256 digest; a plain
   password is accepted for local development but is never written to disk. */
function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value), 'utf8').digest();
}

function envPasswordDigest() {
  const hash = process.env.SANDUI_ADMIN_PASSWORD_SHA256;
  if (hash && /^[0-9a-f]{64}$/i.test(hash.trim())) return Buffer.from(hash.trim(), 'hex');
  const plain = process.env.SANDUI_ADMIN_PASSWORD;
  return plain ? sha256Buffer(plain) : null;
}

const ADMIN_PASSWORD_DIGEST = envPasswordDigest();

function constantTimeEqual(left, right) {
  const a = Buffer.isBuffer(left) ? left : Buffer.from(String(left), 'utf8');
  const b = Buffer.isBuffer(right) ? right : Buffer.from(String(right), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyAdminCredentials(username, password) {
  if (!ADMIN_PASSWORD_DIGEST) return false;
  const userOk = constantTimeEqual(String(username || ''), ADMIN_USERNAME);
  const passOk = constantTimeEqual(sha256Buffer(password || ''), ADMIN_PASSWORD_DIGEST);
  return userOk && passOk;
}

function log(message) {
  console.log('[' + new Date().toISOString() + '] ' + message);
}

function safeResolve(relativePath) {
  if (!relativePath || relativePath.indexOf('\0') !== -1) return null;
  const cleaned = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const full = path.resolve(ROOT, cleaned);
  const rootWithSep = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;
  if (full !== ROOT && !full.startsWith(rootWithSep)) return null;
  return full;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function send(res, status, body, contentType, extraHeaders) {
  const headers = {
    'Content-Type': contentType || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*'
  };
  if (extraHeaders) Object.assign(headers, extraHeaders);
  res.writeHead(status, headers);
  res.end(body);
}

function sendJson(res, status, payload, extraHeaders) {
  send(res, status, JSON.stringify(payload, null, 2), MIME['.json'], extraHeaders);
}

function sendFile(res, filePath, options) {
  const opts = options || {};
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      sendJson(res, 404, { error: 'Not found', path: path.basename(filePath) });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    let type = MIME[ext] || 'application/octet-stream';

    if (opts.raw) type = MIME['.txt'];
    const headers = {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*'
    };
    if (opts.download) {
      headers['Content-Disposition'] = 'attachment; filename="' + path.basename(filePath) + '"';
    }

    res.writeHead(200, headers);
    if (reqMethodIsHead(opts)) {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

function reqMethodIsHead(opts) {
  return opts.method === 'HEAD';
}

/* ---------- Per-IP idea submissions ---------- */
function normalizeIp(raw) {
  const value = String(raw || '').trim();
  const withoutPrefix = value.startsWith('::ffff:') ? value.slice(7) : value;
  return withoutPrefix.toLowerCase() || 'unknown';
}

function clientIp(req) {
  const socketIp = normalizeIp(req.socket.remoteAddress);
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded && TRUSTED_PROXIES.has(socketIp)) {
    return normalizeIp(String(forwarded).split(',')[0].trim());
  }
  return socketIp;
}

function loadIdeaStore() {
  try {
    const parsed = JSON.parse(fs.readFileSync(IDEAS_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (err) {
    return {};
  }
}

function normalizeIdea(idea) {
  const source = idea && typeof idea === 'object' ? idea : {};
  return Object.assign({}, source, {
    status: IDEA_STATUSES.indexOf(source.status) >= 0 ? source.status : 'submitted'
  });
}

function saveIdeaStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(IDEAS_FILE, JSON.stringify(store, null, 2) + '\n', 'utf8');
}

/* The first IP that successfully submits an idea becomes the admin IP.
   Login uses env-configured credentials from any IP. Sessions are memory only. */
const ADMIN_SESSION_SECONDS = 8 * 60 * 60;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const adminSessions = new Map();
const loginAttempts = new Map();

function loginAttemptState(ip) {
  const now = Date.now();
  const state = loginAttempts.get(ip);
  if (!state || state.resetAt <= now) return { count: 0, resetAt: now + LOGIN_WINDOW_MS };
  return state;
}

function loginIsThrottled(ip) {
  return loginAttemptState(ip).count >= LOGIN_MAX_ATTEMPTS;
}

function recordLoginFailure(ip) {
  const state = loginAttemptState(ip);
  state.count += 1;
  loginAttempts.set(ip, state);
}

function clearLoginFailures(ip) {
  loginAttempts.delete(ip);
}

/* ---------- Banned IP addresses ---------- */
const BANS_FILE = path.join(DATA_DIR, 'bans.json');

function loadBans() {
  try {
    const parsed = JSON.parse(fs.readFileSync(BANS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveBans(bans) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(BANS_FILE, JSON.stringify(bans, null, 2) + '\n', 'utf8');
}

function banIp(ip, reason, source) {
  const bans = loadBans();
  const entry = {
    ip: ip,
    reason: String(reason || 'No reason given').slice(0, 300),
    createdAt: new Date().toISOString(),
    source: source || 'manual'
  };
  const index = bans.findIndex(item => item && item.ip === ip);
  if (index >= 0) bans[index] = Object.assign({}, bans[index], entry);
  else bans.push(entry);
  saveBans(bans);
  log('Banned IP ' + ip + ' via ' + entry.source + ': ' + entry.reason);
  return entry;
}

function unbanIp(ip) {
  const bans = loadBans();
  const next = bans.filter(item => !item || item.ip !== ip);
  if (next.length === bans.length) return false;
  saveBans(next);
  log('Unbanned IP ' + ip);
  return true;
}

function bannedEntryFor(req) {
  const candidates = [normalizeIp(req.socket.remoteAddress)];
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) String(forwarded).split(',').forEach(value => candidates.push(normalizeIp(value)));
  for (const ip of candidates) {
    if (!ip || ip === 'unknown') continue;
    const entry = loadBans().find(item => item && item.ip === ip);
    if (entry) return { ip: ip, entry: entry };
  }
  return null;
}

/* Conservative repeated-word spam detector. Short ideas are never auto-banned. */
function isSpamText(text) {
  const value = String(text || '').toLowerCase();
  const tokens = value.match(/[a-z0-9]+/g) || [];
  if (tokens.length < 3) return false;
  const counts = {};
  tokens.forEach(token => { counts[token] = (counts[token] || 0) + 1; });
  const max = Math.max.apply(null, Object.keys(counts).map(key => counts[key]));
  if (max >= 3 && max / tokens.length >= 0.6) return true;
  if (tokens.length >= 6 && Object.keys(counts).length <= 2) return true;
  if (/(.)\1{9,}/.test(value)) return true;
  return false;
}

function loadAdminConfig() {
  try {
    const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (err) {
    return {};
  }
}

function saveAdminConfig(config) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

/* If ideas already exist before the admin file exists, the earliest submitter
   is the admin. This preserves the user's first submission as the admin claim. */
function ensureAdminClaim() {
  const config = loadAdminConfig();
  if (config.ip) return config;

  const store = loadIdeaStore();
  const candidates = [];
  Object.keys(store).forEach(ip => {
    const list = Array.isArray(store[ip]) ? store[ip] : [];
    list.forEach(idea => {
      candidates.push({ ip: normalizeIp(ip), createdAt: String(idea && idea.createdAt || ''), id: idea && idea.id });
    });
  });
  candidates.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || String(a.id).localeCompare(String(b.id)));
  if (!candidates.length) return config;

  config.ip = candidates[0].ip;
  config.username = ADMIN_USERNAME;
  config.claimedAt = new Date().toISOString();
  config.claimSource = 'first submitted idea';
  saveAdminConfig(config);
  log('Admin IP claimed from first submitted idea: ' + config.ip);
  return config;
}

function claimAdminForIp(ip) {
  const existing = ensureAdminClaim();
  if (existing.ip) return false;
  const config = existing;
  config.ip = ip;
  config.username = ADMIN_USERNAME;
  config.claimedAt = new Date().toISOString();
  config.claimSource = 'first idea submitted after admin tracking was added';
  saveAdminConfig(config);
  log('Admin IP claimed by ' + ip);
  return true;
}

function cookieObject(req) {
  const header = req.headers.cookie || '';
  const result = {};
  header.split(';').forEach(part => {
    const index = part.indexOf('=');
    if (index === -1) return;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) result[key] = decodeURIComponent(value);
  });
  return result;
}

function adminToken(req) {
  return cookieObject(req).sandui_admin || '';
}

function validAdminSession(req) {
  const token = adminToken(req);
  if (!token) return null;
  const session = adminSessions.get(token);
  if (!session) return null;
  if (session.expires <= Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return session;
}

function cookieFlags(maxAge) {
  return '; Path=/; HttpOnly; SameSite=Lax' + (SECURE_COOKIES ? '; Secure' : '') + '; Max-Age=' + maxAge;
}

function createAdminSession(req) {
  const token = crypto.randomBytes(24).toString('hex');
  adminSessions.set(token, { ip: clientIp(req), expires: Date.now() + ADMIN_SESSION_SECONDS * 1000 });
  return 'sandui_admin=' + token + cookieFlags(ADMIN_SESSION_SECONDS);
}

function clearAdminSession(req) {
  const token = adminToken(req);
  if (token) adminSessions.delete(token);
  return 'sandui_admin=;' + cookieFlags(0);
}

function allIdeasPayload(store) {
  const counts = {};
  const ideas = [];
  Object.keys(store).forEach(ip => {
    const list = Array.isArray(store[ip]) ? store[ip] : [];
    counts[ip] = list.length;
    list.forEach(idea => {
      ideas.push(Object.assign(normalizeIdea(idea), { ip: ip }));
    });
  });
  ideas.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  return {
    ok: true,
    ideas: ideas,
    totalSubmissions: ideas.length,
    countsByIp: counts,
    adminIp: ensureAdminClaim().ip || null
  };
}

function handleAdmin(req, res, rest, query) {
  const config = ensureAdminClaim();
  const ip = clientIp(req);

  if (rest === 'status' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      adminClaimed: Boolean(config.ip),
      isAdminIp: Boolean(config.ip) && config.ip === ip,
      canLogin: Boolean(config.ip),
      currentIp: ip,
      authenticated: Boolean(validAdminSession(req)),
      username: validAdminSession(req) ? ADMIN_USERNAME : null,
      limit: IDEA_LIMIT,
      maxChars: IDEA_MAX_CHARS
    });
    return;
  }

  if (rest === 'login' && req.method === 'POST') {
    readJsonBody(req, result => {
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      const value = result.value || {};
      const attemptIp = clientIp(req);
      if (loginIsThrottled(attemptIp)) {
        sendJson(res, 429, { ok: false, error: 'Too many login attempts. Try again in 15 minutes.' });
        return;
      }
      if (!ADMIN_PASSWORD_DIGEST || !verifyAdminCredentials(value.username, value.password)) {
        recordLoginFailure(attemptIp);
        sendJson(res, 401, { ok: false, error: ADMIN_PASSWORD_DIGEST ? 'Incorrect username or password' : 'Admin login is not configured on this server' });
        return;
      }
      if (!config.ip) {
        sendJson(res, 403, { ok: false, error: 'No admin IP yet. The next IP to submit an idea becomes admin.' });
        return;
      }
      clearLoginFailures(attemptIp);
      sendJson(res, 200, {
        ok: true,
        username: ADMIN_USERNAME,
        adminIp: config.ip
      }, { 'Set-Cookie': createAdminSession(req) });
    });
    return;
  }

  if (rest === 'logout' && req.method === 'POST') {
    sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearAdminSession(req) });
    return;
  }

  if (rest === 'ideas' && req.method === 'GET') {
    if (!config.ip) {
      sendJson(res, 403, { ok: false, error: 'No admin IP yet. Submit an idea first.' });
      return;
    }
    if (!validAdminSession(req)) {
      sendJson(res, 401, { ok: false, error: 'Log in as admin to view all ideas' });
      return;
    }
    sendJson(res, 200, allIdeasPayload(loadIdeaStore()));
    return;
  }

  if (rest === 'bans' && req.method === 'GET') {
    if (!validAdminSession(req)) {
      sendJson(res, 401, { ok: false, error: 'Admin login required to view bans' });
      return;
    }
    const bans = loadBans();
    sendJson(res, 200, { ok: true, bans: bans, total: bans.length });
    return;
  }

  if (rest === 'bans' && req.method === 'POST') {
    if (!validAdminSession(req)) {
      sendJson(res, 401, { ok: false, error: 'Admin login required to ban an IP' });
      return;
    }
    readJsonBody(req, result => {
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      const value = result.value || {};
      const target = normalizeIp(value.ip);
      if (!target || target === 'unknown') {
        sendJson(res, 400, { ok: false, error: 'A valid IP address is required' });
        return;
      }
      const entry = banIp(target, value.reason || 'Banned by admin', 'manual');
      sendJson(res, 200, { ok: true, ban: entry, bans: loadBans() });
    });
    return;
  }

  if (rest === 'bans' && req.method === 'DELETE') {
    if (!validAdminSession(req)) {
      sendJson(res, 401, { ok: false, error: 'Admin login required to unban an IP' });
      return;
    }
    const target = normalizeIp(query.get('ip'));
    if (!target || target === 'unknown') {
      sendJson(res, 400, { ok: false, error: 'A valid IP address is required' });
      return;
    }
    if (!unbanIp(target)) {
      sendJson(res, 404, { ok: false, error: 'IP address is not banned' });
      return;
    }
    sendJson(res, 200, { ok: true, ip: target, bans: loadBans() });
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Admin endpoint not found' });
}

function ideaPayload(req, store) {
  const ip = clientIp(req);
  const ideas = Array.isArray(store[ip]) ? store[ip] : [];
  const total = Object.keys(store).reduce((sum, key) => {
    return sum + (Array.isArray(store[key]) ? store[key].length : 0);
  }, 0);
  const unlimited = Boolean(validAdminSession(req));
  return {
    ip: ip,
    limit: unlimited ? null : IDEA_LIMIT,
    maxChars: unlimited ? null : IDEA_MAX_CHARS,
    remaining: unlimited ? null : Math.max(0, IDEA_LIMIT - ideas.length),
    unlimited: unlimited,
    ideas: ideas.map(normalizeIdea),
    totalSubmissions: total,
    adminClaimed: Boolean(ensureAdminClaim().ip),
    isAdminIp: ensureAdminClaim().ip === ip
  };
}

function readJsonBody(req, callback, maxBytes) {
  const limit = maxBytes || 16384;
  let settled = false;
  const finish = result => {
    if (settled) return;
    settled = true;
    callback(result);
  };
  const chunks = [];
  let size = 0;

  req.on('data', chunk => {
    size += chunk.length;
    if (size > limit) {
      finish({ error: 'Request body too large' });
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8');
      finish({ value: raw ? JSON.parse(raw) : {} });
    } catch (err) {
      finish({ error: 'Malformed JSON body' });
    }
  });
  req.on('error', () => finish({ error: 'Request failed' }));
}

function handleIdeas(req, res, query) {
  const store = loadIdeaStore();
  const ip = clientIp(req);

  if (req.method === 'GET') {
    sendJson(res, 200, Object.assign({ ok: true }, ideaPayload(req, store)));
    return;
  }

  if (req.method === 'POST') {
    const unlimited = Boolean(validAdminSession(req));
    readJsonBody(req, result => {
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      const raw = result.value && typeof result.value.text === 'string' ? result.value.text : '';
      const text = raw.trim();
      if (!text) {
        sendJson(res, 400, { ok: false, error: 'Idea cannot be empty' });
        return;
      }
      if (!unlimited && text.length > IDEA_MAX_CHARS) {
        sendJson(res, 400, { ok: false, error: 'Idea must be 400 characters or fewer' });
        return;
      }
      if (!unlimited && isSpamText(text)) {
        const entry = banIp(ip, 'Repeated-word spam idea: ' + text.slice(0, 120), 'auto');
        log('Auto-banned ' + ip + ' after submitting: ' + text.slice(0, 120));
        sendJson(res, 403, {
          ok: false,
          error: 'This IP address is banned for submitting spam',
          ban: { reason: entry.reason, source: entry.source, createdAt: entry.createdAt }
        });
        return;
      }
      const list = Array.isArray(store[ip]) ? store[ip] : [];
      if (!unlimited && list.length >= IDEA_LIMIT) {
        sendJson(res, 409, { ok: false, error: 'You have already submitted 5 ideas from this IP address' });
        return;
      }
      const idea = {
        id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 8),
        text: text,
        chars: text.length,
        createdAt: new Date().toISOString(),
        status: 'submitted'
      };
      list.push(idea);
      store[ip] = list;
      saveIdeaStore(store);
      const claimed = claimAdminForIp(ip);
      log('Idea submitted from ' + ip + ' (' + list.length + '/' + (unlimited ? 'unlimited' : IDEA_LIMIT) + ')');
      const payload = Object.assign({ ok: true, idea: idea }, ideaPayload(req, store));
      payload.adminClaimed = claimed || Boolean(ensureAdminClaim().ip);
      payload.isAdminIp = ensureAdminClaim().ip === ip;
      if (claimed) payload.adminNotice = 'This IP is now admin. Sign in on the Admin page with the server-configured credentials.';
      sendJson(res, 201, payload);
    }, unlimited ? 2 * 1024 * 1024 : 16384);
    return;
  }

  if (req.method === 'PATCH') {
    if (!validAdminSession(req)) {
      sendJson(res, 401, { ok: false, error: 'Admin login required to change idea status' });
      return;
    }
    const id = query.get('id');
    if (!id) {
      sendJson(res, 400, { ok: false, error: 'Missing idea id' });
      return;
    }
    readJsonBody(req, result => {
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      const status = result.value && result.value.status;
      if (IDEA_STATUSES.indexOf(status) === -1) {
        sendJson(res, 400, { ok: false, error: 'Status must be submitted, demo or implemented' });
        return;
      }
      let targetIp = query.get('ip');
      let list = targetIp && Array.isArray(store[targetIp]) ? store[targetIp] : null;
      let index = list ? list.findIndex(item => item && item.id === id) : -1;
      if (index === -1) {
        for (const key of Object.keys(store)) {
          const candidate = Array.isArray(store[key]) ? store[key] : [];
          const found = candidate.findIndex(item => item && item.id === id);
          if (found >= 0) {
            targetIp = key;
            list = candidate;
            index = found;
            break;
          }
        }
      }
      if (index === -1) {
        sendJson(res, 404, { ok: false, error: 'Idea not found' });
        return;
      }
      store[targetIp][index] = normalizeIdea(store[targetIp][index]);
      store[targetIp][index].status = status;
      saveIdeaStore(store);
      log('Idea ' + id + ' marked ' + status);
      sendJson(res, 200, { ok: true, idea: Object.assign({ ip: targetIp }, store[targetIp][index]) });
    });
    return;
  }

  if (req.method === 'DELETE') {
    const id = query.get('id');
    if (!id) {
      sendJson(res, 400, { ok: false, error: 'Missing idea id' });
      return;
    }
    const list = Array.isArray(store[ip]) ? store[ip] : [];
    const index = list.findIndex(item => item && item.id === id);
    if (index === -1) {
      sendJson(res, 404, { ok: false, error: 'Idea not found for this IP address' });
      return;
    }
    list.splice(index, 1);
    store[ip] = list;
    saveIdeaStore(store);
    sendJson(res, 200, Object.assign({ ok: true }, ideaPayload(req, store)));
    return;
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
}

function listFiles() {
  const results = [];
  function walk(dir, prefix) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    entries.forEach(entry => {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'data' || entry.name === 'server.log') return;
      const rel = prefix ? prefix + '/' + entry.name : entry.name;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (entry.isFile()) {
        results.push({
          name: entry.name,
          path: rel,
          url: '/files/' + rel,
          size: fs.statSync(full).size
        });
      }
    });
  }
  walk(ROOT, '');
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

function resolveDemoFile(name) {
  const clean = name.replace(/\/+$/, '').replace(/\.html$/, '');
  if (!clean) return 'index.html';
  if (DEMO_ALIASES[clean]) return DEMO_ALIASES[clean];
  return clean + '.html';
}

function handleSpa(req, res) {
  sendFile(res, safeResolve('app.html'), { method: req.method });
}

function handleDemo(req, res, rest, query) {
  // Keep /demo/assets/... working for legacy links and raw file access.
  if (rest && rest.startsWith('assets/')) {
    const full = safeResolve(rest);
    if (full) sendFile(res, full, { method: req.method, raw: query.has('raw') });
    else sendJson(res, 400, { error: 'Invalid path' });
    return;
  }

  // Every other demo slug is handled by the Preact client router.
  handleSpa(req, res);
}

function handleFiles(req, res, rest, query) {
  if (!rest || rest === '' || rest === '/') {
    sendJson(res, 200, { count: listFiles().length, files: listFiles() });
    return;
  }

  const full = safeResolve(rest);
  if (!full) {
    sendJson(res, 400, { error: 'Invalid path' });
    return;
  }

  fs.access(full, fs.constants.R_OK, err => {
    if (!err) {
      sendFile(res, full, {
        method: req.method,
        raw: query.has('raw'),
        download: query.has('download')
      });
      return;
    }
    // Extensionless names may refer to an HTML example.
    if (!path.extname(rest)) {
      const html = safeResolve(rest + '.html');
      if (html) {
        sendFile(res, html, { method: req.method, raw: query.has('raw'), download: query.has('download') });
        return;
      }
    }
    sendJson(res, 404, { error: 'File not found', path: rest });
  });
}

const server = http.createServer((req, res) => {
  let parsed;
  try {
    parsed = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  } catch (err) {
    sendJson(res, 400, { error: 'Malformed URL' });
    return;
  }

  const pathname = decodeURIComponent(parsed.pathname);
  const query = parsed.searchParams;
  log(req.method + ' ' + pathname);

  const banned = bannedEntryFor(req);
  if (banned) {
    log('Blocked banned IP ' + banned.ip);
    if (pathname.startsWith('/api/')) {
      sendJson(res, 403, {
        ok: false,
        error: 'This IP address is banned',
        ban: { reason: banned.entry.reason, source: banned.entry.source, createdAt: banned.entry.createdAt }
      });
    } else {
      const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Access denied - sandUI</title><style>body{margin:0;background:#000;color:#fff;font-family:Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}.box{max-width:480px;border:1px solid #26262e;border-radius:16px;padding:32px;background:#0c0c0e}h1{font-size:24px;margin:0 0 12px}p{color:#a0a0a8;font-size:14px;line-height:1.6;margin:0 0 8px}code{color:#efbcd5;font-family:ui-monospace,monospace;font-size:12px}</style></head><body><div class="box"><h1>Access denied</h1><p>This IP address is banned from sandUI.</p><p>Reason: <code>' + escapeHtml(banned.entry.reason) + '</code></p><p>Banned on: <code>' + escapeHtml(banned.entry.createdAt) + '</code></p></div></body></html>';
      send(res, 403, page, MIME['.html']);
    }
    return;
  }

  if (pathname === '/health') {
    sendJson(res, 200, { ok: true, port: PORT, uptime: process.uptime(), root: ROOT });
    return;
  }

  if (pathname === '/favicon.ico' || pathname === '/favicon.svg') {
    const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0c0c0e"/><path d="M12 22 32 11l20 11-20 11z" fill="none" stroke="#efbcd5" stroke-width="4" stroke-linejoin="round"/><path d="m12 32 20 11 20-11M12 42l20 11 20-11" fill="none" stroke="#be97c6" stroke-width="4" stroke-linejoin="round"/></svg>';
    send(res, 200, icon, MIME['.svg']);
    return;
  }

  if (pathname === '/api/ideas' || pathname.startsWith('/api/ideas/')) {
    handleIdeas(req, res, query);
    return;
  }

  if (pathname === '/api/admin' || pathname.startsWith('/api/admin/')) {
    handleAdmin(req, res, pathname.slice('/api/admin'.length).replace(/^\//, ''), query);
    return;
  }

  if (pathname === '/' || pathname === '/index.html' || pathname === '/app.html') {
    handleSpa(req, res);
    return;
  }

  if (pathname === '/demo' || pathname === '/demo/') {
    handleDemo(req, res, '', query);
    return;
  }
  if (pathname.startsWith('/demo/')) {
    handleDemo(req, res, pathname.slice('/demo/'.length), query);
    return;
  }

  if (pathname === '/files' || pathname === '/files/') {
    handleFiles(req, res, '', query);
    return;
  }
  if (pathname.startsWith('/files/')) {
    handleFiles(req, res, pathname.slice('/files/'.length), query);
    return;
  }

  if (pathname.startsWith('/assets/')) {
    const full = safeResolve(pathname.slice(1));
    if (full) sendFile(res, full, { method: req.method });
    else sendJson(res, 400, { error: 'Invalid asset path' });
    return;
  }

  const full = safeResolve(pathname.slice(1));
  if (full) sendFile(res, full, { method: req.method, raw: query.has('raw') });
  else sendJson(res, 404, { error: 'Not found' });
});

server.on('error', err => {
  console.error('Server failed to start:', err.message);
  process.exitCode = 1;
});

if (!ADMIN_PASSWORD_DIGEST) {
  log('WARNING: admin login is disabled. Set SANDUI_ADMIN_PASSWORD or SANDUI_ADMIN_PASSWORD_SHA256.');
}
if (TRUSTED_PROXIES.size === 0) {
  log('Proxy note: x-forwarded-for is ignored unless SANDUI_TRUST_PROXY lists trusted addresses.');
}

ensureAdminClaim();

server.listen(PORT, HOST, () => {
  log('sandUI server listening on http://localhost:' + PORT);
  log('Routes: / | /demo/{name} | /files/{filename} | /api/ideas | /api/admin | /health');
});

function shutdown() {
  log('Shutting down');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
