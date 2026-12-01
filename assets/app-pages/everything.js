/* Every Element gallery: one instance of each building block, with search,
   filters, three view modes, direct jump links and copy/Studio actions. */
import { useState, useRef } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Link, Button, PillButton, Card, PageHead, SectionTitle,
  StatTile, StatusBadge, Switch, Progress, Spinner, SPINNER_PATTERNS,
  CodeBlock, EmptyState, useIcons, useId
} from './shared.js';
import { useDialogFocus } from './overlay.js';
import { Rating } from './ui-kit.js';

function toast(message, accent) {
  if (window.showToast) window.showToast(message, accent || 'mint');
}

const formatRating = value => String(Number(Number(value).toFixed(2)));

function SpecimenCard({ item, view, onCopy }) {
  const compact = view === 'compact';
  const list = view === 'list';
  return html`
    <${Card}
      id=${'el-' + item.id}
      class=${'sand-gallery-card ' + (list ? 'sand-gallery-card--list ' : '') + (compact ? 'sand-gallery-card--compact ' : '')}
    >
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-2">
            <${Icon} name=${item.icon || 'box'} class="w-3.5 h-3.5 theme-text-primary" />
            <span class="text-[13px] uppercase tracking-wide font-mono theme-text-primary">${item.name}</span>
          </div>
          <p class="text-[13px] text-sand-secondary leading-relaxed">${item.note}</p>
        </div>
        <span class="text-[13px] uppercase tracking-wide font-mono text-sand-muted flex-shrink-0">${item.category}</span>
      </div>

      ${!compact ? html`
        <div class="sand-specimen-preview flex-1 flex items-center justify-center min-h-[104px] p-3 rounded-xl bg-black/40 border border-sand-border overflow-hidden">
          ${item.render()}
        </div>
      ` : null}

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-sand-border/70">
        <span class="text-[13px] font-mono text-sand-muted truncate max-w-[60%]" title=${item.props}>${item.props}</span>
        <div class="flex items-center gap-2">
          <button type="button" class="sand-code-action" aria-label=${'Copy ' + item.name + ' code'} onClick=${() => onCopy(item)}><${Icon} name="copy" class="w-3.5 h-3.5" />Copy</button>
          <${Link} to=${'/demo/studio?component=' + (item.studio || 'button')} class="sand-code-action" ariaLabel=${'Open ' + item.name + ' in Studio'}>Studio <${Icon} name="arrow-up-right" class="w-3 h-3" /></${Link}>
        </div>
      </div>
    </${Card}>
  `;
}

