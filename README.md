# sandUI

OLED-dark component system served at `https://ui.sdisk.us` (local development:
`http://localhost:4548`). The main site is a Preact SPA with no runtime build
step: the compiled stylesheet and embed are committed. The original single-file
demo is kept as a reference.

## Run it

```bash
./start.sh        # starts the server in the background on http://localhost:4548
./stop.sh         # stops it
node server.js    # foreground (useful while debugging)
sudo systemctl restart sandui.service   # after changing server.js
```

After changing styles, runtime attributes or the element catalog, rebuild the
committed artifacts:

```bash
npm install       # first checkout only
npm run build     # props, Tailwind CSS and ui.js
```

The server has no dependencies. It listens on all interfaces (`HOST` env var,
default `0.0.0.0`). Change the port with `PORT=4549 ./start.sh`.

### Routes

| Route | What it serves |
| --- | --- |
| `/` | Preact SPA overview |
| `/demo` | Preact SPA overview |
| `/demo/{demoname}` | Preact SPA page, e.g. `/demo/components`, `/demo/example-buttons` |
| `/ideas/id{idea-id}` | Standalone SPA page for one submitted idea |
| `/files/{filename}` | Raw source file, e.g. `/files/demo.html` |
| `/files/` | JSON index of every servable file |
| `/assets/{filename}` | Shared CSS/JS assets and SPA modules |
| `/api/ideas` | Ideas: GET, POST, PATCH (admin), DELETE |
| `/api/admin/status` | Admin claim and session status |
| `/api/admin/login` | Admin login with server-configured credentials |
| `/api/admin/logout` | End admin session |
| `/api/admin/ideas` | All ideas from every IP, admin session required |
| `/api/admin/bans` | Banned IPs: GET list, POST ban, DELETE unban (admin session) |
| `/health` | JSON health check |

`app.html` is the SPA shell. `/`, `/index.html`, `/app.html`, `/demo`, any
`/demo/{name}` and any `/ideas/id{idea-id}` all serve it, so deep links work on
refresh. `/demo/assets/...` still resolves to shared assets for legacy links.

Main SPA pages: `overview`, `devices`, `apps`, `account`, `primitives`,
`components`, `studio`, `web-elements`, `elements`, `everything`, `toolkit`,
`examples`, `more-demos`, `ideas`, `idea-toolbars`, `admin`, plus eight `demo-*` screens, five
`example-*` focused pages and standalone idea pages under `/ideas/id<idea-id>`.
`/demo/full` shows the original monolith as an SPA page; `/files/demo.html`
serves the raw file.

### Full components demo

`/demo/components` shows every sandUI building block in one Preact page:
buttons and controls, inputs and forms, data display, feedback states,
navigation, cards, overlays and an authoring guide. A filter field narrows the
grid. Each focused `/demo/example-*` page covers one family in more detail.

### Toolkit and element library

`/demo/toolkit` is the build companion: a snippet studio with live previews,
a CSS token explorer, palette presets, a route probe and a copyable command
reference. The same commands live in `scripts/sandui-toolkit.js`, a dependency-free
Node CLI.

```bash
node scripts/sandui-toolkit.js help
node scripts/sandui-toolkit.js doctor
node scripts/sandui-toolkit.js routes
node scripts/sandui-toolkit.js snippets
node scripts/sandui-toolkit.js palette mint --css
node scripts/sandui-toolkit.js new-page my-page "My Page"
node scripts/sandui-toolkit.js ideas
node scripts/sandui-toolkit.js bans
node scripts/sandui-toolkit.js ban 192.0.2.10 "Spam"
node scripts/sandui-toolkit.js unban 192.0.2.10
```

`/demo/elements` shows expanded UI pieces: chips, avatars, presence dots,
alerts, skeletons, tabs, tooltips, popovers, dialogs, steps and more.
`/demo/everything` puts 55 curated element specimens on a single page with
search, category filters, grid/list/compact views, copy actions and Studio
links.

