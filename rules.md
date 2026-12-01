# sandUI project rules

These rules apply to every file in this repository.

## Writing style

1. Never use emoji in source files, documentation, page copy, toast messages or commit messages. Use plain words instead.
2. Do not use `alert()`, `confirm()` or `prompt()`. Use `showToast(message, accent)` from `assets/core.js`.
3. Keep text in pages concise and literal. Prefer real labels over decorative symbols.
4. Use Lucide icons via `<i data-lucide="name" class="w-4 h-4"></i>` in legacy pages and the `Icon` component in Preact pages. Do not inline SVG markup in pages.

## Architecture

5. `demo.html` stays untouched as the original monolith reference. It is still readable at `/files/demo.html` and `/demo/full`.
6. The main experience is a Preact SPA mounted from `app.html`. There is no runtime build step: Preact, hooks and htm load from esm.sh as ES modules. Tailwind is compiled ahead of time into the committed `assets/tailwind.generated.css`, and the embed is built into the committed `ui.js`. Run `npm run build` after changing styles or `assets/element-runtime.js`; pages must never load `cdn.tailwindcss.com`.
7. SPA entry point is `assets/app.js`. Page modules live in `assets/app-pages/`, with shared building blocks in `assets/app-pages/shared.js`.
8. Register every SPA route in `PAGES` and `ALIASES` in `assets/app.js`. Group it in `GROUPS` so the sidebar can find it.
9. Keep the shared header, sidebar and footer generated in `assets/app.js`. Do not duplicate navigation markup inside a page module.
10. Every new page module must link back to at least two sibling pages and to a hub (`/demo/examples` or `/demo/more-demos`). Pages should connect, not stand alone.
11. Use `useState` and `useEffect` from `https://esm.sh/preact@10.26.4/hooks`. They are not exported from the main Preact module.
12. Call `refreshIcons()` from `shared.js` (or `sandRefreshIcons()` from `core.js`) after adding Lucide icon elements dynamically.

## Components and theming

13. Use the sandUI classes from `assets/styles.css`: `sand-card`, `sand-card-interactive`, `sand-icon-box`, `sand-pill`, `sand-switch`, `theme-bg-primary`, `theme-text-primary`, `theme-dot-primary`, `theme-icon-active`, `theme-card-gradient`.
14. Use dynamic theme classes for anything that reacts to the palette switcher. Do not hard-code a single accent for active states.
15. Add `filterable-item` to demo cards so the component filter can find them.
16. Reuse the shared components (`Card`, `Button`, `PillButton`, `Switch`, `Progress`, `StatusBadge`, `StatTile`, `PageHead`, `SectionTitle`, `EmptyState`, `CodeBlock`) instead of repeating markup.
17. Outer card radius 12px, inner box radius 8px, button radius 8px. Keep nested corners concentric.

## Toolkit and elements

18. `/demo/toolkit` is the build companion. Keep the snippet studio, token explorer, palette presets, route probe and CLI reference working together.
19. `scripts/sandui-toolkit.js` is dependency free. Its commands are `help`, `doctor`, `routes`, `pages`, `snippets`, `snippet`, `palette`, `ideas`, `bans`, `ban`, `unban` and `new-page`.
20. The CLI reads local source files instead of duplicating the page registry or palette values. When routes or palettes change, CLI output must stay in step.
21. `new-page` scaffolds a SPA module, a raw HTML page and a legacy page script. It does not edit navigation; the caller must register and link the page.
22. New utility classes belong in `assets/styles.css`, use the `sand-` prefix and use theme variables wherever a palette applies.
23. `/demo/elements` holds expanded element examples. `/demo/everything` holds exactly one instance of every element type.
24. Every new element added to shared components or styles must be represented once on `/demo/everything` and at least once on `/demo/elements` or `/demo/components`.
25. A raw HTML mirror file must exist for every registered SPA page so `/files/{page}.html` and the route smoke tests stay valid.

## User ideas feature

26. A visitor may submit at most 5 ideas per IP address.
27. Each idea is at most 400 characters after trimming. Empty ideas are rejected.
28. Ideas are stored server-side in `data/ideas.json`, which is ignored by git.
29. The browser talks to `/api/ideas` with absolute paths so it works from `/` and every `/demo/{name}` route.
30. Render user-submitted text as text, never as HTML, to avoid injected markup.

## Idea status workflow

31. Every idea has a status: `submitted`, `demo` or `implemented`. New ideas start as `submitted`.
32. Most ideas get a standalone demo first. Tell users this on the ideas page and in the sidebar.
33. Only an admin may change a status, via `PATCH /api/ideas?id=...&ip=...` with body `{ "status": "demo" }`.
34. Show the status badge on the user ideas page and the admin ideas list. Add a status picker on the admin page.
35. Never implement an idea across the site before the user approves its demo.

## Admin access

