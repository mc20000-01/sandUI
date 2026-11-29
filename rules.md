# sandUI project rules

These rules apply to every file in this repository.

## Writing style

1. Never use emoji in source files, documentation, page copy, toast messages or commit messages. Use plain words instead.
2. Do not use `alert()`, `confirm()` or `prompt()`. Use `showToast(message, accent)` from `assets/core.js`.
3. Keep text in pages concise and literal. Prefer real labels over decorative symbols.
4. Use Lucide icons via `<i data-lucide="name" class="w-4 h-4"></i>` in legacy pages and the `Icon` component in Preact pages. Do not inline SVG markup in pages.

## Architecture

5. `demo.html` stays untouched as the original monolith reference. It is still readable at `/files/demo.html` and `/demo/full`.
6. The main experience is a Preact SPA mounted from `app.html`. No build step is used: Preact, hooks and htm load from esm.sh as ES modules.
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

## User ideas feature

18. A visitor may submit at most 5 ideas per IP address.
19. Each idea is at most 400 characters after trimming. Empty ideas are rejected.
20. Ideas are stored server-side in `data/ideas.json`, which is ignored by git.
21. The browser talks to `/api/ideas` with absolute paths so it works from `/` and every `/demo/{name}` route.
22. Render user-submitted text as text, never as HTML, to avoid injected markup.

## Idea status workflow

23. Every idea has a status: `submitted`, `demo` or `implemented`. New ideas start as `submitted`.
24. Most ideas get a standalone demo first. Tell users this on the ideas page and in the sidebar.
25. Only an admin may change a status, via `PATCH /api/ideas?id=...&ip=...` with body `{ "status": "demo" }`.
26. Show the status badge on the user ideas page and the admin ideas list. Add a status picker on the admin page.
27. Never implement an idea across the site before the user approves its demo.

## Admin access

28. The first IP that successfully submits an idea is claimed as the admin IP and stored in `data/admin.json`. If the file is missing, the server re-derives the claim from the earliest stored idea.
29. Login is `admin` / `1112` and works from any IP once the admin claim exists. The claimed IP records who earned admin but does not lock the login to that address.
30. A valid admin session bypasses both idea limits: unlimited ideas and unlimited characters per submission. The request body cap is raised to 2 MB for admins.
31. Admin sessions use an HttpOnly cookie `sandui_admin`, expire after 8 hours, and are held in memory only. Sessions are not bound to an IP so a changing address does not log the admin out.
32. Admin API routes are `GET /api/admin/status`, `POST /api/admin/login`, `POST /api/admin/logout` and `GET /api/admin/ideas`.
33. The admin page is reachable at `/demo/admin`. Render all idea text as text, never as HTML.

## Banned IP addresses

34. Bans are stored in `data/bans.json` with IP, reason, timestamp and source (`manual` or `auto`).
35. A banned IP receives HTTP 403 for every route: pages, assets, files, APIs and health. The block happens before any route handling, so the GUI is never served.
36. The ban check looks at both the socket address and `x-forwarded-for`, so spoofing the header cannot bypass a socket-level ban.
37. Repeated-word spam ideas are auto-banned. A submission with three or more of the same word making up most of the text triggers the ban, and the idea is rejected without being stored. Short ideas of fewer than three words are never auto-banned.
38. Admin routes are `GET /api/admin/bans`, `POST /api/admin/bans` with `{ip, reason}`, and `DELETE /api/admin/bans?ip=...`. All require an admin session.
39. The admin page has a ban manager with add and unban controls. Show bans to admins only.
40. Do not put real visitor IPs in committed files. `data/` is ignored by git.

## Server and repository

41. `server.js` has no third-party dependencies. Routes: `/`, `/demo/{name}`, `/files/{filename}`, `/assets/{filename}`, `/api/ideas`, `/api/admin`, `/health`.
42. `/`, `/index.html`, `/app.html` and every `/demo/{name}` serve `app.html`, the Preact SPA shell. `/demo/assets/...` still resolves to shared assets for legacy links.
43. The server runs as the enabled systemd unit `sandui.service` with `Restart=always`. Use `sudo systemctl restart sandui.service` after changing `server.js`.
44. Runtime files (`server.log`, `server.pid`, `data/`) are not committed.
45. The default branch is `main`. Commit with plain descriptive messages, no emoji.

## Idea review loop

46. Check submitted ideas regularly with `node scripts/review-ideas.js`. Use `--interval 300` to print a fresh snapshot every five minutes.
47. Review ideas one at a time. Ask the user about a specific idea before spending time on it. Do not auto-implement or poll for approval; wait for the user's signal to review an idea.
48. For an idea under review, build a small standalone demo first. The SPA renders any `/demo/idea-{slug}` route with the `IdeaDemoPage` scaffold until it is replaced.
49. Show the demo to the user and wait for an explicit yes or no. Do not implement the idea across the rest of the site before approval.
50. On yes, apply the idea everywhere it fits: shared components, styles, SPA pages and documentation. On no, leave the scaffolded demo out of navigation and record the decision in `rules.md` under "Reviewed ideas".
51. Record every approved or rejected idea in the "Reviewed ideas" list below with its title, date and outcome.
52. Mark an idea `demo` when its standalone demo exists and `implemented` only after the user approves and the change is applied everywhere.
53. If an idea needs extra context (new token names, new API routes, new limits), write that context into these rules before implementing it.

## Reviewed ideas

No ideas reviewed yet.