### Studio

`/demo/studio` is the interactive component workbench. Pick a component, filter
by category, edit properties, toggle interaction and status states in the state
laboratory, preview at mobile/tablet/desktop/custom widths, then generate
Preact/HTM, legacy HTML, CSS or plain-text code. The code panel supports syntax
highlighting, formatting, wrapping, filenames, validation, copy and download.

The workbench also has a custom element builder. Enter an id, label, category,
allowlisted markup with `{{prop}}` placeholders, and prop defaults. You can
link the element to an idea from `/api/ideas` or paste an idea id. Studio
checks the definition before saving: safe tags and attributes, no emoji,
accessibility basics, theme-aware active states, and spacing and radius values
from the project scale. Saved elements appear in the catalog with a custom
badge, are previewed from sanitized markup, and stay linked to their idea on
`/demo/ideas`. Custom elements are stored in this browser under the
`sandui:studio:custom-elements` local storage key; nothing is written to the
server or to `data/`.

### Picsum placeholder imagery

Use picsum only for sample imagery where the UI needs a photo, avatar, thumbnail
or gallery placeholder. Do not replace Lucide icons or decorative CSS with
images.

- URL shape: `https://picsum.photos/{width}/{height}` or square
  `https://picsum.photos/{width}`.
- Add a stable variant when needed: `https://picsum.photos/640/360?random=101`.
- Prefer explicit sizes that fit the layout, such as `640/360` for video/media
  thumbnails, `400/300` or `400/400` for gallery cards, and `200` for square
  avatars.
- Keep image tags accessible with meaningful `alt` text, or `alt=""` only for a
  purely decorative thumbnail adjacent to a text label. Use `loading="lazy"`
  where sensible and avoid inline styles that break the CSS scale checker.

### Plain HTML elements

`/demo/web-elements` and `web-elements.html` demonstrate the drop-in runtime in
`assets/element-runtime.js`. Add the shared assets once, then define components
directly in HTML:

```html
<link rel="stylesheet" href="/assets/styles.css">
<script src="/assets/core.js"></script>
<script src="/assets/element-runtime.js"></script>

<element data="button" variant="primary" icon="arrow-right">Continue</element>
<element data="card" title="Drop-in surface" body="No framework needed."></element>
<element data="progress" value="72" label="Completion" interactive="true"></element>
<element data="spinner" pattern="comet" size="lg" speed="fast" label="Syncing"></element>
```

Spinners accept `pattern="ring|orbit|comet|dots|bars|wave|grid|pulse|spiral|flip"`,
`size="xs|sm|md|lg|xl"` or a pixel number, `speed="slow|normal|fast"` or seconds,
`reverse="true"` and `color="#hex"`. Loading buttons use the same system via
`spinner-pattern` and `spinner-speed`. The Preact API is
`<${Spinner} pattern="orbit" size="lg" speed="fast" />` from `shared.js`, and
`window.SandElements.spinner(options)` creates the same DOM element on plain pages.

`<sand-button>Continue</sand-button>` and
`<div data-sand-element="button">Continue</div>` are equivalent. For markup
inserted later, call `window.SandElements.upgrade(container)`. The SPA workbench
sanitizes authored markup before rendering it; script tags, event handlers and
inline styles are removed.

### User ideas and admin

`/demo/ideas` lets each IP submit up to 5 ideas of 400 characters each.
Signed-in admins have unlimited ideas and unlimited characters. The first IP
that successfully submits an idea becomes the recorded admin IP. Open
`/demo/admin` and sign in with the credentials configured by the server owner
to see every idea from every IP. Session cookies are HttpOnly, SameSite=Lax,
expire after 8 hours, and are held in memory only. Sessions are bound to the
client IP; a changing address ends the session.

Ideas have a status shown on both ideas and admin pages:

