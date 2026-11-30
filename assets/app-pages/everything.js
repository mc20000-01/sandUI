/* A single-page index with exactly one instance of every sandUI element. */
import { h } from 'https://esm.sh/preact@10.26.4';
import { useState } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Link, Button, PillButton, Card, PageHead, SectionTitle,
  StatTile, StatusBadge, Switch, Progress, CodeBlock, EmptyState, useIcons
} from './shared.js';

function Specimen({ name, note, children }) {
  return html`
    <${Card} interactive class="h-full space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div><div class="text-[11px] uppercase tracking-wide font-mono theme-text-primary">${name}</div><p class="text-[10.5px] text-sand-muted mt-0.5">${note}</p></div>
        <${Icon} name="box" class="w-3.5 h-3.5 text-sand-muted" />
      </div>
      <div class="pt-1">${children}</div>
    <//>
  `;
}

function toast(message, accent) {
  if (window.showToast) window.showToast(message, accent || 'mint');
}

export function EverythingPage() {
  const [pill, setPill] = useState('List');
  const [toggle, setToggle] = useState(true);
  const [tab, setTab] = useState('Overview');
  const [popover, setPopover] = useState(false);
  const [modal, setModal] = useState(false);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(72);
  const [checked, setChecked] = useState(true);
  const [rating, setRating] = useState(4);
  const [page, setPage] = useState(2);
  const [expanded, setExpanded] = useState(false);

  useIcons([pill, toggle, tab, popover, modal, rating, expanded]);

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Element Index"
        title="Every Element"
        description="One instance of each sandUI building block, from buttons and inputs to overlays and feedback states. Start here when you need the shortest copyable example."
        icon="layout-grid"
      />

      <${Card} class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1"><div class="text-sm font-bold text-white">Gallery map</div><p class="text-xs text-sand-secondary">Each tile below holds one element type. No repeats.</p></div>
        <div class="flex flex-wrap gap-3 text-xs">
          <${Link} to="/demo/toolkit">Toolkit &rarr;</${Link}>
          <${Link} to="/demo/elements">Element library &rarr;</${Link}>
          <${Link} to="/demo/components">Full components &rarr;</${Link}>
        </div>
      <//>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        <${Specimen} name="Icon" note="Lucide glyph via the Icon component">
          <div class="flex items-center gap-3"><div class="sand-icon-box theme-icon-active"><${Icon} name="sparkles" class="w-4 h-4" /></div><span class="text-xs text-sand-secondary">sparkles</span></div>
        <//>

        <${Specimen} name="Button" note="Primary accent action">
          <${Button} accent=${true} onClick=${() => toast('Button pressed')}><${Icon} name="arrow-right" class="w-4 h-4" />Continue</${Button}>
        <//>

        <${Specimen} name="Pill button" note="Compact selected state">
          <${PillButton} active=${pill === 'List'} onClick=${() => { setPill('List'); toast('List selected', 'sky'); }}>List</${PillButton}>
        <//>

        <${Specimen} name="Link" note="In-site route navigation">
          <${Link} to="/demo/examples">Open examples hub &rarr;</${Link}>
        <//>

        <${Specimen} name="Card" note="Base surface with concentric radius">
          <div class="p-3 rounded-lg bg-black border border-sand-border text-xs text-sand-secondary">Nested content on the card surface.</div>
        <//>

        <${Specimen} name="Page head" note="Breadcrumb, title and description">
          <div class="space-y-1"><div class="text-[10px] text-sand-muted">Overview / Element index</div><div class="text-sm font-bold text-white">Page title</div><p class="text-[11px] text-sand-secondary">A short page summary.</p></div>
        <//>

        <${Specimen} name="Section title" note="Group heading with hint">
          <${SectionTitle} title="Section" hint="A short hint" icon="layers" />
        <//>

        <${Specimen} name="Stat tile" note="Label and value in a tile">
          <${StatTile} label="Elements" value="1 of each" icon="layout-grid" accent="petal" />
        <//>

        <${Specimen} name="Status badge" note="Idea pipeline state">
          <${StatusBadge} status="demo" />
        <//>

        <${Specimen} name="Switch" note="Binary setting">
          <div class="flex items-center gap-3"><${Switch} checked=${toggle} onChange=${setToggle} label="Enabled" /><span class="text-xs text-sand-secondary">${toggle ? 'On' : 'Off'}</span></div>
        <//>

        <${Specimen} name="Progress" note="Determinate bar">
          <${Progress} value=${range} label="Completion" />
        <//>

        <${Specimen} name="Code block" note="Copyable source text">
          <${CodeBlock} id="token" code="--theme-primary: var(--theme-primary);" />
        <//>

        <${Specimen} name="Empty state" note="No-content placeholder">
          <${EmptyState} title="No items" description="Nothing to show yet." />
        <//>

        <${Specimen} name="Text input" note="Single-line field">
          <input placeholder="Type a value" class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-xs text-white placeholder-sand-muted focus:outline-none focus:border-sand-borderHover" />
        <//>

        <${Specimen} name="Textarea" note="Multi-line field">
          <textarea rows="2" placeholder="Describe an idea" maxlength="400" class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-xs text-white placeholder-sand-muted focus:outline-none focus:border-sand-borderHover resize-y"></textarea>
        <//>

        <${Specimen} name="Select" note="Choice from a list">
          <select class="w-full bg-black border border-sand-border rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-sand-borderHover"><option>OLED black</option><option>Elevated graphite</option></select>
        <//>

        <${Specimen} name="Checkbox" note="Independent boolean choice">
          <label class="flex items-center gap-2 text-xs text-sand-secondary cursor-pointer"><input type="checkbox" class="sand-check" checked=${checked} onChange=${event => setChecked(event.currentTarget.checked)} />Notify me</label>
        <//>

        <${Specimen} name="Range" note="Continuous value control">
          <input type="range" min="0" max="100" value=${range} onInput=${event => setRange(Number(event.currentTarget.value))} class="sand-range" />
        <//>

        <${Specimen} name="Tabs" note="Switch between views">
          <div class="sand-tabs">${['Overview', 'Activity'].map(item => html`<button key=${item} class=${'sand-tab ' + (tab === item ? 'active' : '')} onClick=${() => setTab(item)}>${item}</button>`)}</div>
          <p class="text-[11px] text-sand-muted mt-2">${tab}</p>
        <//>

        <${Specimen} name="Chip" note="Small removable label">
          <span class="sand-chip sand-chip-accent">Petal<button class="sand-chip-remove" title="Remove chip" onClick=${() => toast('Chip removed', 'sky')}>x</button></span>
        <//>

        <${Specimen} name="Avatar" note="Identity with presence">
          <div class="flex items-center gap-3"><span class="sand-avatar sand-avatar-md theme-bg-primary">SU<span class="sand-presence online"></span></span><span class="text-xs text-sand-secondary">Online now</span></div>
        <//>

        <${Specimen} name="Divider" note="Horizontal separator">
          <div class="space-y-3"><div class="text-[11px] text-sand-muted">Above</div><div class="sand-divider"></div><div class="text-[11px] text-sand-muted">Below</div></div>
        <//>

        <${Specimen} name="Alert" note="Informational banner">
          <div class="sand-alert sand-alert-info"><span class="theme-text-primary">i</span><div><strong class="text-white text-xs">Palette applied</strong><p class="text-[11px] text-sand-secondary">Theme variables changed.</p></div></div>
        <//>

        <${Specimen} name="Skeleton" note="Loading placeholder">
          <div class="space-y-2"><div class="sand-skeleton h-3 w-3/5"></div><div class="sand-skeleton h-3 w-4/5"></div></div>
        <//>

        <${Specimen} name="Progress ring" note="Circular metric">
          <div class="sand-ring" style=${'--value:' + range}><span>${range}%</span></div>
        <//>

        <${Specimen} name="Spinner" note="Indeterminate activity">
          <div class="flex items-center gap-2"><span class="sand-spinner"></span><span class="text-xs text-sand-secondary">Loading</span></div>
        <//>

        <${Specimen} name="Tooltip" note="Hover or focus hint">
          <span class="sand-tooltip"><button class="sand-btn">Target</button><span class="sand-tooltip-content">A short explanation.</span></span>
        <//>

        <${Specimen} name="File tile" note="File row with source link">
          <div class="sand-file-tile"><div class="sand-icon-box lavender"><${Icon} name="file-code" class="w-4 h-4" /></div><div class="flex-1"><div class="text-xs font-semibold text-white">app.js</div><div class="text-[10.5px] text-sand-muted">SPA entry point</div></div></div>
        <//>

        <${Specimen} name="Keyboard key" note="Shortcut label">
          <div class="flex items-center gap-1.5"><span class="sand-kbd">Ctrl</span><span class="sand-kbd">K</span></div>
        <//>

        <${Specimen} name="Breadcrumb" note="Hierarchy path">
          <div class="flex items-center gap-2 text-[11px] text-sand-muted"><${Link} to="/">Overview</${Link}><span>/</span><span class="theme-text-primary">Index</span></div>
        <//>

        <${Specimen} name="Steps" note="Ordered progress">
          <div class="flex items-center gap-2"><span class="sand-step done">1</span><span class="w-6 h-px bg-sand-border"></span><span class="sand-step">2</span></div>
        <//>

        <${Specimen} name="Pagination" note="Move between pages">
          <div class="flex items-center gap-2"><button class="sand-btn sand-btn-sm" disabled=${page === 1} onClick=${() => setPage(page - 1)}>Prev</button><span class="text-[11px] font-mono text-sand-secondary">${page}/4</span><button class="sand-btn sand-btn-sm" disabled=${page === 4} onClick=${() => setPage(page + 1)}>Next</button></div>
        <//>

        <${Specimen} name="Popover" note="Small anchored menu">
          <div class="relative"><button class="sand-btn" onClick=${() => setPopover(!popover)}>Menu</button>${popover ? html`<div class="absolute left-0 z-20 mt-2 w-40 p-2 rounded-xl bg-sand-elevated border border-sand-border text-xs text-sand-secondary">Popover content</div>` : null}</div>
        <//>

        <${Specimen} name="Dialog trigger" note="Custom modal surface">
          <${Button} onClick=${() => setModal(true)}>Open dialog</${Button}>
        <//>

        <${Specimen} name="Toast trigger" note="Non-blocking notice">
          <${Button} onClick=${() => toast('Saved without leaving the page')}>Show toast</${Button}>
        <//>

        <${Specimen} name="Search field" note="Query with clear control">
          <div class="flex gap-2"><input value=${query} onInput=${event => setQuery(event.currentTarget.value)} placeholder="Search" class="flex-1 bg-black border border-sand-border rounded-xl px-3 py-2.5 text-xs text-white placeholder-sand-muted focus:outline-none focus:border-sand-borderHover" /><button class="sand-btn sand-btn-sm" onClick=${() => { setQuery(''); toast('Search cleared', 'sky'); }}>Clear</button></div>
        <//>

        <${Specimen} name="Notification dot" note="Unread indicator">
          <div class="flex items-center gap-2 text-xs text-sand-secondary"><span class="sand-notification-dot"></span>New activity</div>
        <//>

        <${Specimen} name="Rating" note="Star selection">
          <div class="flex gap-1">${[1, 2, 3, 4, 5].map(value => html`<button key=${value} title=${'Rate ' + value} onClick=${() => { setRating(value); toast('Rated ' + value, 'butter'); }}><${Icon} name="star" class=${'w-4 h-4 ' + (value <= rating ? 'theme-text-primary' : 'text-sand-muted')} /></button>`)}</div>
        <//>

        <${Specimen} name="Accordion" note="Expandable detail">
          <div class="rounded-xl bg-black border border-sand-border overflow-hidden"><button class="w-full text-left px-3 py-2 text-xs text-white flex items-center justify-between" onClick=${() => setExpanded(!expanded)}>Details<${Icon} name=${expanded ? 'chevron-up' : 'chevron-down'} class="w-3.5 h-3.5" /></button>${expanded ? html`<p class="px-3 pb-3 text-[11px] text-sand-secondary">Accordion body content.</p>` : null}</div>
        <//>

        <${Specimen} name="Timeline" note="Ordered events">
          <div class="space-y-2 text-[11px] text-sand-secondary"><div class="flex items-center gap-2"><span class="sand-notification-dot"></span>Submitted</div><div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-sand-muted"></span>Under review</div></div>
        <//>

        <${Specimen} name="Swatch" note="Theme token sample">
          <div class="flex items-center gap-3"><span class="w-10 h-10 rounded-xl border border-sand-border theme-bg-primary"></span><code class="text-[10.5px] font-mono text-sand-muted">--theme-primary</code></div>
        <//>

        <${Specimen} name="Media tile" note="Image placeholder">
          <div class="h-20 rounded-xl theme-card-gradient flex items-center justify-center"><${Icon} name="image" class="w-6 h-6" /></div>
        <//>

        <${Specimen} name="List row" note="Compact record">
          <div class="flex items-center gap-3 p-3 rounded-xl bg-black border border-sand-border"><span class="sand-avatar sand-avatar-sm sand-icon-box mint">MK</span><div class="flex-1"><div class="text-xs font-semibold text-white">Mint Kit</div><div class="text-[10.5px] text-sand-muted">Component review</div></div><span class="text-[10px] font-mono text-sand-muted">Now</span></div>
        <//>
      </div>

      ${modal ? html`
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick=${() => setModal(false)}>
          <div class="sand-card p-6 w-full max-w-sm space-y-4" onClick=${event => event.stopPropagation()}>
            <h2 class="text-lg font-bold text-white">Dialog surface</h2>
            <p class="text-xs text-sand-secondary">One modal instance, closed with a plain button or the backdrop.</p>
            <div class="flex justify-end"><${Button} accent=${true} onClick=${() => { setModal(false); toast('Dialog confirmed'); }}>Confirm</${Button}></div>
          </div>
        </div>
      ` : null}
    </div>
  `;
}
