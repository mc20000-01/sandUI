/* Admin Console concept for idea 1795994180991-7r54os.
   Self-contained demo: fake local data only. No API calls, no storage writes,
   no changes to the real admin page or any shared component. */
import { useState } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Card, Button, PillButton, StatTile, StatusBadge,
  PageHead, SectionTitle, EmptyState, useIcons
} from './shared.js';

const FILTERS = [
  { value: 'all', label: 'All ideas' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'demo', label: 'Demo made' },
  { value: 'implemented', label: 'Implemented' }
];

const ACTIONS = [
  { value: 'submitted', label: 'Approve', icon: 'check', verb: 'Approved idea', tone: 'neutral', title: 'Approve and keep in the submitted queue' },
  { value: 'demo', label: 'Demo', icon: 'sparkles', verb: 'Marked demo made', tone: 'info', title: 'Mark the idea as demo made' },
  { value: 'implemented', label: 'Implemented', icon: 'check', verb: 'Marked implemented', tone: 'success', title: 'Mark the idea as implemented' }
];

const TONES = {
  neutral: 'bg-sand-pill border border-sand-border text-sand-secondary',
  info: 'bg-[#bcd5ef]/15 text-[#bcd5ef]',
  success: 'bg-[#bcefd5]/15 text-[#bcefd5]',
  warning: 'bg-[#efdfbc]/15 text-[#efdfbc]',
  error: 'bg-[#c22887]/15 text-[#efbcd5]'
};

const DOTS = {
  neutral: 'bg-sand-borderHover',
  info: 'bg-[#bcd5ef]',
  success: 'bg-[#bcefd5]',
  warning: 'bg-[#efdfbc]',
  error: 'bg-[#efbcd5]'
};

const SEED_IDEAS = [
  { id: '1795994180991-7r54os', text: 'admin', ip: '192.0.2.31', chars: 5, status: 'implemented', createdAt: '2026-11-30T08:12:00Z' },
  { id: '1795998040912-ihvkdr', text: 'Grouped toolbars for every screen region', ip: '192.0.2.42', chars: 38, status: 'demo', createdAt: '2026-11-29T16:40:00Z' },
  { id: '1795991200044-ck92qp', text: 'Add an audit trail for admin status changes', ip: '192.0.2.58', chars: 39, status: 'submitted', createdAt: '2026-11-29T11:05:00Z' },
  { id: '1795987330128-mx41vb', text: 'Filter the review queue by status and IP', ip: '192.0.2.63', chars: 35, status: 'demo', createdAt: '2026-11-28T19:22:00Z' },
  { id: '1795981000442-pt77we', text: 'Show a reason when an IP is banned', ip: '192.0.2.77', chars: 31, status: 'submitted', createdAt: '2026-11-28T09:14:00Z' }
];

const SEED_BANS = [
  { id: 'seed-ban-1', ip: '192.0.2.99', reason: 'Repeated-word submissions', source: 'demo seed', createdAt: '2026-11-29T13:30:00Z' }
];

const SEED_AUDIT = [
  { id: 'seed-audit-1', time: '2026-11-30T08:12:00Z', action: 'Marked implemented', detail: 'admin', tone: 'success' },
  { id: 'seed-audit-2', time: '2026-11-29T16:40:00Z', action: 'Marked demo made', detail: 'Grouped toolbars for every screen region', tone: 'info' }
];

const SEED_SESSION = {
  user: 'demo-admin',
  role: 'reviewer (local)',
  token: 'demo-session-7r54os',
  since: '2026-11-30T08:00:00Z'
};

function when(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'just now' : date.toLocaleString();
}

function short(text) {
  const value = String(text == null ? '' : text);
  return value.length > 58 ? value.slice(0, 58).trimEnd() + '…' : value;
}

function entry(action, detail, tone) {
  return {
    id: 'audit-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
    time: new Date().toISOString(),
    action: action,
    detail: detail,
    tone: tone || 'neutral'
  };
}

function notify(message, color) {
  if (window.showToast) window.showToast(message, color);
}