| Status | Meaning |
| --- | --- |
| `submitted` | New idea, waiting for review |
| `demo` | A standalone demo was built for the idea |
| `implemented` | The user approved it and it was applied everywhere |

Most ideas get a demo first. New ideas are implemented only as standalone
pages at `/ideas/id<idea-id>`, where `<idea-id>` is the id printed by
`node scripts/review-ideas.js`. For example, idea `1796051910626-4826bf6c` opens
at `/ideas/id1796051910626-4826bf6c`. These pages are public by exact id:
anyone with the link can read the idea text and status, and every page has a
**Share link** control. The per-IP list still only shows the submitter's own
ideas. Unregistered ids render a generic public idea page; registered ids render
their own page-local implementation from `assets/app-pages/idea-pages.js`.
Create one with `node scripts/new-idea-demo.js <idea-id> "Idea Title"`. Keep
prototype code inside that page until the user approves it, then apply it to
shared UI. Idea demos are code-split: `idea-pages.js` stores loaders, so a
visitor downloads only the demo they open.

`GET /api/ideas/<idea-id>` returns one public idea without its submitter IP.
`GET /api/ideas` still returns only the current IP's list. The submitter view
(`/demo/ideas` and `/ideas.html`) shows an **Open demo** link on every idea that
has a registered page, plus a direct idea-page link on the raw HTML view.
Admin's all-ideas list shows the same link. Everyone else can open a shared URL
directly without seeing the submitter's list.

Admin changes status with `PATCH /api/ideas?id=...&ip=...` and a JSON body such
as `{"status":"demo"}`. Idea data lives in `data/ideas.json`; the claimed admin
IP lives in `data/admin.json`; banned IPs live in `data/bans.json`. All three
files are ignored by git.

### IP bans

The admin page has a ban manager. A banned IP gets HTTP 403 for every route,
including pages, assets, files and APIs, so it never sees the GUI. The ban
check covers both the socket address and `x-forwarded-for` candidates.
`x-forwarded-for` is honored only from addresses listed in
`SANDUI_TRUST_PROXY`; otherwise the socket IP is used. The socket IP remains a
ban candidate even when a trusted proxy supplies forwarded addresses.

Repeated-word spam ideas are auto-banned at submission time. For example,
"Diamonds Diamonds Diamonds" is rejected and its IP is banned automatically.
Short ideas of fewer than three words are never auto-banned. Admin can unban an
IP from the ban manager or with
`DELETE /api/admin/bans?ip=...`.

Add `?raw=1` to a file URL to get `text/plain`, or `?download=1` on `/files/`
to force a download.

### Environment and security

Admin credentials are env-only. Never hardcode a password in source, docs,
service files or pages. Set one before starting the server:

```bash
export SANDUI_ADMIN_USER="your-admin-user"          # optional, default admin
export SANDUI_ADMIN_PASSWORD="a-long-random-value"  # local development
# or, preferred for deployment:
export SANDUI_ADMIN_PASSWORD_SHA256="$(printf '%s' "$SANDUI_ADMIN_PASSWORD" | sha256sum | cut -d' ' -f1)"
# or, for scrypt:
export SANDUI_ADMIN_PASSWORD_SCRYPT="scrypt$N$r$p$saltHex$digestHex"
export SANDUI_SECURE_COOKIES=1                      # use with HTTPS
export SANDUI_TRUST_PROXY="127.0.0.1,::1"           # only if behind a trusted proxy
export SANDUI_DATA_DIR="./data"                     # optional, isolates ideas/admin/bans
node server.js
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port, default `4548` |
| `HOST` | Bind address, default `0.0.0.0` |
| `SANDUI_DATA_DIR` | Data directory for ideas/admin/bans, default `./data` |
| `SANDUI_ADMIN_USER` | Admin username, default `admin` |
| `SANDUI_ADMIN_PASSWORD` | Admin password; never committed |
| `SANDUI_ADMIN_PASSWORD_SHA256` | Preferred 64-hex-character password digest |
| `SANDUI_ADMIN_PASSWORD_SCRYPT` | Scrypt password digest |
| `SANDUI_SECURE_COOKIES` | Set `1` to add `Secure` to the admin cookie |
| `SANDUI_TRUST_PROXY` | Comma-separated proxy IPs allowed to set `x-forwarded-for` |
| `NODE_ENV` | `production` also enables secure cookies |
| `SANDUI_URL` | Base URL used by the CLI, default `http://localhost:4548` |
| `SANDUI_ADMIN_PASS` | Legacy CLI alias for `SANDUI_ADMIN_PASSWORD` |

