# sandUI

OLED-dark component system served on `http://localhost:4548`. The main site is a
Preact SPA with no build step; the original single-file demo is kept as a reference.

## Run it

```bash
./start.sh        # starts the server in the background on http://localhost:4548
./stop.sh         # stops it
node server.js    # foreground (useful while debugging)
sudo systemctl restart sandui.service   # after changing server.js
```

The server has no dependencies. It listens on all interfaces (`HOST` env var,
default `0.0.0.0`). Change the port with `PORT=4549 ./start.sh`.

### Routes

| Route | What it serves |
| --- | --- |
| `/` | Preact SPA overview |
| `/demo` | Preact SPA overview |
| `/demo/{demoname}` | Preact SPA page, e.g. `/demo/components`, `/demo/example-buttons` |
| `/files/{filename}` | Raw source file, e.g. `/files/demo.html` |
| `/files/` | JSON index of every servable file |
| `/assets/{filename}` | Shared CSS/JS assets and SPA modules |
| `/api/ideas` | Ideas: GET, POST, PATCH (admin), DELETE |
| `/api/admin/status` | Admin claim and session status |
| `/api/admin/login` | Admin login, username `admin`, password `1112` |
| `/api/admin/logout` | End admin session |
| `/api/admin/ideas` | All ideas from every IP, admin session required |
| `/api/admin/bans` | Banned IPs: GET list, POST ban, DELETE unban (admin session) |
| `/health` | JSON health check |

`app.html` is the SPA shell. `/`, `/index.html`, `/app.html`, `/demo` and any
`/demo/{name}` all serve it, so deep links work on refresh. `/demo/assets/...`
still resolves to shared assets for legacy links.

Main SPA pages: `overview`, `devices`, `apps`, `account`, `primitives`,
`components`, `elements`, `everything`, `toolkit`, `examples`, `more-demos`,
`ideas`, `admin`, plus eight `demo-*` screens and five `example-*` focused
pages. `/demo/full` shows the original monolith as an SPA page;
`/files/demo.html` serves the raw file.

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
`/demo/everything` puts one instance of every element on a single page.

### User ideas and admin

`/demo/ideas` lets each IP submit up to 5 ideas of 400 characters each.
Signed-in admins have unlimited ideas and unlimited characters. The first IP
that successfully submits an idea becomes the recorded admin IP. Open
`/demo/admin` and sign in with username `admin` and password `1112` from any IP
to see every idea from every IP. Session cookies are HttpOnly, expire after 8
hours, and are held in memory only. They are not tied to an IP, so a changing
address does not log you out.

Ideas have a status shown on both ideas and admin pages:

| Status | Meaning |
| --- | --- |
| `submitted` | New idea, waiting for review |
| `demo` | A standalone demo was built for the idea |
| `implemented` | The user approved it and it was applied everywhere |

Most ideas get a demo first. Admin changes status with
`PATCH /api/ideas?id=...&ip=...` and a JSON body such as `{"status":"demo"}`.
Idea data lives in `data/ideas.json`; the claimed admin IP lives in
`data/admin.json`; banned IPs live in `data/bans.json`. All three files are
ignored by git.

### IP bans

The admin page has a ban manager. A banned IP gets HTTP 403 for every route,
including pages, assets, files and APIs, so it never sees the GUI. The check
covers both the socket address and `x-forwarded-for`, so header spoofing cannot
bypass a socket-level ban.

Repeated-word spam ideas are auto-banned at submission time. For example,
"Diamonds Diamonds Diamonds" is rejected and its IP is banned automatically.
Short ideas of fewer than three words are never auto-banned. Admin can unban an
IP from the ban manager or with
`DELETE /api/admin/bans?ip=...`.

Add `?raw=1` to a file URL to get `text/plain`, or `?download=1` on `/files/`
to force a download.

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
  elements.js          Expanded element library
  everything.js        One instance of every element
  toolkit.js           Snippet studio, token explorer and route probe
  examples.js          Focused example pages
  demos.js             Eight linked screen demos
  ideas-admin.js       Ideas and admin pages

demo.html              Original single-file demo (kept intact)
*.html                 Legacy split pages, still served raw under /files/
assets/styles.css      All sandUI CSS variables and utility classes
assets/tailwind.config.js  Tailwind CDN configuration
assets/core.js         Palettes, data models, toast/copy/palette generator
assets/shell.js        Shared header/sidebar/footer for legacy pages
assets/pages/*.js      Per-page interactions for legacy pages
server.js              Dependency-free static server and APIs
scripts/               Idea review, demo scaffold and sandUI toolkit CLI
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