36. The first IP that successfully submits an idea is claimed as the admin IP and stored in `data/admin.json`. If the file is missing, the server re-derives the claim from the earliest stored idea.
37. Login uses the username in `SANDUI_ADMIN_USER` (default `admin`) and the password digest in `SANDUI_ADMIN_PASSWORD` or `SANDUI_ADMIN_PASSWORD_SHA256`. Never hardcode a password in source, docs, service files or pages. Login works from any IP once the admin claim exists; the claimed IP records who earned admin but does not lock the login to that address.
38. A valid admin session bypasses both idea limits: unlimited ideas and unlimited characters per submission. The request body cap is raised to 2 MB for admins.
39. Admin sessions use an HttpOnly cookie `sandui_admin`, expire after 8 hours, and are held in memory only. Sessions are bound to the client IP; a changing address ends the session.
40. Admin API routes are `GET /api/admin/status`, `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/ideas` and the `/api/admin/bans` routes.
41. The admin page is reachable at `/demo/admin`. Render all idea text as text, never as HTML.

## Banned IP addresses

42. Bans are stored in `data/bans.json` with IP, reason, timestamp and source (`manual` or `auto`).
43. A banned IP receives HTTP 403 for every route: pages, assets, files, APIs and health. The block happens before any route handling, so the GUI is never served.
44. `x-forwarded-for` is honored only from addresses listed in `SANDUI_TRUST_PROXY`. The ban check covers both the socket address and forwarded candidates, and the socket IP remains a ban candidate even when trusted proxy headers are present.
45. Repeated-word spam ideas are auto-banned. A submission with three or more of the same word making up most of the text triggers the ban, and the idea is rejected without being stored. Short ideas of fewer than three words are never auto-banned.
46. Admin routes are `GET /api/admin/bans`, `POST /api/admin/bans` with `{ip, reason}`, and `DELETE /api/admin/bans?ip=...`. All require an admin session.
47. The admin page has a ban manager with add and unban controls. Show bans to admins only.
48. Do not put real visitor IPs in committed files. `data/` is ignored by git.

## Server and repository

49. `server.js` has no third-party dependencies. Routes: `/`, `/demo/{name}`, `/files/{filename}`, `/assets/{filename}`, `/api/ideas`, `/api/admin`, `/health`.
50. `/`, `/index.html`, `/app.html` and every `/demo/{name}` serve `app.html`, the Preact SPA shell. `/demo/assets/...` still resolves to shared assets for legacy links.
51. The server runs as the enabled systemd unit `sandui.service` with `Restart=always`. Use `sudo systemctl restart sandui.service` after changing `server.js`.
52. Runtime files (`server.log`, `server.pid`, `data/`) are not committed.
53. The default branch is `main`. Commit with plain descriptive messages, no emoji.

## Idea review loop

54. Check submitted ideas regularly with `node scripts/review-ideas.js`. Use `--interval 300` to print a fresh snapshot every five minutes.
55. Review ideas one at a time. Ask the user about a specific idea before spending time on it. Do not auto-implement or poll for approval; wait for the user's signal to review an idea.
56. For an idea under review, build a small standalone page at `/ideas/id<idea-id>` first. Use `node scripts/new-idea-demo.js <idea-id> "Idea Title"` to scaffold a page and register it in `assets/app-pages/idea-pages.js`. Unregistered ids render the generic `IdeaPage` scaffold.
57. Show the idea page to the user and wait for an explicit yes or no. Do not implement the idea across the rest of the site before approval; keep prototype code inside that page.
58. On yes, apply the idea everywhere it fits: shared components, styles, SPA pages and documentation. On no, leave the idea page out of navigation and record the decision in `rules.md` under "Reviewed ideas".
59. Record every approved or rejected idea in the "Reviewed ideas" list below with its title, date and outcome.
60. Mark an idea `demo` when its standalone demo exists and `implemented` only after the user approves and the change is applied everywhere.
61. If an idea needs extra context (new token names, new API routes, new limits), write that context into these rules before implementing it.

## Security and deployment configuration

62. Admin credentials come from the environment only. Prefer `SANDUI_ADMIN_PASSWORD_SHA256` for deployment; plain `SANDUI_ADMIN_PASSWORD` is accepted for local development.
63. Verify the username and password hash with `crypto.timingSafeEqual`. Log in with an HttpOnly, SameSite=Lax cookie; add Secure with `SANDUI_SECURE_COOKIES=1` or `NODE_ENV=production`.
64. Trust `x-forwarded-for` only from addresses listed in `SANDUI_TRUST_PROXY`. Otherwise use the socket address so a client cannot spoof its IP.
65. Throttle failed admin logins to five per 15 minutes per IP. Never reveal whether the username or password was the failing part.
66. The CLI reads `SANDUI_URL`, `SANDUI_ADMIN_USER` and `SANDUI_ADMIN_PASSWORD`. Admin CLI commands must fail with a clear message when no password is configured.

## Plain HTML element runtime