export function EverythingPage() {
  const [pill, setPill] = useState('List');
  const [toggle, setToggle] = useState(true);
  const [tab, setTab] = useState('Overview');
  const [popover, setPopover] = useState(false);
  const [modal, setModal] = useState(false);
  const dialogRef = useRef(null);
  const dialogId = useId('sand-gallery-dialog');
  useDialogFocus(modal, dialogRef, () => setModal(false));
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(72);
  const [checked, setChecked] = useState(true);
  const [rating, setRating] = useState(4);
  const [ratingSplits, setRatingSplits] = useState(2);
  const ratingSplitsId = useId('sand-rating-splits');
  const [page, setPage] = useState(2);
  const [expanded, setExpanded] = useState(false);
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('grid');
  const [spinnerPattern, setSpinnerPattern] = useState('orbit');
  const [segment, setSegment] = useState('Day');
  const [quantity, setQuantity] = useState(2);

  const galleryMap = html`
    <${Card} class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1"><div class="text-sm font-bold text-white">Gallery map</div><p class="text-[13px] text-sand-secondary">One instance of each catalogued building block. Filter, copy or open any specimen in Studio.</p></div>
      <div class="flex flex-wrap gap-3 text-[13px]">
        <${Link} to="/demo/toolkit">Toolkit &rarr;</${Link}>
        <${Link} to="/demo/elements">Element library &rarr;</${Link}>
        <${Link} to="/demo/components">Full components &rarr;</${Link}>
      </div>
    </${Card}>
  `;

  const elements = [
    {
      id: 'icon', name: 'Icon', category: 'Basics', icon: 'sparkles', studio: 'button', props: 'name, class',
      note: 'Lucide glyph rendered through the shared Icon component.',
      code: '<${Icon} name="sparkles" class="w-4 h-4 theme-text-primary" />',
      render: () => html`<div class="flex items-center gap-3"><div class="sand-icon-box theme-icon-active"><${Icon} name="sparkles" class="w-4 h-4" /></div><span class="text-[13px] text-sand-secondary">sparkles</span></div>`
    },
    {
      id: 'button', name: 'Button', category: 'Actions', icon: 'mouse-pointer-click', studio: 'button', props: 'variant, size, disabled, loading',
      note: 'Primary accent action with a non-blocking toast.',
      code: '<${Button} accent onClick=${save}>Continue</${Button}>',
      render: () => html`<${Button} variant="primary" onClick=${() => toast('Button pressed')}><${Icon} name="arrow-right" class="w-4 h-4" />Continue</${Button}>`
    },
    {
      id: 'pill-button', name: 'Pill button', category: 'Actions', icon: 'circle-dot', studio: 'pill', props: 'active, disabled',
      note: 'Compact selected state with a pressed indicator.',
      code: '<${PillButton} active=${active} onClick=${select}>List</${PillButton}>',
      render: () => html`<${PillButton} active=${pill === 'List'} onClick=${() => { setPill('List'); toast('List selected', 'sky'); }}>List</${PillButton}>`
    },
    {
      id: 'link', name: 'Link', category: 'Basics', icon: 'arrow-up-right', studio: 'card', props: 'to, external, class',
      note: 'In-site navigation handled by the SPA router.',
      code: '<${Link} to="/demo/examples">Open examples hub</${Link}>',
      render: () => html`<${Link} to="/demo/examples">Open examples hub &rarr;</${Link}>`
    },
    {
      id: 'card', name: 'Card', category: 'Layout', icon: 'square-dashed', studio: 'card', props: 'variant, interactive',
      note: 'Base surface with concentric radius and hover treatment.',
      code: '<${Card} interactive>...</${Card}>',
      render: () => html`<div class="p-3 rounded-lg bg-black border border-sand-border text-[13px] text-sand-secondary">Nested content on the card surface.</div>`
    },
    {
      id: 'page-head', name: 'Page head', category: 'Layout', icon: 'heading', studio: 'card', props: 'eyebrow, title, description',
      note: 'Breadcrumb, title and description in one block.',
      code: '<${PageHead} eyebrow="Index" title="Page title" description="Summary" />',
      render: () => html`<div class="space-y-1"><div class="text-[13px] text-sand-muted">Overview / Element index</div><div class="text-sm font-bold text-white">Page title</div><p class="text-[13px] text-sand-secondary">A short page summary.</p></div>`
    },
    {
      id: 'section-title', name: 'Section title', category: 'Layout', icon: 'layers', studio: 'card', props: 'title, hint, icon',
      note: 'Group heading with an optional hint and action.',
      code: '<${SectionTitle} title="Section" hint="A short hint" icon="layers" />',
      render: () => html`<${SectionTitle} title="Section" hint="A short hint" icon="layers" />`
    },
    {
      id: 'stat-tile', name: 'Stat tile', category: 'Data', icon: 'chart-no-axes-column-increasing', studio: 'card', props: 'label, value, icon, accent',
      note: 'Label and value in a compact metric tile.',
      code: () => '<${StatTile} label="Elements" value="' + elements.length + '" icon="layout-grid" />',
      render: () => html`<${StatTile} label="Elements" value=${elements.length} icon="layout-grid" accent="petal" />`
    },
    {
      id: 'status-badge', name: 'Status badge', category: 'Data', icon: 'badge-check', studio: 'badge', props: 'status, tone',
      note: 'Idea pipeline state with semantic tones.',
      code: '<${StatusBadge} status="demo" tone="info" />',
      render: () => html`<${StatusBadge} status="demo" />`
    },
    {
      id: 'switch', name: 'Switch', category: 'Forms', icon: 'toggle-right', studio: 'switch', props: 'checked, label, disabled',
      note: 'Binary setting with keyboard-accessible role.',
      code: '<${Switch} checked=${enabled} label="Enabled" onChange=${setEnabled} />',
      render: () => html`<div class="flex items-center gap-3"><${Switch} checked=${toggle} onChange=${setToggle} label="Enabled" /><span class="text-[13px] text-sand-secondary">${toggle ? 'On' : 'Off'}</span></div>`
    },
    {
      id: 'progress', name: 'Progress', category: 'Feedback', icon: 'chart-no-axes-column-increasing', studio: 'progress', props: 'value, label, variant',
      note: 'Determinate bar driven by a live range control.',
      code: '<${Progress} value=${value} label="Completion" />',
      render: () => html`<div class="w-full max-w-sm"><${Progress} value=${range} label="Completion" /></div>`
    },
    {
      id: 'code-block', name: 'Code block', category: 'Basics', icon: 'file-code-2', studio: 'button', props: 'code, filename, language',
      note: 'Copyable source text with a language label.',
      code: '<${CodeBlock} code="--theme-primary: var(--theme-primary);" />',
      render: () => html`<div class="w-full max-w-sm"><${CodeBlock} id="token" code="--theme-primary: var(--theme-primary);" /></div>`
    },
    {
      id: 'empty-state', name: 'Empty state', category: 'Feedback', icon: 'inbox', studio: 'card', props: 'title, description, icon',
      note: 'No-content placeholder with matching spacing.',
      code: '<${EmptyState} title="No items" description="Nothing to show yet." />',
      render: () => html`<${EmptyState} title="No items" description="Nothing to show yet." />`
    },
    {
      id: 'text-input', name: 'Text input', category: 'Forms', icon: 'text-cursor-input', studio: 'input', props: 'value, placeholder, disabled',
      note: 'Single-line field using the shared sand-input class.',
      code: '<input class="sand-input" value=${value} onInput=${handleInput} />',
      render: () => html`<input placeholder="Type a value" class="sand-input w-full max-w-xs" aria-label="Gallery text input" />`
    },
    {
      id: 'textarea', name: 'Textarea', category: 'Forms', icon: 'align-left', studio: 'input', props: 'rows, maxlength, value',
      note: 'Multi-line field for longer user content.',
      code: '<textarea class="sand-textarea" rows="3" maxlength="400" />',
      render: () => html`<textarea rows="2" placeholder="Describe an idea" maxlength="400" class="sand-textarea w-full max-w-xs" aria-label="Gallery textarea"></textarea>`
    },
    {
      id: 'select', name: 'Select', category: 'Forms', icon: 'list', studio: 'combobox', props: 'options, value',
      note: 'Choice from a short list of options.',
      code: '<select class="sand-select"><option>OLED black</option></select>',
      render: () => html`<select class="sand-select w-full max-w-xs" aria-label="Gallery select"><option>OLED black</option><option>Elevated graphite</option></select>`
    },
    {
      id: 'checkbox', name: 'Checkbox', category: 'Forms', icon: 'square-check', studio: 'switch', props: 'checked, label',
      note: 'Independent boolean choice with a native control.',
      code: '<input type="checkbox" checked=${checked} onChange=${toggle} />',
      render: () => html`<label class="flex items-center gap-2 text-[13px] text-sand-secondary cursor-pointer"><input type="checkbox" class="sand-check" checked=${checked} onChange=${event => setChecked(event.currentTarget.checked)} />Notify me</label>`
    },
    {
      id: 'range', name: 'Range', category: 'Forms', icon: 'sliders-horizontal', studio: 'progress', props: 'min, max, value',
      note: 'Continuous value control; drives the progress specimen.',
      code: '<input type="range" min="0" max="100" value=${value} />',
      render: () => html`<div class="w-full max-w-xs"><input type="range" min="0" max="100" value=${range} onInput=${event => setRange(Number(event.currentTarget.value))} class="sand-range w-full" aria-label="Gallery range" /></div>`
    },
    {
      id: 'tabs', name: 'Tabs', category: 'Actions', icon: 'panels-top-left', studio: 'button', props: 'items, value, onChange',
      note: 'Switch between two views without a page reload.',
      code: '<${Tabs} items=${items} value=${tab} onChange=${setTab} />',
      render: () => html`<div class="space-y-2"><div class="sand-tabs">${['Overview', 'Activity'].map(item => html`<button key=${item} class=${'sand-tab ' + (tab === item ? 'active' : '')} onClick=${() => setTab(item)}>${item}</button>`)}</div><p class="text-[13px] text-sand-muted">${tab}</p></div>`
    },
    {
      id: 'chip', name: 'Chip', category: 'Data', icon: 'tag', studio: 'pill', props: 'label, removable',
      note: 'Small removable label with an accent treatment.',
      code: '<span class="sand-chip sand-chip-accent">Petal</span>',
      render: () => html`<span class="sand-chip sand-chip-accent">Petal<button class="sand-chip-remove" title="Remove chip" aria-label="Remove chip" onClick=${() => toast('Chip removed', 'sky')}>x</button></span>`
    },
    {
      id: 'avatar', name: 'Avatar', category: 'Data', icon: 'user-round', studio: 'avatar', props: 'initials, size, presence',
      note: 'Identity marker with a presence dot.',
      code: '<span class="sand-avatar sand-avatar-md theme-bg-primary">SU</span>',
      render: () => html`<div class="flex items-center gap-3"><span class="sand-avatar sand-avatar-md theme-bg-primary">SU<span class="sand-presence online"></span></span><span class="text-[13px] text-sand-secondary">Online now</span></div>`
    },
    {
      id: 'divider', name: 'Divider', category: 'Layout', icon: 'minus', studio: 'card', props: 'orientation',
      note: 'Horizontal separator between content groups.',
      code: '<div class="sand-divider"></div>',
      render: () => html`<div class="space-y-3 w-full max-w-xs"><div class="text-[13px] text-sand-muted">Above</div><div class="sand-divider"></div><div class="text-[13px] text-sand-muted">Below</div></div>`
    },
    {
      id: 'alert', name: 'Alert', category: 'Feedback', icon: 'triangle-alert', studio: 'alert', props: 'title, body, tone',
      note: 'Informational banner for palette feedback.',
      code: '<${Alert} title="Palette applied" tone="info" />',
      render: () => html`<div class="sand-alert sand-alert-info w-full max-w-sm"><span class="theme-text-primary">i</span><div><strong class="text-white text-[13px]">Palette applied</strong><p class="text-[13px] text-sand-secondary">Theme variables changed.</p></div></div>`
    },
    {
      id: 'skeleton', name: 'Skeleton', category: 'Feedback', icon: 'loader-circle', studio: 'progress', props: 'width, height',
      note: 'Loading placeholder for text lines.',
      code: '<div class="sand-skeleton h-3 w-3/5"></div>',
      render: () => html`<div class="space-y-2 w-full max-w-xs"><div class="sand-skeleton h-3 w-3/5"></div><div class="sand-skeleton h-3 w-4/5"></div></div>`
    },
    {
      id: 'progress-ring', name: 'Progress ring', category: 'Feedback', icon: 'circle-dashed', studio: 'progress', props: '--value',
      note: 'Circular metric following the active theme.',
      code: '<div class="sand-ring" style="--value:72"><span>72%</span></div>',
      render: () => html`<div class="sand-ring" style=${'--value:' + range}><span>${range}%</span></div>`
    },
    {
      id: 'spinner', name: 'Spinner', category: 'Feedback', icon: 'loader', studio: 'spinner', props: 'pattern, size, speed, color',
      note: 'Ten animated patterns. Choose one below, then tune it in Studio.',
      code: '<${Spinner} pattern="' + spinnerPattern + '" size="lg" speed="fast" color="#efbcd5" />',
      render: () => html`
        <div class="flex flex-col items-center gap-4 w-full">
          <${Spinner} pattern=${spinnerPattern} size="lg" speed="fast" color="#efbcd5" label="Loading" />
          <div class="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Spinner pattern">
            ${SPINNER_PATTERNS.slice(0, 6).map(item => html`
              <button
                key=${item.value}
                type="button"
                class=${'sand-pill-button ' + (spinnerPattern === item.value ? 'active' : '')}
                aria-pressed=${spinnerPattern === item.value ? 'true' : 'false'}
                title=${item.description}
                onClick=${() => setSpinnerPattern(item.value)}
              >${item.value}</button>
            `)}
          </div>
        </div>
      `
    },
    {
      id: 'tooltip', name: 'Tooltip', category: 'Overlays', icon: 'message-circle', studio: 'card', props: 'content, label',
      note: 'Hover or focus hint attached to a target.',
      code: '<${Tooltip} content="A short explanation."><button>Target</button></${Tooltip}>',
      render: () => html`<span class="sand-tooltip"><button class="sand-btn">Target</button><span class="sand-tooltip-content">A short explanation.</span></span>`
    },
    {
      id: 'file-tile', name: 'File tile', category: 'Data', icon: 'file-code', studio: 'card', props: 'name, description',
      note: 'File row with an icon and source label.',
      code: '<div class="sand-file-tile">app.js</div>',
      render: () => html`<div class="sand-file-tile w-full max-w-sm"><div class="sand-icon-box lavender"><${Icon} name="file-code" class="w-4 h-4" /></div><div class="flex-1"><div class="text-[13px] font-semibold text-white">app.js</div><div class="text-[13px] text-sand-muted">SPA entry point</div></div></div>`
    },
    {
      id: 'keyboard-key', name: 'Keyboard key', category: 'Basics', icon: 'keyboard', studio: 'button', props: 'children',
      note: 'Shortcut label using the sand-kbd class.',
      code: '<span class="sand-kbd">Ctrl</span><span class="sand-kbd">K</span>',
      render: () => html`<div class="flex items-center gap-1.5"><span class="sand-kbd">Ctrl</span><span class="sand-kbd">K</span></div>`
    },
    {
      id: 'breadcrumb', name: 'Breadcrumb', category: 'Basics', icon: 'chevrons-right', studio: 'card', props: 'items',
      note: 'Hierarchy path with a current-page marker.',
      code: '<nav aria-label="Breadcrumb">Overview / Index</nav>',
      render: () => html`<div class="flex items-center gap-2 text-[13px] text-sand-muted"><${Link} to="/">Overview</${Link}><span>/</span><span class="theme-text-primary">Index</span></div>`
    },
    {
      id: 'steps', name: 'Steps', category: 'Actions', icon: 'list-ordered', studio: 'button', props: 'current, total',
      note: 'Ordered progress through a short workflow.',
      code: '<span class="sand-step done">1</span>',
      render: () => html`<div class="flex items-center gap-2"><span class="sand-step done">1</span><span class="w-6 h-px bg-sand-border"></span><span class="sand-step">2</span></div>`
    },
    {
      id: 'pagination', name: 'Pagination', category: 'Actions', icon: 'chevrons-left-right', studio: 'button', props: 'page, total',
      note: 'Move between pages with disabled end states.',
      code: '<button class="sand-btn sand-btn-sm" disabled=${atStart}>Prev</button>',
      render: () => html`<div class="flex items-center gap-2"><button class="sand-btn sand-btn-sm" disabled=${page === 1} onClick=${() => setPage(page - 1)}>Prev</button><span class="text-[13px] font-mono text-sand-secondary">${page}/4</span><button class="sand-btn sand-btn-sm" disabled=${page === 4} onClick=${() => setPage(page + 1)}>Next</button></div>`
    },
    {
      id: 'popover', name: 'Popover', category: 'Overlays', icon: 'panel-top', studio: 'card', props: 'open, anchor',
      note: 'Small anchored menu toggled in local state.',
      code: '<div class="relative"><button>Menu</button>${open ? panel : null}</div>',
      render: () => html`<div class="relative"><button class="sand-btn" onClick=${() => setPopover(!popover)}>Menu</button>${popover ? html`<div class="absolute left-0 z-20 mt-2 w-40 p-2 rounded-xl bg-sand-elevated border border-sand-border text-[13px] text-sand-secondary">Popover content</div>` : null}</div>`
    },
    {
      id: 'dialog', name: 'Dialog trigger', category: 'Overlays', icon: 'app-window', studio: 'card', props: 'open, title',
      note: 'Custom modal surface with a backdrop close.',
      code: '<${Modal} open=${open} title="Dialog surface">...</${Modal}>',
      render: () => html`<${Button} onClick=${() => setModal(true)}>Open dialog</${Button}>`
    },
    {
      id: 'toast', name: 'Toast trigger', category: 'Feedback', icon: 'bell-ring', studio: 'button', props: 'message, accent',
      note: 'Non-blocking notice through showToast.',
      code: 'window.showToast("Saved without leaving the page", "mint")',
      render: () => html`<${Button} onClick=${() => toast('Saved without leaving the page')}>Show toast</${Button}>`
    },
    {
      id: 'search-field', name: 'Search field', category: 'Forms', icon: 'search', studio: 'input', props: 'value, placeholder',
      note: 'Query input with a clear control.',
      code: '<input value=${query} placeholder="Search" onInput=${handleSearch} />',
      render: () => html`<div class="flex gap-2 w-full max-w-sm"><input value=${query} onInput=${event => setQuery(event.currentTarget.value)} placeholder="Search" class="sand-input flex-1" aria-label="Gallery search" /><button class="sand-btn sand-btn-sm" onClick=${() => { setQuery(''); toast('Search cleared', 'sky'); }}>Clear</button></div>`
    },
    {
      id: 'notification-dot', name: 'Notification dot', category: 'Feedback', icon: 'circle', studio: 'badge', props: 'count',
      note: 'Unread indicator for activity feeds.',
      code: '<span class="sand-notification-dot"></span>',
      render: () => html`<div class="flex items-center gap-2 text-[13px] text-sand-secondary"><span class="sand-notification-dot"></span>New activity</div>`
    },
    {
      id: 'rating', name: 'Rating', category: 'Actions', icon: 'star', studio: 'button', props: 'value, max, splits',
      note: 'Star selection with live feedback and selectable split steps.',
      code: () => '<${Rating} value={' + formatRating(rating) + '} max={5} splits={' + ratingSplits + '} onChange={setRating} />',
      render: () => html`
        <div class="w-full max-w-sm space-y-2">
          <${Rating}
            value=${rating}
            max=${5}
            splits=${ratingSplits}
            label="Rating"
            onChange=${next => { setRating(next); toast('Rated ' + formatRating(next), 'butter'); }}
          />
          <div class="flex flex-wrap items-center gap-2 text-[13px] text-sand-secondary">
            <label for=${ratingSplitsId}>Star splits</label>
            <select
              id=${ratingSplitsId}
              value=${ratingSplits}
              class="bg-black border border-sand-border rounded-lg px-2 py-1 text-[13px] text-white"
              onChange=${event => {
                const parts = Number(event.currentTarget.value);
                setRatingSplits(parts);
                setRating(Math.round(rating * parts) / parts);
              }}
            >
              <option value="1">Whole</option>
              <option value="2">Halves</option>
              <option value="4">Quarters</option>
            </select>
          </div>
        </div>
      `
    },
    {
      id: 'accordion', name: 'Accordion', category: 'Actions', icon: 'chevrons-up-down', studio: 'card', props: 'open, title',
      note: 'Expandable detail panel.',
      code: '<button aria-expanded=${open}>Details</button>',
      render: () => html`<div class="rounded-xl bg-black border border-sand-border overflow-hidden w-full max-w-sm"><button type="button" class="w-full text-left px-3 py-2 text-[13px] text-white flex items-center justify-between" aria-expanded=${expanded} onClick=${() => setExpanded(!expanded)}>Details<${Icon} name=${expanded ? 'chevron-up' : 'chevron-down'} class="w-3.5 h-3.5" /></button>${expanded ? html`<p class="px-3 pb-3 text-[13px] text-sand-secondary">Accordion body content.</p>` : null}</div>`
    },
    {
      id: 'timeline', name: 'Timeline', category: 'Data', icon: 'git-commit-horizontal', studio: 'card', props: 'events',
      note: 'Ordered events with status dots.',
      code: '<div class="sand-timeline">...</div>',
      render: () => html`<div class="space-y-2 text-[13px] text-sand-secondary w-full max-w-xs"><div class="flex items-center gap-2"><span class="sand-notification-dot"></span>Submitted</div><div class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-sand-muted"></span>Under review</div></div>`
    },
    {
      id: 'swatch', name: 'Swatch', category: 'Data', icon: 'palette', studio: 'color', props: 'token, color',
      note: 'Theme token sample using the active palette.',
      code: '<span style="background:var(--theme-primary)"></span>',
      render: () => html`<div class="flex items-center gap-3"><span class="w-10 h-10 rounded-xl border border-sand-border theme-bg-primary"></span><code class="text-[13px] font-mono text-sand-muted">--theme-primary</code></div>`
    },
    {
      id: 'media-tile', name: 'Media tile', category: 'Data', icon: 'image', studio: 'card', props: 'source, ratio',
      note: 'Gradient image placeholder for media grids.',
      code: '<div class="theme-card-gradient h-20 rounded-xl"></div>',
      render: () => html`<div class="h-20 w-full max-w-xs rounded-xl theme-card-gradient flex items-center justify-center"><${Icon} name="image" class="w-6 h-6" /></div>`
    },
    {
      id: 'list-row', name: 'List row', category: 'Data', icon: 'list', studio: 'datatable', props: 'avatar, title, meta',
      note: 'Compact record for dense lists and feeds.',
      code: '<div class="sand-file-tile">Mint Kit</div>',
      render: () => html`<div class="flex items-center gap-3 p-3 rounded-xl bg-black border border-sand-border w-full max-w-sm"><span class="sand-avatar sand-avatar-sm sand-icon-box mint">MK</span><div class="flex-1"><div class="text-[13px] font-semibold text-white">Mint Kit</div><div class="text-[13px] text-sand-muted">Component review</div></div><span class="text-[13px] font-mono text-sand-muted">Now</span></div>`
    },
    {
      id: 'topbar', name: 'Top bar', category: 'Navigation', icon: 'panel-top', studio: 'card', props: 'brand, links, actions',
      note: 'Compact application bar with brand, links and an action slot.',
      code: '<header class="sand-app-bar">...</header>',
      render: () => html`<div class="w-full max-w-sm flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-sand-elevated border border-sand-border"><span class="flex items-center gap-2 text-[13px] font-semibold text-white"><span class="w-6 h-6 rounded-lg theme-bg-primary flex items-center justify-center"><${Icon} name="layers" class="w-3.5 h-3.5" /></span>sandUI</span><span class="flex items-center gap-3 text-[13px] text-sand-secondary"><span class="theme-text-primary">Home</span><span>Docs</span></span></div>`
    },
    {
      id: 'sidebar-item', name: 'Sidebar item', category: 'Navigation', icon: 'panel-left', studio: 'card', props: 'icon, label, active',
      note: 'Navigation row with an icon and an optional active state.',
      code: '<a class="sand-pill active" href="/">Overview</a>',
      render: () => html`<div class="w-full max-w-[220px] space-y-1"><div class="sand-pill active w-full"><${Icon} name="compass" class="w-4 h-4" /><span>Overview</span></div><div class="sand-pill w-full"><${Icon} name="server" class="w-4 h-4" /><span>Devices</span></div></div>`
    },
    {
      id: 'skip-link', name: 'Skip link', category: 'Navigation', icon: 'arrow-down', studio: 'button', props: 'href, label',
      note: 'Keyboard-first jump straight to the main content.',
      code: '<a class="sand-skip-link" href="#main">Skip to content</a>',
      render: () => html`<a href="#el-topbar" class="inline-flex items-center gap-2 px-3 py-2 rounded-lg theme-bg-primary text-[13px] font-semibold" onClick=${event => event.preventDefault()}>Skip to content<${Icon} name="arrow-down" class="w-3.5 h-3.5" /></a>`
    },
    {
      id: 'overflow-menu', name: 'Overflow menu', category: 'Navigation', icon: 'ellipsis', studio: 'card', props: 'items, open',
      note: 'Anchored action menu for a compact toolbar.',
      code: '<button aria-haspopup="menu">Actions</button><div role="menu">...</div>',
      render: () => html`<div class="relative w-full max-w-[190px]"><button type="button" class="sand-btn w-full justify-between" aria-haspopup="menu" aria-expanded="true">Actions<${Icon} name="chevron-down" class="w-3.5 h-3.5" /></button><div class="sand-popover-panel w-full" role="menu">${[['pencil', 'Edit'], ['copy', 'Duplicate'], ['archive', 'Archive']].map(([icon, label]) => html`<button key=${label} type="button" role="menuitem" class="sand-option-row"><${Icon} name=${icon} class="w-3.5 h-3.5" />${label}</button>`)}</div></div>`
    },
    {
      id: 'segmented-control', name: 'Segmented control', category: 'Navigation', icon: 'columns-3', studio: 'button', props: 'items, value, onChange',
      note: 'Mutually exclusive views inside one rounded track.',
      code: '<div role="group">${items.map(item => <PillButton active={...}>...</PillButton>)}</div>',
      render: () => html`<div class="inline-flex gap-1 p-1 rounded-xl bg-sand-elevated border border-sand-border" role="group" aria-label="Time range">${['Day', 'Week', 'Month'].map(item => html`<${PillButton} key=${item} active=${segment === item} onClick=${() => setSegment(item)}>${item}<//>`)}</div>`
    },
    {
      id: 'password-field', name: 'Password field', category: 'Forms', icon: 'lock', studio: 'input', props: 'value, reveal',
      note: 'Masked input with a reveal control.',
      code: '<input type="password" class="sand-input" />',
      render: () => html`<div class="w-full max-w-xs space-y-1.5"><label class="sand-field-label" for="gal-password">Password</label><div class="relative"><input id="gal-password" type="password" value="sandui-demo" class="sand-input pr-10" aria-label="Password" /><button type="button" class="absolute right-2 top-2.5 text-sand-secondary" aria-label="Show password"><${Icon} name="eye" class="w-4 h-4" /></button></div></div>`
    },
    {
      id: 'number-field', name: 'Number field', category: 'Forms', icon: 'hash', studio: 'input', props: 'min, max, step, value',
      note: 'Numeric input with native step bounds.',
      code: '<input type="number" min="1" max="32" class="sand-input" />',
      render: () => html`<label class="block w-full max-w-xs space-y-1.5"><span class="sand-field-label">Worker threads</span><input type="number" min="1" max="32" value="8" class="sand-input" aria-label="Worker threads" /></label>`
    },
    {
      id: 'email-field', name: 'Email field', category: 'Forms', icon: 'mail', studio: 'input', props: 'value, required',
      note: 'Single-line address field with browser validation.',
      code: '<input type="email" class="sand-input" />',
      render: () => html`<label class="block w-full max-w-xs space-y-1.5"><span class="sand-field-label">Operator email</span><input type="email" value="operator@sandui.dev" class="sand-input" aria-label="Operator email" /></label>`
    },
    {
      id: 'date-field', name: 'Date field', category: 'Forms', icon: 'calendar-days', studio: 'input', props: 'value, min, max',
      note: 'Native date selection with a consistent surface.',
      code: '<input type="date" class="sand-input" />',
      render: () => html`<label class="block w-full max-w-xs space-y-1.5"><span class="sand-field-label">Review date</span><input type="date" value="2026-11-30" class="sand-input" aria-label="Review date" /></label>`
    },
    {
      id: 'color-picker', name: 'Color picker', category: 'Forms', icon: 'pipette', studio: 'color', props: 'value, onChange',
      note: 'Native color input paired with its hex value.',
      code: '<input type="color" value="#bcefd5" />',
      render: () => html`<div class="flex items-center gap-3"><input type="color" value="#bcefd5" class="w-12 h-10 rounded-lg bg-transparent border border-sand-border cursor-pointer" aria-label="Accent color" /><code class="text-[13px] font-mono text-sand-secondary">#bcefd5</code></div>`
    },
    {
      id: 'file-upload', name: 'File upload', category: 'Forms', icon: 'upload', studio: 'card', props: 'accept, maxSize, multiple',
      note: 'Dashed drop zone with a click and drag target.',
      code: '<div class="sand-upload-zone">Drop a file</div>',
      render: () => html`<div class="sand-upload-zone w-full max-w-xs"><${Icon} name="upload" class="w-5 h-5 mx-auto theme-text-primary" /><div class="text-[13px] font-semibold text-white mt-2">Drop a file</div><p class="text-[13px] text-sand-secondary">PNG, SVG or JSON up to 2 MB.</p></div>`
    },
    {
      id: 'combobox', name: 'Combobox', category: 'Forms', icon: 'chevrons-up-down', studio: 'combobox', props: 'value, options, open',
      note: 'Editable field with an anchored option list.',
      code: '<div class="sand-combobox"><input class="sand-input" /><div class="sand-popover-panel">...</div></div>',
      render: () => html`<div class="relative w-full max-w-xs"><input value="Powder Sky" readOnly=${true} class="sand-input" aria-label="Palette" /><div class="sand-popover-panel w-full">${['Petal', 'Mint', 'Sky'].map(item => html`<button key=${item} type="button" class="sand-option-row"><${Icon} name="check" class="w-3.5 h-3.5" />${item}</button>`)}</div></div>`
    },
    {
      id: 'radio-group', name: 'Radio group', category: 'Forms', icon: 'circle-dot', studio: 'switch', props: 'name, options, value',
      note: 'Single choice from a small visible set.',
      code: '<input type="radio" name="mode" checked={value === option} />',
      render: () => html`<div class="space-y-2 text-[13px] text-sand-secondary">${['Light', 'Dark', 'System'].map((item, index) => html`<label key=${item} class="flex items-center gap-2 cursor-pointer"><input type="radio" name="gallery-mode" class="sand-check" checked=${index === 1} onChange=${() => {}} />${item}</label>`)}</div>`
    },
    {
      id: 'tag-input', name: 'Tag input', category: 'Forms', icon: 'tags', studio: 'input', props: 'tags, placeholder',
      note: 'Chips and free text in one field.',
      code: '<div class="sand-input"><span class="sand-chip">Petal</span><input /></div>',
      render: () => html`<div class="sand-input flex flex-wrap items-center gap-1.5 w-full max-w-xs"><span class="sand-chip sand-chip-accent">Petal<button type="button" class="sand-chip-remove" aria-label="Remove Petal tag">x</button></span><span class="sand-chip">Mint</span><input class="bg-transparent border-0 outline-none flex-1 min-w-[64px] text-[13px] text-white" placeholder="Add tag" aria-label="Add tag" /></div>`
    },
    {
      id: 'data-table', name: 'Data table', category: 'Data', icon: 'table-2', studio: 'datatable', props: 'columns, rows, sortable',
      note: 'Compact grid with status cells.',
      code: '<div class="sand-table-wrap"><table class="sand-table">...</table></div>',
      render: () => html`<div class="sand-table-wrap w-full max-w-sm"><table class="sand-table min-w-0"><thead><tr><th>Node</th><th>Status</th></tr></thead><tbody><tr><td class="font-mono text-white">originOS-01</td><td><${StatusBadge} status="implemented" /></td></tr><tr><td class="font-mono text-white">originOS-02</td><td><${StatusBadge} status="demo" /></td></tr></tbody></table></div>`
    },
    {
      id: 'sort-header', name: 'Sortable header', category: 'Data', icon: 'arrow-up-down', studio: 'datatable', props: 'label, direction',
      note: 'Column header that exposes the sort direction.',
      code: '<button class="sand-table-sort" aria-sort="ascending">Latency</button>',
      render: () => html`<table class="w-full max-w-[240px] text-[13px]"><thead><tr><th class="text-left text-sand-secondary font-medium"><button type="button" class="inline-flex items-center gap-1">Latency<${Icon} name="arrow-up" class="w-3 h-3 theme-text-primary" /></button></th></tr></thead><tbody><tr class="border-t border-sand-border"><td class="py-2 font-mono text-white">11.4ms</td></tr><tr class="border-t border-sand-border"><td class="py-2 font-mono text-white">18.2ms</td></tr></tbody></table>`
    },
    {
      id: 'description-list', name: 'Description list', category: 'Data', icon: 'list', studio: 'card', props: 'terms, details',
      note: 'Label and value pairs for settings summaries.',
      code: '<dl><dt>Plan</dt><dd>Studio</dd></dl>',
      render: () => html`<dl class="w-full max-w-xs space-y-2 text-[13px]">${[['Plan', 'Studio'], ['Region', 'Local'], ['Seats', '4']].map(([term, detail]) => html`<div key=${term} class="flex justify-between gap-4 border-b border-sand-border pb-2"><dt class="text-sand-secondary">${term}</dt><dd class="text-white">${detail}</dd></div>`)}</dl>`
    },
    {
      id: 'badge-count', name: 'Count badge', category: 'Data', icon: 'bell', studio: 'badge', props: 'count, max',
      note: 'Small numeric badge attached to an icon action.',
      code: '<span class="sand-badge-count">3</span>',
      render: () => html`<button type="button" class="relative sand-btn w-11 h-11" aria-label="Notifications, 3 unread" onClick=${() => toast('3 unread notifications', 'sky')}><${Icon} name="bell" class="w-4 h-4" /><span class="absolute -right-1 -top-1 min-w-[17px] h-[17px] px-1 rounded-full theme-bg-primary text-[13px] font-bold flex items-center justify-center">3</span></button>`
    },
    {
      id: 'gauge', name: 'Gauge', category: 'Data', icon: 'gauge', studio: 'progress', props: 'value, label',
      note: 'Circular percentage that follows the palette.',
      code: '<div class="sand-ring" style="--value:64"><span>64%</span></div>',
      render: () => html`<div class="sand-ring" style=${'--value:64'}><span>64%</span></div>`
    },
    {
      id: 'sparkline', name: 'Sparkline', category: 'Data', icon: 'activity', studio: 'progress', props: 'values, height',
      note: 'Tiny trend strip for dense metrics.',
      code: '<div class="sand-sparkline">...</div>',
      render: () => html`<div class="flex items-end gap-1 h-16 w-full max-w-[220px] theme-text-primary" role="img" aria-label="Latency sparkline">${[30, 52, 44, 70, 58, 86, 64].map((height, index) => html`<span key=${index} class="flex-1 rounded-t bg-current" style=${'height:' + height + '%'}></span>`)}</div>`
    },
    {
      id: 'bar-chart', name: 'Bar chart', category: 'Data', icon: 'bar-chart-3', studio: 'progress', props: 'series, labels',
      note: 'Pure CSS bars without a chart dependency.',
      code: '<div class="sand-bar-chart">...</div>',
      render: () => html`<div class="flex items-end gap-2 h-20 w-full max-w-[220px] theme-text-primary" role="img" aria-label="Weekly throughput bar chart">${[38, 64, 50, 82, 58, 90].map((height, index) => html`<span key=${index} class="flex-1 rounded-t bg-current opacity-80" style=${'height:' + height + '%'}></span>`)}</div>`
    },
    {
      id: 'heatmap', name: 'Heatmap', category: 'Data', icon: 'grid-3x3', studio: 'progress', props: 'cells, intensity',
      note: 'Density grid for activity over time.',
      code: '<div class="sand-heatmap">...</div>',
      render: () => html`<div class="grid grid-cols-7 gap-1 w-full max-w-[168px] theme-text-primary" role="img" aria-label="Activity heatmap">${Array.from({ length: 28 }).map((_, index) => html`<span key=${index} class=${'h-4 rounded-sm bg-current ' + ['opacity-20', 'opacity-40', 'opacity-70'][index % 3]}></span>`)}</div>`
    },
    {
      id: 'tree-view', name: 'Tree view', category: 'Data', icon: 'list-tree', studio: 'datatable', props: 'nodes, expanded',
      note: 'Nested file or category hierarchy.',
      code: '<div class="sand-tree-node">src</div>',
      render: () => html`<div class="w-full max-w-[230px] space-y-0.5 text-[13px]"><div class="sand-tree-node"><${Icon} name="chevron-down" class="w-3 h-3" />src</div><div class="sand-tree-node pl-5"><${Icon} name="folder" class="w-3.5 h-3.5 theme-text-primary" />app-pages</div><div class="sand-tree-node pl-9"><${Icon} name="file-code" class="w-3.5 h-3.5" />shared.js</div></div>`
    },
    {
      id: 'json-view', name: 'JSON viewer', category: 'Data', icon: 'braces', studio: 'card', props: 'value, collapsed',
      note: 'Monospace JSON with token colors.',
      code: '<pre class="sand-code-block">{}</pre>',
      render: () => html`<pre class="sand-code-block w-full max-w-[240px] text-[13px] font-mono leading-relaxed"><span class="text-sand-muted">{</span>\n  <span class="theme-text-primary">"primary"</span>: <span class="text-[#bcefd5]">"#efbcd5"</span>,\n  <span class="theme-text-primary">"radius"</span>: <span class="text-[#bcd5ef]">12</span>\n<span class="text-sand-muted">}</span></pre>`
    },
    {
      id: 'code-diff', name: 'Code diff', category: 'Data', icon: 'git-compare', studio: 'card', props: 'added, removed',
      note: 'Added and removed lines with semantic colors.',
      code: '<div class="sand-code-diff">+ line</div>',
      render: () => html`<div class="w-full max-w-[240px] rounded-lg border border-sand-border bg-black p-2 font-mono text-[13px] leading-relaxed"><div class="text-[#bcefd5]">+ border-color: #33333d;</div><div class="text-[#efbcd5]">- border-color: #1b1b20;</div></div>`
    },
    {
      id: 'banner', name: 'Inline banner', category: 'Feedback', icon: 'megaphone', studio: 'alert', props: 'tone, title, body',
      note: 'Full-width notice inside a page section.',
      code: '<div class="sand-alert sand-alert-info">...</div>',
      render: () => html`<div class="sand-alert sand-alert-info w-full max-w-sm"><${Icon} name="megaphone" class="w-4 h-4 theme-text-primary flex-shrink-0" /><div><strong class="text-[13px] text-white">Palette week</strong><p class="text-[13px] text-sand-secondary">Four palettes are available in the switcher.</p></div></div>`
    },
    {
      id: 'inline-error', name: 'Inline error', category: 'Feedback', icon: 'circle-x', studio: 'input', props: 'message, field',
      note: 'Field-level validation message.',
      code: '<p class="sand-field-error">Email is required.</p>',
      render: () => html`<div class="flex items-center gap-2 text-[13px] text-[#efbcd5]"><${Icon} name="circle-x" class="w-4 h-4" />Email is required.</div>`
    },
    {
      id: 'loading-overlay', name: 'Loading overlay', category: 'Feedback', icon: 'loader', studio: 'progress', props: 'label, size',
      note: 'Centered progress over an inactive surface.',
      code: '<div class="sand-loading-overlay"><Spinner /></div>',
      render: () => html`<div class="relative w-full max-w-[220px] h-24 rounded-xl bg-sand-elevated border border-sand-border flex flex-col items-center justify-center gap-2"><${Spinner} pattern="ring" size="sm" label="Loading index" /><span class="text-[13px] text-sand-secondary">Loading index...</span></div>`
    },
    {
      id: 'success-state', name: 'Success state', category: 'Feedback', icon: 'circle-check', studio: 'card', props: 'title, body',
      note: 'Confirmed result with a positive icon.',
      code: '<div role="status"><Icon name="circle-check" />Saved</div>',
      render: () => html`<div class="flex flex-col items-center gap-2 text-center"><div class="sand-icon-box mint w-11 h-11 rounded-full flex items-center justify-center"><${Icon} name="circle-check" class="w-5 h-5" /></div><div class="text-[13px] font-semibold text-white">Settings saved</div><p class="text-[13px] text-sand-secondary">The mesh picked up the change.</p></div>`
    },
    {
      id: 'offline-banner', name: 'Offline banner', category: 'Feedback', icon: 'wifi-off', studio: 'alert', props: 'retry, message',
      note: 'Persistent connection warning with a retry action.',
      code: '<div class="sand-alert sand-alert-warning">Offline</div>',
      render: () => html`<div class="sand-alert sand-alert-warning w-full max-w-sm items-center"><${Icon} name="wifi-off" class="w-4 h-4 flex-shrink-0" /><span class="text-[13px] text-sand-secondary flex-1">You are offline. Changes are queued.</span><button type="button" class="sand-btn sand-btn-sm" onClick=${() => toast('Retrying connection', 'butter')}>Retry</button></div>`
    },
    {
      id: 'upload-progress', name: 'Upload progress', category: 'Feedback', icon: 'cloud-upload', studio: 'progress', props: 'value, filename',
      note: 'Byte transfer progress with a file label.',
      code: '<Progress value={64} label="Uploading brand.zip" />',
      render: () => html`<div class="w-full max-w-[240px] space-y-1"><${Progress} value=${64} label="Uploading brand.zip" /><span class="text-[13px] text-sand-secondary">64% of 12 MB</span></div>`
    },
    {
      id: 'drawer-trigger', name: 'Drawer trigger', category: 'Overlays', icon: 'panel-left', studio: 'card', props: 'side, open, onClose',
      note: 'Button that opens a side sheet for extra navigation.',
      code: '<button onClick={openDrawer}>Open drawer</button>',
      render: () => html`<${Button} onClick=${() => toast('Drawer opens from the left', 'sky')} icon="panel-left">Open drawer</${Button}>`
    },
    {
      id: 'popconfirm', name: 'Popconfirm', category: 'Overlays', icon: 'message-circle-question', studio: 'card', props: 'title, confirm, cancel',
      note: 'Small inline confirmation attached to a destructive action.',
      code: '<div class="sand-popover-panel">Delete this node?</div>',
      render: () => html`<div class="relative w-full max-w-[220px]"><button type="button" class="sand-btn w-full justify-between">Delete node<${Icon} name="trash-2" class="w-4 h-4" /></button><div class="sand-popover-panel w-full space-y-2"><p class="text-[13px] text-sand-secondary">Remove this node from the mesh?</p><div class="flex gap-2"><button type="button" class="sand-btn sand-btn-sm flex-1">Cancel</button><button type="button" class="sand-btn sand-btn-sm sand-btn--danger flex-1">Delete</button></div></div></div>`
    },
    {
      id: 'context-menu', name: 'Context menu', category: 'Overlays', icon: 'mouse-pointer-2', studio: 'card', props: 'items, position',
      note: 'Right-click style menu with icon actions.',
      code: '<div role="menu" class="sand-context-menu">...</div>',
      render: () => html`<div class="sand-popover-panel static w-full max-w-[190px] space-y-0.5" role="menu">${[['pencil', 'Rename'], ['copy', 'Copy link'], ['trash-2', 'Delete']].map(([icon, label]) => html`<button key=${label} type="button" role="menuitem" class="sand-option-row"><${Icon} name=${icon} class="w-3.5 h-3.5" />${label}</button>`)}</div>`
    },
    {
      id: 'command-palette', name: 'Command palette', category: 'Overlays', icon: 'command', studio: 'card', props: 'query, commands',
      note: 'Searchable command surface with highlighted rows.',
      code: '<div class="sand-command-dialog"><input class="sand-command-input" /></div>',
      render: () => html`<div class="w-full max-w-[240px] rounded-xl border border-sand-border bg-sand-surface overflow-hidden"><input class="sand-command-input" placeholder="Type a command..." aria-label="Command search" /><div class="p-1">${[['layers', 'Open components'], ['palette', 'Switch palette']].map(([icon, label]) => html`<button key=${label} type="button" class="sand-command-row"><${Icon} name=${icon} class="w-3.5 h-3.5" />${label}</button>`)}</div></div>`
    },
    {
      id: 'container', name: 'Container', category: 'Layout', icon: 'frame', studio: 'card', props: 'maxWidth, padding',
      note: 'Centered content column with a shared max width.',
      code: '<div class="sand-container">...</div>',
      render: () => html`<div class="w-full rounded-xl border border-dashed border-sand-borderHover p-2"><div class="max-w-[200px] mx-auto px-3 py-2 rounded-lg bg-sand-elevated border border-sand-border text-center text-[13px] text-sand-secondary">Container / 640px</div></div>`
    },
    {
      id: 'grid-layout', name: 'Grid', category: 'Layout', icon: 'layout-grid', studio: 'card', props: 'columns, gap',
      note: 'Responsive three-column grid of equal cells.',
      code: '<div class="grid grid-cols-3 gap-2">...</div>',
      render: () => html`<div class="grid grid-cols-3 gap-1.5 w-full max-w-[200px]">${Array.from({ length: 6 }).map((_, index) => html`<span key=${index} class="h-10 rounded-lg bg-sand-elevated border border-sand-border"></span>`)}</div>`
    },
    {
      id: 'stack', name: 'Stack', category: 'Layout', icon: 'rows-3', studio: 'card', props: 'gap, align',
      note: 'Vertical rhythm with consistent spacing.',
      code: '<div class="space-y-2">...</div>',
      render: () => html`<div class="w-full max-w-[220px] space-y-2"><div class="h-7 rounded-lg bg-sand-elevated border border-sand-border"></div><div class="h-7 w-4/5 rounded-lg bg-sand-elevated border border-sand-border"></div><div class="h-7 w-3/5 rounded-lg bg-sand-elevated border border-sand-border"></div></div>`
    },
    {
      id: 'split-view', name: 'Split view', category: 'Layout', icon: 'columns-2', studio: 'card', props: 'ratio, direction',
      note: 'Two panes divided by a resizable rail.',
      code: '<div class="sand-split"><div class="sand-split-pane">...</div></div>',
      render: () => html`<div class="flex w-full max-w-[240px] h-20 rounded-xl overflow-hidden border border-sand-border"><div class="flex-1 bg-sand-elevated p-2 text-[13px] text-sand-secondary">Sidebar</div><div class="w-1 bg-sand-borderHover"></div><div class="flex-[2] bg-black p-2 text-[13px] text-sand-secondary">Content</div></div>`
    },
    {
      id: 'card-header-footer', name: 'Card header and footer', category: 'Layout', icon: 'layout-panel-top', studio: 'card', props: 'title, body, footer',
      note: 'Card with separate header, body and action footer.',
      code: '<div class="sand-card"><header>...</header><footer>...</footer></div>',
      render: () => html`<div class="w-full max-w-[220px] rounded-xl border border-sand-border bg-sand-surface overflow-hidden"><div class="px-3 py-2 border-b border-sand-border text-[13px] font-semibold text-white">Card title</div><div class="px-3 py-3 text-[13px] text-sand-secondary">Body content</div><div class="px-3 py-2 border-t border-sand-border flex justify-end"><button type="button" class="sand-btn sand-btn-sm">Save</button></div></div>`
    },
    {
      id: 'hero', name: 'Hero', category: 'Layout', icon: 'sparkles', studio: 'card', props: 'title, body, actions',
      note: 'Feature block with a palette-aware gradient.',
      code: '<section class="sand-hero">...</section>',
      render: () => html`<div class="w-full max-w-[250px] rounded-xl theme-card-gradient p-4 space-y-2 relative overflow-hidden"><span class="absolute -right-6 -top-8 w-24 h-24 rounded-full border border-white/25" aria-hidden="true"></span><div class="text-sm font-bold text-white relative">Build faster</div><p class="text-[13px] relative">Theme-aware surfaces, no build step.</p><button type="button" class="sand-btn sand-btn-sm relative">Start</button></div>`
    },
    {
      id: 'toolbar', name: 'Toolbar', category: 'Layout', icon: 'wrench', studio: 'card', props: 'items, orientation',
      note: 'Compact row of formatting actions.',
      code: '<div class="sand-toolbar">...</div>',
      render: () => html`<div class="flex items-center gap-1 p-1 rounded-xl bg-sand-elevated border border-sand-border">${['bold', 'italic', 'underline', 'link'].map(icon => html`<button key=${icon} type="button" class="sand-btn sand-btn-sm w-8 h-8 p-0" aria-label=${icon}><${Icon} name=${icon} class="w-3.5 h-3.5" /></button>`)}</div>`
    },
    {
      id: 'image-gallery', name: 'Image gallery', category: 'Media', icon: 'images', studio: 'card', props: 'images, columns',
      note: 'Three-up gallery of palette tiles.',
      code: '<div class="grid grid-cols-3 gap-2"><img /></div>',
      render: () => html`<div class="grid grid-cols-3 gap-1.5 w-full max-w-[230px]">${['#efbcd5', '#bcefd5', '#bcd5ef'].map(color => html`<span key=${color} class="h-14 rounded-lg border border-sand-border" style=${'background:' + color}></span>`)}</div>`
    },
    {
      id: 'video-player', name: 'Video player', category: 'Media', icon: 'play', studio: 'card', props: 'src, poster, controls',
      note: 'Sixteen-by-nine media surface with playback chrome.',
      code: '<div class="sand-video"><button aria-label="Play">...</button></div>',
      render: () => html`<div class="relative w-full max-w-[250px] h-28 rounded-xl overflow-hidden border border-sand-border theme-card-gradient flex items-center justify-center"><button type="button" class="w-10 h-10 rounded-full bg-black/50 border border-white/30 flex items-center justify-center" aria-label="Play video"><${Icon} name="play" class="w-4 h-4 text-white" /></button><div class="absolute bottom-2 left-2 right-2 h-1 rounded-full bg-white/20"><div class="h-full w-2/5 rounded-full theme-bg-primary"></div></div></div>`
    },
    {
      id: 'audio-player', name: 'Audio player', category: 'Media', icon: 'music', studio: 'card', props: 'src, duration',
      note: 'Play control with a waveform and duration.',
      code: '<div class="sand-audio"><button aria-label="Play">...</button></div>',
      render: () => html`<div class="flex items-center gap-3 w-full max-w-[240px] p-3 rounded-xl bg-sand-elevated border border-sand-border"><button type="button" class="w-9 h-9 rounded-full theme-bg-primary flex items-center justify-center" aria-label="Play audio"><${Icon} name="play" class="w-4 h-4" /></button><div class="flex items-end gap-0.5 flex-1 h-8 theme-text-primary" aria-hidden="true">${[3, 6, 4, 8, 5, 7, 3, 6, 4].map((height, index) => html`<span key=${index} class="flex-1 rounded-sm bg-current" style=${'height:' + height * 10 + '%'}></span>`)}</div><span class="text-[13px] font-mono text-sand-muted">0:42</span></div>`
    },
    {
      id: 'carousel', name: 'Carousel', category: 'Media', icon: 'gallery-horizontal', studio: 'card', props: 'slides, index',
      note: 'Slide position with dots and previous and next controls.',
      code: '<div class="sand-carousel">...</div>',
      render: () => html`<div class="w-full max-w-[230px] space-y-2"><div class="h-20 rounded-xl theme-card-gradient border border-sand-border flex items-center justify-center text-[13px] text-white/80">Slide 2 / 4</div><div class="flex items-center justify-between"><div class="flex gap-1.5">${[0, 1, 2, 3].map(index => html`<span key=${index} class=${'w-1.5 h-1.5 rounded-full ' + (index === 1 ? 'theme-dot-primary' : 'bg-sand-borderHover')}></span>`)}</div><div class="flex gap-1"><button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Previous slide"><${Icon} name="chevron-left" class="w-3.5 h-3.5" /></button><button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Next slide"><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button></div></div></div>`
    },
    {
      id: 'price-tag', name: 'Price tag', category: 'Commerce', icon: 'tag', studio: 'card', props: 'amount, period',
      note: 'Price with its billing period.',
      code: '<span class="sand-price">$12 / month</span>',
      render: () => html`<div class="inline-flex items-baseline gap-1 px-3 py-1.5 rounded-xl bg-sand-elevated border border-sand-border"><span class="text-lg font-bold font-mono text-white">$12</span><span class="text-[13px] text-sand-secondary">/ month</span></div>`
    },
    {
      id: 'pricing-card', name: 'Pricing card', category: 'Commerce', icon: 'dollar-sign', studio: 'card', props: 'plan, price, features',
      note: 'Plan summary with a primary choice.',
      code: '<div class="sand-pricing"><h2>Studio</h2><Button>Choose</Button></div>',
      render: () => html`<div class="w-full max-w-[200px] rounded-xl border border-sand-border bg-sand-surface p-3 space-y-2"><div class="flex items-center justify-between"><span class="text-[13px] font-bold text-white">Studio</span><span class="text-[13px] px-2 py-0.5 rounded-full theme-chip">Popular</span></div><div class="text-xl font-bold font-mono text-white">$12<span class="text-[13px] text-sand-secondary font-normal">/mo</span></div><p class="text-[13px] text-sand-secondary">All tokens, unlimited demos.</p><${Button} accent=${true} fullWidth=${true}>Choose</${Button}></div>`
    },
    {
      id: 'cart-line', name: 'Cart line', category: 'Commerce', icon: 'shopping-cart', studio: 'card', props: 'item, quantity, price',
      note: 'Compact purchased item row.',
      code: '<div class="sand-cart-line">...</div>',
      render: () => html`<div class="flex items-center gap-3 w-full max-w-[250px] p-2.5 rounded-xl bg-sand-elevated border border-sand-border"><span class="w-10 h-10 rounded-lg theme-card-gradient border border-sand-border"></span><div class="flex-1 min-w-0"><div class="text-[13px] font-semibold text-white truncate">Petal token pack</div><div class="text-[13px] text-sand-secondary">Qty 1</div></div><span class="text-[13px] font-mono text-white">$12</span></div>`
    },
    {
      id: 'quantity-stepper', name: 'Quantity stepper', category: 'Commerce', icon: 'sliders-horizontal', studio: 'input', props: 'value, min, max',
      note: 'Bounded numeric stepper for cart quantities.',
      code: '<button aria-label="Decrease">-</button><span>{value}</span><button>+</button>',
      render: () => html`<div class="inline-flex items-center rounded-xl border border-sand-border bg-sand-surface overflow-hidden"><button type="button" class="w-9 h-9 flex items-center justify-center text-sand-secondary hover:text-white" aria-label="Decrease quantity" onClick=${() => setQuantity(Math.max(1, quantity - 1))}><${Icon} name="minus" class="w-3.5 h-3.5" /></button><span class="w-9 text-center text-[13px] font-mono text-white">${quantity}</span><button type="button" class="w-9 h-9 flex items-center justify-center text-sand-secondary hover:text-white" aria-label="Increase quantity" onClick=${() => setQuantity(Math.min(9, quantity + 1))}><${Icon} name="plus" class="w-3.5 h-3.5" /></button></div>`
    },
    {
      id: 'task-item', name: 'Task item', category: 'Productivity', icon: 'list-checks', studio: 'switch', props: 'done, title, due',
      note: 'Checkable task row with a due label.',
      code: '<label><input type="checkbox" />Review tokens</label>',
      render: () => html`<label class="flex items-center gap-3 w-full max-w-[240px] p-3 rounded-xl bg-sand-elevated border border-sand-border cursor-pointer"><input type="checkbox" class="sand-check" checked=${checked} onChange=${event => setChecked(event.currentTarget.checked)} /><span class="flex-1 text-[13px] text-sand-secondary">Review palette tokens</span><span class="text-[13px] font-mono text-sand-muted">Today</span></label>`
    },
    {
      id: 'kanban-card', name: 'Kanban card', category: 'Productivity', icon: 'kanban-square', studio: 'card', props: 'title, tag, assignee',
      note: 'Draggable-looking work item with a tag.',
      code: '<div class="sand-kanban-card">...</div>',
      render: () => html`<div class="w-full max-w-[220px] p-3 rounded-xl bg-sand-surface border border-sand-border space-y-2"><span class="inline-flex px-2 py-0.5 rounded-full bg-[#bcd5ef]/15 text-[#bcd5ef] text-[13px] font-semibold">Design</span><div class="text-[13px] font-semibold text-white">Align card radii</div><div class="flex items-center justify-between"><span class="text-[13px] font-mono text-sand-muted">#12</span><span class="sand-avatar sand-avatar-sm mint">SU</span></div></div>`
    },
    {
      id: 'calendar', name: 'Calendar', category: 'Productivity', icon: 'calendar', studio: 'card', props: 'month, selected',
      note: 'Month grid with a selected day.',
      code: '<div class="sand-calendar">...</div>',
      render: () => html`<div class="w-full max-w-[220px] p-3 rounded-xl bg-sand-surface border border-sand-border space-y-2"><div class="flex items-center justify-between text-[13px] font-semibold text-white"><span>November 2026</span><${Icon} name="calendar" class="w-3.5 h-3.5 theme-text-primary" /></div><div class="grid grid-cols-7 gap-1 text-center text-[13px] text-sand-muted">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => html`<span key=${'w' + index}>${day}</span>`)}${Array.from({ length: 28 }).map((_, index) => html`<span key=${'d' + index} class=${'h-5 leading-5 rounded ' + (index === 16 ? 'theme-bg-primary font-bold' : 'text-sand-secondary')}>${index + 1}</span>`)}</div></div>`
    },
    {
      id: 'sticky-note', name: 'Sticky note', category: 'Productivity', icon: 'sticky-note', studio: 'card', props: 'title, body, tone',
      note: 'Warm note block for callouts.',
      code: '<div class="sand-sticky-note">...</div>',
      render: () => html`<div class="w-full max-w-[180px] p-3 rounded-lg bg-[#efdfbc] text-black space-y-1 shadow-lg"><div class="text-[13px] font-bold">Palette review</div><p class="text-[13px] leading-relaxed">Check butter contrast before shipping.</p></div>`
    },
    {
      id: 'chat-bubble', name: 'Chat bubble', category: 'Communication', icon: 'message-square', studio: 'card', props: 'from, text, time',
      note: 'Incoming and outgoing message bubbles.',
      code: '<div class="sand-chat-bubble from-me">...</div>',
      render: () => html`<div class="w-full max-w-[230px] space-y-2"><div class="flex justify-start"><div class="max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-md bg-sand-elevated border border-sand-border text-[13px] text-sand-secondary">Ship the new gallery?</div></div><div class="flex justify-end"><div class="max-w-[85%] px-3 py-2 rounded-2xl rounded-br-md theme-bg-primary text-[13px]">Yes, after tests.</div></div></div>`
    },
    {
      id: 'composer', name: 'Composer', category: 'Communication', icon: 'send', studio: 'input', props: 'value, onSend, placeholder',
      note: 'Message input paired with a send action.',
      code: '<div class="sand-composer"><input /><Button>Send</Button></div>',
      render: () => html`<div class="flex gap-2 w-full max-w-[240px]"><input class="sand-input flex-1" placeholder="Write a reply..." aria-label="Write a reply" /><button type="button" class="sand-btn sand-btn--primary" aria-label="Send reply"><${Icon} name="send" class="w-4 h-4" /></button></div>`
    },
    {
      id: 'typing-indicator', name: 'Typing indicator', category: 'Communication', icon: 'ellipsis', studio: 'card', props: 'label, active',
      note: 'Animated dots for an active conversation.',
      code: '<div class="sand-typing">...</div>',
      render: () => html`<div class="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-sand-elevated border border-sand-border"><span class="flex gap-1" aria-hidden="true">${[0, 1, 2].map(index => html`<span key=${index} class="w-1.5 h-1.5 rounded-full bg-sand-muted animate-pulse" style=${'animation-delay:' + index * 0.15 + 's'}></span>`)}</span><span class="text-[13px] text-sand-secondary">operator is typing</span></div>`
    }
  ];

  const categories = ['All'].concat(Array.from(new Set(elements.map(item => item.category))));
  const needle = query.trim().toLowerCase();
  const filtered = elements.filter(item => {
    const matchesCategory = category === 'All' || item.category === category;
    const haystack = [item.name, item.note, item.category, item.props].join(' ').toLowerCase();
    return matchesCategory && (!needle || haystack.includes(needle));
  });

  useIcons([query, category, view, pill, toggle, tab, popover, modal, checked, rating, page, expanded, filtered.length]);

  const copyItem = item => {
    const code = typeof item.code === 'function' ? item.code() : item.code;
    const ok = window.safeCopy ? window.safeCopy(code) : false;
    toast(ok ? 'Copied ' + item.name + ' snippet' : 'Copy failed. Select the snippet in Studio instead.', ok ? 'mint' : 'magenta');
  };

  const jumpTo = id => {
    setCategory('All');
    setQuery('');
    window.setTimeout(() => {
      const target = document.getElementById('el-' + id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 40);
  };

  return html`
    <div class="spa-page space-y-7">
      <${PageHead}
        eyebrow="Element Index"
        title="Every Element"
        description=${'One instance of each of the ' + elements.length + ' sandUI building blocks. Search the index, switch views, inspect props, copy a snippet or continue in Studio.'}
        icon="layout-grid"
      />

      ${galleryMap}

      <${Card} class="space-y-4 p-4 sm:p-5">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <label class="relative block w-full lg:max-w-sm">
            <${Icon} name="search" class="w-4 h-4 absolute left-3 top-3 text-sand-muted" />
            <input value=${query} onInput=${event => setQuery(event.currentTarget.value)} placeholder="Search by name, category or props..." class="sand-input pl-9" aria-label="Search every element" />
          </label>
          <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Gallery view">
            ${['grid', 'list', 'compact'].map(mode => html`<${PillButton} key=${mode} active=${view === mode} onClick=${() => setView(mode)}>${mode[0].toUpperCase() + mode.slice(1)}</${PillButton}>`)}
          </div>
        </div>
        <div class="flex flex-wrap gap-2" role="group" aria-label="Element categories">
          ${categories.map(item => html`<${PillButton} key=${item} active=${category === item} onClick=${() => setCategory(item)}>${item}</${PillButton}>`)}
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[13px]">
          <span class="text-sand-secondary"><span class="font-mono text-white">${filtered.length}</span> of ${elements.length} elements</span>
          <span class="text-sand-muted">Quick jump:</span>
          ${['button', 'switch', 'progress', 'dialog', 'datatable'].map(id => {
            const label = elements.find(item => item.id === id);
            return html`<button key=${id} type="button" class="theme-text-primary hover:underline" onClick=${() => jumpTo(id)}>${label ? label.name : id}</button>`;
          })}
        </div>
      </${Card}>

      ${filtered.length === 0 ? html`
        <${Card}><${EmptyState} title="No elements found" description="Try another search term or category." icon="search-x" action=${html`<${Button} size="sm" onClick=${() => { setQuery(''); setCategory('All'); }}>Reset filters</${Button}>`} /></${Card}>
      ` : null}

      <div id="element-grid" class=${'grid gap-4 sm:gap-5 ' + (view === 'grid' ? 'grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 ' : 'grid-cols-1 ') + (view === 'list' ? 'sand-gallery-list' : '') + (view === 'compact' ? 'sand-gallery-compact' : '')}>
        ${filtered.map(item => html`<${SpecimenCard} key=${item.id} item=${item} view=${view} onCopy=${copyItem} />`)}
      </div>

      ${modal ? html`
        <div ref=${dialogRef} class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onMouseDown=${() => setModal(false)} role="presentation">
          <div class="sand-card p-6 w-full max-w-md space-y-4" role="dialog" aria-modal="true" aria-labelledby=${dialogId + '-title'} tabindex="-1" onMouseDown=${event => event.stopPropagation()}>
            <h2 id=${dialogId + '-title'} class="text-lg font-bold text-white">Dialog surface</h2>
            <p class="text-[13px] text-sand-secondary">One modal instance, closed with a button, Escape or the backdrop.</p>
            <div class="flex justify-end gap-2"><${Button} onClick=${() => setModal(false)}>Cancel</${Button}><${Button} variant="primary" onClick=${() => { setModal(false); toast('Dialog confirmed'); }}>Confirm</${Button}></div>
          </div>
        </div>
      ` : null}
    </div>
  `;
}