export function Idea1795994180991Page() {
  const [ideas, setIdeas] = useState(() => SEED_IDEAS.map(item => Object.assign({}, item)));
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [bans, setBans] = useState(() => SEED_BANS.map(item => Object.assign({}, item)));
  const [banIp, setBanIp] = useState('');
  const [banReason, setBanReason] = useState('');
  const [audit, setAudit] = useState(() => SEED_AUDIT.map(item => Object.assign({}, item)));
  const [session, setSession] = useState(() => Object.assign({}, SEED_SESSION));

  /* Every local state change is reflected here so Lucide refreshes icons that
     Preact re-inserts after status, filter and form updates. */
  useIcons([ideas, filter, query, bans, banIp, banReason, audit, session]);

  const addAudit = (action, detail, tone) => {
    setAudit(previous => [entry(action, detail, tone), ...previous].slice(0, 12));
  };

  const changeStatus = (idea, nextStatus) => {
    if (!idea || idea.status === nextStatus) return;
    const action = ACTIONS.find(item => item.value === nextStatus) || ACTIONS[0];
    setIdeas(previous => previous.map(item => item.id === idea.id ? Object.assign({}, item, { status: nextStatus }) : item));
    addAudit(action.verb, short(idea.text) + ' / ' + idea.id, action.tone);
    notify('Demo only: ' + action.verb.toLowerCase(), 'mint');
  };

  const addBan = event => {
    event.preventDefault();
    const ip = banIp.trim();
    if (!ip) {
      notify('Enter an IP address for the demo', 'magenta');
      return;
    }
    const reason = banReason.trim() || 'No reason recorded';
    setBans(previous => [{
      id: 'ban-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      ip: ip,
      reason: reason,
      source: 'demo form',
      createdAt: new Date().toISOString()
    }, ...previous]);
    setBanIp('');
    setBanReason('');
    addAudit('Banned IP (demo)', ip + ' / ' + short(reason), 'warning');
    notify('Demo only: IP added to the local ban list', 'mint');
  };

  const refreshQueue = () => {
    setIdeas(previous => previous.map(item => Object.assign({}, item)));
    addAudit('Refreshed queue', 'Local demo data re-read', 'neutral');
    notify('Demo only: queue refreshed', 'sky');
  };

  const refreshSession = () => {
    setSession(previous => Object.assign({}, previous, {
      token: 'demo-' + Math.random().toString(36).slice(2, 10),
      since: new Date().toISOString()
    }));
    addAudit('Refreshed session', 'Local demo session token rotated', 'info');
    notify('Demo only: session token rotated', 'sky');
  };

  const resetDemo = () => {
    setIdeas(SEED_IDEAS.map(item => Object.assign({}, item)));
    setBans(SEED_BANS.map(item => Object.assign({}, item)));
    setFilter('all');
    setQuery('');
    setBanIp('');
    setBanReason('');
    setSession(Object.assign({}, SEED_SESSION));
    setAudit([entry('Demo reset', 'Local ideas, bans, filters and session restored', 'neutral')]);
    notify('Demo only: local data restored', 'sky');
  };

  const needle = query.trim().toLowerCase();
  const visibleIdeas = ideas.filter(idea => {
    const matchesStatus = filter === 'all' || idea.status === filter;
    const matchesQuery = !needle || (String(idea.text || '') + ' ' + String(idea.ip || '') + ' ' + String(idea.id || '')).toLowerCase().includes(needle);
    return matchesStatus && matchesQuery;
  });
  const count = status => ideas.filter(idea => idea.status === status).length;

  return html`
    <div class="space-y-6">
      <${PageHead}
        eyebrow="Idea 1795994180991-7r54os / Demo only"
        title="Admin Console concept"
        description="A page-local sketch of an idea review console: status tiles, a filterable queue, local ban reasons and an audit trail."
        icon="shield-check"
        breadcrumb=${[{ label: 'Ideas', to: '/demo/ideas' }, { label: 'Admin Console concept' }]}
      />

      <${Card} class="p-4 border border-sand-border space-y-3">
        <div class="flex items-start gap-3">
          <div class="sand-icon-box butter w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"><${Icon} name="info" class="w-4 h-4" /></div>
          <div class="min-w-0 space-y-1">
            <div class="text-sm font-bold text-white">Demo page only</div>
            <p class="text-[13px] text-sand-secondary leading-relaxed">
              This concept uses hard-coded local data and never calls an API or writes stored ideas. The real admin page, shared UI, navigation and global styles are unchanged.
            </p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[13px] font-mono text-sand-muted">route: /ideas/id1795994180991-7r54os</span>
          <${Button} size="sm" icon="rotate-ccw" onClick=${resetDemo}>Reset demo</${Button}>
        </div>
      <//>

      <div class="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <${StatTile} label="Ideas in queue" value=${ideas.length} icon="inbox" accent="petal" hint="local seed data" />
        <${StatTile} label="Submitted" value=${count('submitted')} icon="check" accent="butter" hint="awaiting review" />
        <${StatTile} label="Demo made" value=${count('demo')} icon="sparkles" accent="sky" hint="awaiting approval" />
        <${StatTile} label="Implemented" value=${count('implemented')} icon="shield-check" accent="mint" hint="local only" />
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">
        <div class="space-y-5 min-w-0">
          <${Card} class="p-5 space-y-4">
            <${SectionTitle}
              title="Idea queue"
              hint="Approve, mark a demo, or mark implemented. Changes stay in this page."
              icon="list-filter"
              action=${html`<${Button} size="sm" icon="refresh-cw" onClick=${refreshQueue}>Refresh queue</${Button}>`}
            />
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex flex-wrap gap-2">
                ${FILTERS.map(item => html`
                  <${PillButton} key=${item.value} active=${filter === item.value} onClick=${() => setFilter(item.value)} ariaLabel=${'Filter: ' + item.label}>${item.label}</${PillButton}>
                `)}
              </div>
              <label class="block relative w-full sm:max-w-xs">
                <${Icon} name="search" class="w-4 h-4 absolute left-3 top-3 text-sand-muted" />
                <input
                  type="search"
                  value=${query}
                  onInput=${event => setQuery(event.currentTarget.value)}
                  placeholder="Search text, IP or id"
                  aria-label="Search the demo idea queue"
                  class="w-full bg-black border border-sand-border rounded-xl pl-9 pr-3 py-2.5 text-[13px] text-white placeholder-sand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus:border-sand-borderHover transition"
                />
              </label>
            </div>
            <div class="text-[13px] font-mono text-sand-muted">showing ${visibleIdeas.length} of ${ideas.length} local ideas</div>
            ${visibleIdeas.length === 0
              ? html`<${EmptyState} title="No matching ideas" description="Try another status filter or search term." icon="search" />`
              : html`
                <div class="space-y-2">
                  ${visibleIdeas.map(idea => html`
                    <div key=${idea.id} class="p-4 rounded-xl bg-black border border-sand-border space-y-3">
                      <div class="flex flex-wrap items-start justify-between gap-2">
                        <div class="min-w-0 space-y-1">
                          <div class="text-[13px] font-mono text-sand-muted break-all">${idea.id}</div>
                          <p class="text-[13px] text-white leading-relaxed whitespace-pre-wrap break-words">${idea.text}</p>
                        </div>
                        <${StatusBadge} status=${idea.status} />
                      </div>
                      <div class="text-[13px] font-mono text-sand-muted break-all">${idea.ip} / ${idea.chars} chars / ${when(idea.createdAt)}</div>
                      <div class="flex flex-wrap gap-2">
                        ${ACTIONS.map(action => html`
                          <button
                            key=${action.value}
                            type="button"
                            title=${action.title}
                            aria-label=${action.label + ' ' + idea.id}
                            aria-pressed=${idea.status === action.value ? 'true' : 'false'}
                            onClick=${() => changeStatus(idea, action.value)}
                            class=${'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[13px] font-semibold transition cursor-pointer ' + (idea.status === action.value ? 'theme-chip border-transparent' : 'bg-black border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover')}
                          >
                            <${Icon} name=${action.icon} class="w-3.5 h-3.5" />
                            ${action.label}
                          </button>
                        `)}
                      </div>
                    </div>
                  `)}
                </div>
              `}
          <//>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Ban reason form" hint="Adds an entry to a page-local list. Nothing is banned for real." icon="ban" />
            <form onSubmit=${addBan} class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <label class="block space-y-1.5">
                <span class="text-[13px] text-sand-muted">IP address</span>
                <input
                  value=${banIp}
                  onInput=${event => setBanIp(event.currentTarget.value)}
                  placeholder="192.0.2.10"
                  aria-label="Demo IP address"
                  class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-sm text-white placeholder-sand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus:border-sand-borderHover transition"
                />
              </label>
              <label class="block space-y-1.5">
                <span class="text-[13px] text-sand-muted">Reason</span>
                <input
                  value=${banReason}
                  onInput=${event => setBanReason(event.currentTarget.value)}
                  placeholder="Spam submissions"
                  aria-label="Demo ban reason"
                  class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-sm text-white placeholder-sand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus:border-sand-borderHover transition"
                />
              </label>
              <${Button} accent=${true} type="submit" icon="check">Add ban</${Button}>
            </form>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[13px] font-mono px-2.5 py-1 rounded-full bg-sand-pill border border-sand-border text-sand-secondary">${bans.length} local ban${bans.length === 1 ? '' : 's'}</span>
              <span class="text-[13px] text-sand-muted">source: demo form</span>
            </div>
            ${bans.length === 0
              ? html`<${EmptyState} title="No local bans" description="Add a reason above to see it listed here." icon="ban" />`
              : html`
                <div class="space-y-2">
                  ${bans.map(ban => html`
                    <div key=${ban.id} class="p-4 rounded-xl bg-black border border-sand-border space-y-2">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-[13px] font-bold font-mono text-white break-all">${ban.ip}</span>
                        <span class="px-2.5 py-1 rounded-full bg-sand-pill border border-sand-border text-[13px] font-mono text-sand-secondary">${ban.source}</span>
                      </div>
                      <p class="text-[13px] text-sand-secondary leading-relaxed break-words">${ban.reason}</p>
                      <div class="text-[13px] font-mono text-sand-muted">${when(ban.createdAt)}</div>
                    </div>
                  `)}
                </div>
              `}
          <//>
        </div>

        <div class="space-y-5 min-w-0">
          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Local session" hint="A pretend session shown only on this demo page." icon="user" />
            <div class="space-y-3">
              <div class="p-3 rounded-xl bg-black border border-sand-border space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[13px] text-sand-muted">Signed in as</span>
                  <span class="text-[13px] font-semibold text-white">${session.user}</span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[13px] text-sand-muted">Role</span>
                  <span class="text-[13px] text-sand-secondary">${session.role}</span>
                </div>
                <div class="space-y-1">
                  <div class="text-[13px] text-sand-muted">Token</div>
                  <div class="text-[13px] font-mono text-white break-all">${session.token}</div>
                </div>
                <div class="text-[13px] font-mono text-sand-muted">since ${when(session.since)}</div>
              </div>
              <${Button} icon="refresh-cw" onClick=${refreshSession}>Rotate token</${Button}>
            </div>
          <//>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Audit trail" hint="Newest local change first. Kept to the last 12 entries." icon="history" />
            <div class="space-y-2">
              ${audit.length === 0
                ? html`<${EmptyState} title="No events yet" description="Status changes and local actions appear here." icon="history" />`
                : audit.map(item => html`
                  <div key=${item.id} class="p-3 rounded-xl bg-black border border-sand-border space-y-2">
                    <div class="flex items-start gap-2">
                      <span class=${'w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ' + (DOTS[item.tone] || DOTS.neutral)} aria-hidden="true"></span>
                      <div class="min-w-0 space-y-1">
                        <div class=${'inline-flex px-2 py-0.5 rounded-full text-[13px] font-semibold ' + (TONES[item.tone] || TONES.neutral)}>${item.action}</div>
                        <p class="text-[13px] text-sand-secondary leading-relaxed break-words">${item.detail}</p>
                      </div>
                    </div>
                    <div class="text-[13px] font-mono text-sand-muted">${when(item.time)}</div>
                  </div>
                `)}
            </div>
          <//>

          <${Card} class="p-5 space-y-3">
            <${SectionTitle} title="Scope" hint="What this page deliberately does not touch." icon="shield-check" />
            <div class="space-y-2 text-[13px] text-sand-secondary leading-relaxed">
              <div class="flex items-start gap-2"><${Icon} name="check" class="w-3.5 h-3.5 mt-0.5 theme-text-primary flex-shrink-0" /><span>No requests to ideas, admin or ban endpoints.</span></div>
              <div class="flex items-start gap-2"><${Icon} name="check" class="w-3.5 h-3.5 mt-0.5 theme-text-primary flex-shrink-0" /><span>No changes to shared navigation, styles or the real admin page.</span></div>
              <div class="flex items-start gap-2"><${Icon} name="chevron-right" class="w-3.5 h-3.5 mt-0.5 theme-text-primary flex-shrink-0" /><span>Refresh resets this view only; leave and return to start over.</span></div>
            </div>
          <//>
        </div>
      </div>
    </div>
  `;
}