67. `assets/element-runtime.js` upgrades `<element data="type">text</element>`, `<sand-type>` and `[data-sand-element="type"]` into styled sandUI components.
68. Include `/assets/styles.css`, `/assets/core.js` and `/assets/element-runtime.js` once per page. Dynamic markup must be passed through `SandElements.upgrade(root)`.
69. `/demo/web-elements` is the authoritative workbench: it lists every type, supports markup editing and sanitizes user HTML before rendering.
70. The SPA preview removes script, event-handler and style attributes from authored markup. Keep that allowlist when adding renderers.
71. Every new runtime type needs a catalog entry, visual QA, theme support, keyboard access and a raw HTML mirror example.
72. Spinners expose ten named patterns through a `pattern` prop/attribute. Size, speed, reverse and color stay configurable in Preact, Studio, the HTML runtime and the raw mirrors.
73. Shared cards carry their own padding so galleries do not squeeze content. StatTiles use equal vertical and horizontal padding with no forced min-height; gallery previews keep a generous minimum area in all view modes.
74. Use picsum only for sample imagery placeholders: `https://picsum.photos/{width}/{height}` or square `https://picsum.photos/{width}`. Prefer explicit sizes that fit the layout, keep meaningful `alt` text (or `alt=""` only for decorative thumbnails adjacent to a text label), use `loading="lazy"` where sensible, and avoid inline styles that break the CSS scale checker. Do not replace Lucide icons or decorative CSS with images.
75. Fractional ratings use `splits` to define selectable pieces per star. Only safe numeric values `1`, `2`, or `4` are accepted; sanitizer/runtime validation must reject unsafe or non-numeric values. The plain HTML runtime `splits` attribute and Every Element selector must stay in sync with the Preact component.

## Spacing and radius scale

76. Spacing values for padding, margin, gap, inset and offsets use 0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80 or 96 px. Negative values are allowed only for resets and offsets.
77. Radius values use 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 24, 999 px or 50%/100%. Keep nested corners concentric: outer card radius must be at least as large as the inner box radius.
78. Prefer `var(--sand-space-*)` and `var(--sand-radius-*)` when a token exists. Run `python3 scripts/check-css-scale.py` before committing; it checks CSS declarations, inline styles and Tailwind utilities, and it intentionally skips `demo.html`.
79. Elements that wrap other elements use `--sand-space-card` (20px) for their base padding, matching `StatTile`. The checker requires that token on `.sand-card`, `.sand-stat-tile` and `.sand-gallery-card`; compact variants may override it deliberately.

## Testing

80. Run automated checks before reporting changes: JS syntax checks for edited JS files; `python3 -m py_compile scripts/check-css-scale.py && python3 scripts/check-css-scale.py`; `python3 scripts/check-css-scale.py --json` when machine-readable output is useful; `node --test tests/*.test.mjs`; `node scripts/sandui-toolkit.js routes`; `node scripts/sandui-toolkit.js doctor`; and `./test-routes.sh` against an isolated server.
81. Tests and smoke checks must use isolated `SANDUI_DATA_DIR` and never touch production data. Do not contact external production hosts during automated checks.

## Studio custom elements

82. Studio custom elements are authored with allowlisted markup, `{{prop}}` placeholders and prop defaults. They are stored in browser local storage under `sandui:studio:custom-elements`; never write them to server data or committed files.
83. A custom element may link to an idea id from `/api/ideas` or a pasted id. The linked idea appears on `/demo/ideas` and opens the element in Studio. Custom elements are prototypes only; rule 35 still applies.
84. Before saving a custom element, Studio must reject unsafe tags, event handlers, inline styles, `javascript:` URLs, inline SVG, emoji, missing alt text on images, links without `href`, off-scale spacing and radius values, and placeholder props without defaults. Warnings should nudge theme classes, accessible labels and unused props.
85. Custom element previews must sanitize resolved markup with `assets/element-sanitizer.js` before rendering. Generated code must keep the same safety checks.
86. New idea implementations live only on their `/ideas/id<idea-id>` page until approved. Do not add idea-specific code to shared pages, global styles or navigation during review.
87. `scripts/browser-check.mjs` is the full browser sweep. It must visit every SPA and raw HTML route, exercise every visible control once, write ASCII before/after frames, and fail on uncaught exceptions or arrow controls that stop showing an arrow glyph.
88. Idea pages at `/ideas/id<idea-id>` are public by exact link: anyone may read one idea and share it, but the per-IP list must not expose other submitters' ideas. The public endpoint is `GET /api/ideas/<idea-id>` and must never include the submitter IP.
89. An idea with a registered page must expose a direct link on the submitter's own idea list (`/demo/ideas` and `/ideas.html`) and in the admin all-ideas list. Do not link to demos that do not exist.

## Reviewed ideas

- Idea 3 — “add toolbars and different groups for things like sidebar topbar ect” — 2026-11-30 — Implemented as the isolated `/demo/idea-toolbars` demo only. Shared shell and navigation were not changed.
- Idea “admin” — 2026-11-30 — Page-local Admin Console concept at `/ideas/id1795994180991-7r54os`; fake local data only.
- Idea “Diamonds Diamonds Diamonds” — 2026-11-30 — Page-local diamond lattice demo at `/ideas/id1795996134547-9kqgaj`.
- Idea “make the elements, more elements, and components tabs one” — 2026-11-30 — Page-local Unified Library demo at `/ideas/id1796051910626-4826bf6c`.
- Idea “Studio color math and checked case file” — 2026-11-30 — Page-local Color Math & Rule Checker at `/ideas/id1796052005550-c50cb44c`.