Current server security behavior:

- Admin credentials are env-only (`SANDUI_ADMIN_USER`, `SANDUI_ADMIN_PASSWORD`,
  `SANDUI_ADMIN_PASSWORD_SHA256`, `SANDUI_ADMIN_PASSWORD_SCRYPT`).
- Admin sessions are bound to the client IP and expire after 8 hours; a changing
  address ends the session.
- `x-forwarded-for` is honored only from trusted proxy addresses listed in
  `SANDUI_TRUST_PROXY`; otherwise the socket IP is used. The socket IP remains a
  ban candidate.
- Private files/data/dotfiles/logs/pid files are denied by the file resolver.
- No wildcard CORS. Same-origin checks protect mutating routes.
- JSON content type is required for POST/PATCH writes. DELETE may omit it for
  CLI compatibility.
- Unsupported methods return 405 with an `Allow` header.
- Oversized bodies return 413.
- `/health` returns a small JSON status and uptime payload and does not expose
  `root` or filesystem paths.
- `/assets` responses carry an ETag and `Last-Modified`, revalidate with
  `max-age=0, must-revalidate`, and use brotli or gzip for text when the client
  accepts it.
- The SPA shell uses a script CSP without `unsafe-inline`; raw legacy demo
  files keep it because those pages still use inline handlers.

Credentials are verified with constant-time comparison. Failed logins are limited
to five per IP in 15 minutes. Set secrets with
`sudo systemctl edit sandui.service` rather than editing the committed unit.

### Autostart

`deploy/sandui.service` is a systemd unit with `Restart=always` and
`WantedBy=multi-user.target`. Install it with:

```bash
./deploy/install-service.sh
```

If systemd is not available, `start.sh` uses `nohup` so the process keeps running
after your shell exits. `server.pid` and `server.log` live in this folder.

## Files

```
app.html               Preact SPA shell
assets/app.js          SPA entry: routes, header, sidebar, footer, navigation
assets/app-pages/      Preact page modules
  shared.js            Reusable Preact components and icons helper
  overview.js          Home page
  basic.js             Devices, apps, account, primitives, examples hub, legacy
  components.js        Full components demo
  studio.js            Inspector, state lab, code generator and custom element builder
  studio-specimens.js  Live preview renderers for every catalog entry
  web-elements.js      Plain HTML element workbench
  ui-kit.js            Palette, table, combobox, date, upload, tree, split
  elements.js          Expanded element library
  everything.js        55 curated element specimens
  toolkit.js           Snippet studio, token explorer and route probe
  examples.js          Focused example pages
  demos.js             Eight linked screen demos
  ideas-admin.js       Ideas and admin pages

demo.html              Original single-file demo (kept intact)
*.html                 Legacy split pages, still served raw under /files/
assets/styles.css      All sandUI CSS variables and utility classes
assets/studio-generators.js  Dependency-free Studio code generators
assets/studio-guidelines.js  Custom element validation and local storage
assets/tailwind.generated.css  Committed compiled Tailwind stylesheet
assets/element-catalog.js  Canonical 55-element registry and aliases
assets/element-props.generated.js  Props generated from the runtime renderers
assets/core.js         Palettes, data models, toast/copy/palette generator
assets/element-runtime.js  Drop-in <element> toolkit for plain HTML pages
ui.js                  Committed self-contained embed (CSS, Lucide and runtime)
assets/shell.js        Shared header/sidebar/footer for legacy pages
assets/pages/*.js      Per-page interactions for legacy pages
server.js              Dependency-free static server and APIs
scripts/               Idea review, demo scaffold, CSS scale checker and sandUI toolkit CLI
rules.md               Project rules and idea review workflow
test-routes.sh         Route smoke tests
```

## Adding an SPA page

1. Scaffold the files with `node scripts/sandui-toolkit.js new-page my-page "My Page"`, or create them by hand.
2. Edit the module under `assets/app-pages/` so it exports a Preact component.
3. Reuse components from `assets/app-pages/shared.js` instead of repeating markup.
4. Register it in `PAGES` and `ALIASES` in `assets/app.js`.
5. Add it to `GROUPS` so the sidebar can find it.
6. Link it from at least two sibling pages and a hub page.
7. Check it with `node --input-type=module --check < your-file.js`.
8. Verify routes with `node scripts/sandui-toolkit.js routes` or `./test-routes.sh`.

### Fractional rating

The rating element supports fractional selection through `splits`. `splits`
means selectable pieces per star, so a 5-star rating can use whole, half or
quarter stars. The Every Element gallery offers 1, 2 and 4 pieces; the plain
HTML runtime accepts the same `splits` attribute and clamps it to 1-10 pieces.

## Checking styles

Run `python3 scripts/check-css-scale.py` before committing changes to CSS,
legacy HTML or SPA modules. It checks spacing and border-radius declarations,
inline styles and Tailwind utilities against the scale in `rules.md`, and it
reports the file and line for every off-scale value. It also requires the
shared `--sand-space-card` (20px) padding token on container classes such as
`.sand-card` and `.sand-stat-tile`. The original `demo.html` monolith is
intentionally skipped. Use `--no-source` to check CSS only, `--no-tailwind`
to skip utility classes, or `--json` for machine-readable output.

## Local test commands

Run automated checks against isolated data. Never point tests at production data.

```bash
for f in server.js assets/*.js assets/app-pages/*.js assets/pages/*.js scripts/*.js; do node --input-type=module --check < "$f"; done

python3 -m py_compile scripts/ascii-preview.py scripts/check-css-scale.py
python3 scripts/check-css-scale.py
python3 scripts/check-css-scale.py --json
node --test tests/*.test.mjs
node scripts/browser-check.mjs /tmp/opencode/sandui-browser-frames.txt
SANDUI_URL="http://localhost:4548" node scripts/sandui-toolkit.js routes
SANDUI_URL="http://localhost:4548" node scripts/sandui-toolkit.js doctor
SANDUI_DATA_DIR=/tmp/sandui-test-data PORT=0 ./test-routes.sh
SELF_TEST=1 SANDUI_DATA_DIR=/tmp/sandui-test-data PORT=0 ./test-routes.sh
```

`scripts/browser-check.mjs` opens every SPA and raw HTML route in headless
Chromium, activates every visible button, switch and field once, and writes an
ASCII before/after frame for each activation to the file named on the command
line (default `/tmp/opencode/sandui-browser-frames.txt`). It fails on uncaught
exceptions and on arrow controls that lose their arrow glyph after a click, so
regressions such as Kanban arrows turning into empty buttons are caught. The
browser test suite runs the same sweep automatically.

`scripts/sandui-toolkit.js` defaults to `http://localhost:4548`; set
`SANDUI_URL` when checking a different isolated port. `./test-routes.sh` can
start an isolated server when `BASE` is unset and port 4548 is free; set `BASE`
explicitly if another server is already listening there. Use `SANDUI_DATA_DIR`
to keep route smoke data separate from production. `SELF_TEST=1` also runs the
Python CSS scale checker and `tests/*.test.mjs` after the route checks.
