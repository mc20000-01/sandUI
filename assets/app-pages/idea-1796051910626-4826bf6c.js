/* Idea demo: one "Unified Library" catalog that merges the Elements,
   More Elements and Components tabs. Page-local state only; the shared tabs,
   navigation, styles and data stay untouched. */
import { useEffect, useState } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Button, Card, PageHead, SectionTitle, PillButton,
  StatTile, EmptyState, useIcons
} from './shared.js';

const ELEMENT_ITEMS = [
  { id: 'button-scale', name: 'Button Scale', source: 'Elements', type: 'element', category: 'buttons', icon: 'mouse-pointer-click', accent: 'petal', summary: 'Small, medium, large and quiet button treatments.', detail: 'One sand-btn base class with size and accent modifiers. The same control pattern is used in tables, forms and toolbars.', usage: '<button class="sand-btn sand-btn-sm">Small</button>' },
  { id: 'text-field', name: 'Text Field', source: 'Elements', type: 'element', category: 'forms', icon: 'text-cursor-input', accent: 'sky', summary: 'Labelled input with the shared focus border.', detail: 'A full-width input on an OLED surface. Focus moves to the sand-borderHover token instead of adding a new colour.', usage: '<input class="sand-input" placeholder="Name" />' },
  { id: 'tabs', name: 'Tabs', source: 'Elements', type: 'element', category: 'layout', icon: 'panel-top', accent: 'lavender', summary: 'Compact tab strip for switching local panels.', detail: 'The sand-tabs container and sand-tab buttons keep the active view inside one surface without a route change.', usage: '<div class="sand-tabs"><button class="sand-tab active">Details</button></div>' },
  { id: 'status-badge', name: 'Status Badge', source: 'Elements', type: 'element', category: 'feedback', icon: 'circle-check', accent: 'mint', summary: 'Submitted, demo and implemented status labels.', detail: 'StatusBadge maps a status value to a shared pill style, so every list uses the same vocabulary.', usage: '<StatusBadge status="demo" />' },
  { id: 'data-table', name: 'Data Table', source: 'Elements', type: 'element', category: 'data', icon: 'table-2', accent: 'butter', summary: 'Dense rows with a monospace value column.', detail: 'A plain table with border-t separators between rows and StatusBadge cells for state.', usage: '<table class="w-full text-left text-[13px]">...</table>' },
  { id: 'basic-card', name: 'Basic Card', source: 'Elements', type: 'element', category: 'cards', icon: 'square', accent: 'petal', summary: 'Rounded surface with a thin border and padding.', detail: 'The base sand-card surface used by stat tiles, icon boxes and every demo panel on this page.', usage: '<div class="sand-card p-5">...</div>' }
];

const EXTENDED_ITEMS = [
  { id: 'segmented', name: 'Segmented Control', source: 'More Elements', type: 'element', category: 'buttons', icon: 'sliders-horizontal', accent: 'mint', summary: 'Three-way selector for a single active value.', detail: 'PillButton handles the pressed state and keyboard-friendly labels while the selected value stays in local state.', usage: '<PillButton active={value === key}>{key}</PillButton>' },
  { id: 'search-field', name: 'Search Field', source: 'More Elements', type: 'element', category: 'forms', icon: 'search', accent: 'sky', summary: 'Input with a leading search icon and clear action.', detail: 'The icon is an i[data-lucide] node, so the page refreshes icons after each state change to keep the glyph visible.', usage: '<Icon name="search" class="w-4 h-4" />' },
  { id: 'ring', name: 'Progress Ring', source: 'More Elements', type: 'element', category: 'data', icon: 'activity', accent: 'lavender', summary: 'Compact percentage ring driven by a CSS value.', detail: 'The sand-ring class reads a --value style property, keeping the metric readable without a new component.', usage: '<div class="sand-ring" style="--value:68">' },
  { id: 'skeleton', name: 'Skeleton Loader', source: 'More Elements', type: 'element', category: 'feedback', icon: 'layers-3', accent: 'butter', summary: 'Shimmering placeholder lines for pending content.', detail: 'Stacked sand-skeleton bars reserve space while data loads, then disappear when the content is ready.', usage: '<div class="sand-skeleton h-4 w-2/5"></div>' },
  { id: 'stat-tile', name: 'Stat Tile', source: 'More Elements', type: 'element', category: 'cards', icon: 'chart-no-axes-column-increasing', accent: 'mint', summary: 'Label, large monospace value and an icon box.', detail: 'StatTile keeps metrics aligned in a grid while the accent icon box follows the active palette.', usage: '<StatTile label="Entries" value="18" icon="library" />' },
  { id: 'stepper', name: 'Stepper', source: 'More Elements', type: 'element', category: 'layout', icon: 'git-branch', accent: 'petal', summary: 'Ordered steps with done and pending states.', detail: 'A small numbered flow that shows progress with the sand-step class and connector lines.', usage: '<span class="sand-step done">1</span>' }
];

const COMPONENT_ITEMS = [
  { id: 'icon-button', name: 'Icon Button', source: 'Components', type: 'component', category: 'buttons', icon: 'plus', accent: 'lavender', summary: 'Square icon-only action with an accessible label.', detail: 'Button takes an icon prop and an ariaLabel so icon-only actions remain understandable without visible text.', usage: '<Button icon="plus" ariaLabel="Add" />' },
  { id: 'switch', name: 'Switch Control', source: 'Components', type: 'component', category: 'forms', icon: 'settings-2', accent: 'butter', summary: 'Boolean control with a thumb and pressed state.', detail: 'Switch reports true or false through onChange; the parent owns the value and any toast feedback.', usage: '<Switch checked={on} onChange={setOn} label="Sync" />' },
  { id: 'progress', name: 'Progress Bar', source: 'Components', type: 'component', category: 'data', icon: 'gauge', accent: 'sky', summary: 'Track, value label and a bounded percentage.', detail: 'Progress clamps the supplied value between 0 and 100 and exposes it through progressbar ARIA attributes.', usage: '<Progress value={72} label="Capacity" />' },
  { id: 'alert', name: 'Info Alert', source: 'Components', type: 'component', category: 'feedback', icon: 'info', accent: 'mint', summary: 'Inline callout with an icon box and dismiss control.', detail: 'The sand-alert family shares one layout across info, success, warning and error states.', usage: '<div class="sand-alert sand-alert-info">...</div>' },
  { id: 'gradient-card', name: 'Gradient Card', source: 'Components', type: 'component', category: 'cards', icon: 'sparkles', accent: 'petal', summary: 'Elevated card that follows the active palette.', detail: 'theme-card-gradient combines with sand-card to feature a selected item without hard-coding an accent.', usage: '<div class="sand-card theme-card-gradient">...</div>' },
  { id: 'breadcrumb', name: 'Breadcrumb', source: 'Components', type: 'component', category: 'layout', icon: 'chevron-right', accent: 'lavender', summary: 'Short path of links with the current page marked.', detail: 'PageHead renders the breadcrumb row and marks the last crumb as the current page.', usage: '<PageHead breadcrumb={[{ label: "Ideas" }]} />' }
];

const LIBRARY_ITEMS = ELEMENT_ITEMS.concat(EXTENDED_ITEMS, COMPONENT_ITEMS);
const CATEGORIES = ['all', 'buttons', 'cards', 'forms', 'data', 'feedback', 'layout'];
const SORTS = [
  { value: 'name', label: 'Name' },
  { value: 'category', label: 'Category' },
  { value: 'source', label: 'Tab' }
];
const VIEWS = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' }
];
const INITIAL_FAVORITES = ['search-field', 'stat-tile'];
const SOURCE_TABS = ['Elements', 'More Elements', 'Components'];

function notify(message, accent) {
  if (window.showToast) window.showToast(message, accent || 'mint');
}

function FavoriteButton({ item, favorite, onFavorite, compact = false }) {
  const label = (favorite ? 'Remove favorite: ' : 'Favorite: ') + item.name;
  return html`
    <button
      type="button"
      aria-label=${label}
      aria-pressed=${favorite ? 'true' : 'false'}
      title=${label}
      onClick=${onFavorite}
      class=${(compact ? 'w-8 h-8' : 'w-9 h-9') + ' inline-flex items-center justify-center rounded-lg bg-sand-surface border border-sand-border hover:border-sand-borderHover transition cursor-pointer'}
    ><${Icon} name="star" class=${'w-4 h-4 ' + (favorite ? 'theme-text-primary' : 'text-sand-muted')} /></button>
  `;
}

function Entry({ item, selected, favorite, view, onSelect, onFavorite }) {
  if (view === 'list') {
    return html`
      <div key=${item.id} class=${'flex items-center gap-3 p-3 rounded-xl bg-black border transition ' + (selected ? 'theme-card-gradient border-sand-borderHover' : 'border-sand-border hover:border-sand-borderHover')}>
        <div class=${'sand-icon-box ' + item.accent}><${Icon} name=${item.icon} class="w-4 h-4" /></div>
        <button type="button" onClick=${onSelect} class="flex-1 min-w-0 text-left cursor-pointer">
          <span class="block text-[13px] font-semibold text-white">${item.name}</span>
          <span class="block text-[13px] font-mono text-sand-muted truncate">${item.source} / ${item.category} / ${item.summary}</span>
        </button>
        <span class="hidden sm:inline-flex sand-chip text-[13px]">${item.type}</span>
        <${FavoriteButton} item=${item} favorite=${favorite} onFavorite=${onFavorite} compact=${true} />
        <button type="button" onClick=${onSelect} aria-label=${'Open details for ' + item.name} title=${'Open details for ' + item.name} class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer"><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button>
      </div>
    `;
  }
  return html`
    <div key=${item.id} class=${'p-4 rounded-xl bg-black border space-y-3 transition ' + (selected ? 'theme-card-gradient border-sand-borderHover' : 'border-sand-border hover:border-sand-borderHover')}>
      <div class="flex items-start justify-between gap-2">
        <div class=${'sand-icon-box ' + item.accent}><${Icon} name=${item.icon} class="w-4 h-4" /></div>
        <${FavoriteButton} item=${item} favorite=${favorite} onFavorite=${onFavorite} />
      </div>
      <div>
        <button type="button" onClick=${onSelect} class="w-full text-left cursor-pointer">
          <span class="block text-[13px] font-bold text-white">${item.name}</span>
          <span class="block text-[13px] font-mono text-sand-muted mt-1">${item.source} / ${item.category}</span>
        </button>
        <p class="text-[13px] leading-relaxed text-sand-secondary mt-2">${item.summary}</p>
      </div>
    </div>
  `;
}

export function Idea1796051910626Page() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [view, setView] = useState('grid');
  const [showFavorites, setShowFavorites] = useState(false);
  const [favorites, setFavorites] = useState(INITIAL_FAVORITES);
  const [selectedId, setSelectedId] = useState(LIBRARY_ITEMS[0].id);

  useEffect(() => { document.title = 'Unified Library - sandUI idea demo'; }, []);
  /* Every state change is a dependency here so Lucide chevrons, stars and the
     search glyph are recreated after each click in this keyed catalog. */
  useIcons([query, category, sort, order, view, showFavorites, favorites, selectedId]);

  const needle = String(query || '').trim().toLowerCase();
  const visible = LIBRARY_ITEMS.filter(item => {
    const categoryMatch = category === 'all' || item.category === category;
    const favoriteMatch = !showFavorites || favorites.indexOf(item.id) !== -1;
    const haystack = [item.name, item.source, item.type, item.category, item.summary, item.detail].join(' ').toLowerCase();
    return categoryMatch && favoriteMatch && (!needle || haystack.indexOf(needle) !== -1);
  }).sort((left, right) => {
    const key = sort === 'category' ? 'category' : sort === 'source' ? 'source' : 'name';
    const a = String(left[key] || '').toLowerCase();
    const b = String(right[key] || '').toLowerCase();
    const result = a === b ? String(left.name).localeCompare(String(right.name)) : (a < b ? -1 : 1);
    return order === 'asc' ? result : -result;
  });
  const selected = visible.find(item => item.id === selectedId)
    || LIBRARY_ITEMS.find(item => item.id === selectedId)
    || null;
  const selectedIndex = visible.findIndex(item => item.id === selectedId);

  const toggleFavorite = item => {
    if (!item) return;
    const active = favorites.indexOf(item.id) !== -1;
    setFavorites(previous => active ? previous.filter(id => id !== item.id) : previous.concat(item.id));
    notify(active ? 'Removed ' + item.name + ' from favorites' : 'Added ' + item.name + ' to favorites', active ? 'sky' : 'mint');
  };
  const moveSelection = delta => {
    if (!visible.length) return;
    const base = selectedIndex < 0 ? 0 : selectedIndex;
    const next = visible[(base + delta + visible.length) % visible.length];
    if (next) setSelectedId(next.id);
  };
  const reset = () => {
    setQuery('');
    setCategory('all');
    setSort('name');
    setOrder('asc');
    setView('grid');
    setShowFavorites(false);
    setFavorites(INITIAL_FAVORITES);
    setSelectedId(LIBRARY_ITEMS[0].id);
    notify('Library filters reset', 'sky');
  };

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Idea demo / Page only"
        title="Unified Library"
        description="One catalog for Elements, More Elements and Components. A single search, six category chips, sort and view toggles, favorites and a shared detail panel."
        icon="library"
        breadcrumb=${[{ label: 'Ideas', to: '/demo/ideas' }, { label: 'Unified Library' }]}
      />

      <${Card} class="p-4">
        <div class="flex items-start gap-3">
          <div class="sand-icon-box lavender"><${Icon} name="lightbulb" class="w-4 h-4" /></div>
          <div class="space-y-1">
            <div class="text-[13px] font-bold text-white">Page-only note</div>
            <p class="text-[13px] leading-relaxed text-sand-secondary">This demo lives only at <code class="sand-code-inline">/ideas/id1796051910626-4826bf6c</code>. It uses local data and page state; the real Elements and Components tabs, navigation, global styles and idea data are unchanged.</p>
          </div>
        </div>
      </${Card}>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <${StatTile} label="Catalog entries" value=${String(LIBRARY_ITEMS.length)} icon="library" accent="petal" />
        <${StatTile} label="Tabs merged" value=${String(SOURCE_TABS.length)} icon="layers-3" accent="mint" />
        <${StatTile} label="Categories" value=${String(CATEGORIES.length - 1)} icon="layout-grid" accent="sky" />
        <${StatTile} label="Favorites" value=${String(favorites.length)} icon="star" accent="butter" />
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6">
        <${Card} class="p-5 space-y-5 min-w-0">
          <${SectionTitle} title="One catalog" hint="Search once, filter by category, then sort or change the view. Selecting any entry updates the detail panel." icon="library" />

          <div class="space-y-3">
            <label class="relative block">
              <${Icon} name="search" class="w-4 h-4 absolute left-3 top-3 text-sand-muted" />
              <input type="search" value=${query} onInput=${event => setQuery(event.currentTarget.value)} placeholder="Search the unified library..." aria-label="Search the unified library" class="w-full bg-black border border-sand-border rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-sand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--theme-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-black focus:border-sand-borderHover transition" />
            </label>

            <div class="flex flex-wrap items-center gap-2">
              ${CATEGORIES.map(value => html`
                <${PillButton} key=${value} active=${category === value} onClick=${() => setCategory(value)} ariaLabel=${'Category ' + value}>${value === 'all' ? 'All' : value}</${PillButton}>
              `)}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[13px] uppercase tracking-wide font-mono text-sand-muted">Sort</span>
                ${SORTS.map(option => html`
                  <${PillButton} key=${option.value} active=${sort === option.value} onClick=${() => setSort(option.value)} ariaLabel=${'Sort by ' + option.label}>${option.label}</${PillButton}>
                `)}
                <button type="button" onClick=${() => setOrder(value => value === 'asc' ? 'desc' : 'asc')} aria-label=${'Sort ' + (order === 'asc' ? 'descending' : 'ascending')} title=${'Sort ' + (order === 'asc' ? 'descending' : 'ascending')} class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] font-semibold border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer">
                  <${Icon} name=${order === 'asc' ? 'chevron-up' : 'chevron-down'} class="w-3.5 h-3.5" />
                  ${order === 'asc' ? 'Asc' : 'Desc'}
                </button>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[13px] uppercase tracking-wide font-mono text-sand-muted">View</span>
                ${VIEWS.map(option => html`
                  <${PillButton} key=${option.value} active=${view === option.value} onClick=${() => setView(option.value)} ariaLabel=${option.label + ' view'}>${option.label}</${PillButton}>
                `)}
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[13px] font-mono text-sand-secondary">${visible.length} / ${LIBRARY_ITEMS.length} entries</span>
              <${PillButton} active=${showFavorites} onClick=${() => setShowFavorites(value => !value)} ariaLabel="Show favorites only"><${Icon} name="star" class="w-3.5 h-3.5" /> Favorites only</${PillButton}>
            </div>
          </div>

          <div class="sand-divider"></div>

          ${visible.length === 0
            ? html`<${EmptyState} title="No matching entries" description="Try a shorter search, another category or clear the favorites filter." icon="search-x" action=${html`<${Button} onClick=${reset}>Reset filters</${Button}>`} />`
            : view === 'grid'
              ? html`<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">${visible.map(item => html`<${Entry} key=${item.id} item=${item} selected=${item.id === selectedId} favorite=${favorites.indexOf(item.id) !== -1} view=${view} onSelect=${() => setSelectedId(item.id)} onFavorite=${() => toggleFavorite(item)} />`)}</div>`
              : html`<div class="space-y-2">${visible.map(item => html`<${Entry} key=${item.id} item=${item} selected=${item.id === selectedId} favorite=${favorites.indexOf(item.id) !== -1} view=${view} onSelect=${() => setSelectedId(item.id)} onFavorite=${() => toggleFavorite(item)} />`)}</div>`}
        </${Card}>

        <div class="space-y-5 min-w-0">
          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Detail panel" hint="Shared by every entry in the merged catalog." icon="panel-right" />
            ${selected ? html`
              <div class="space-y-4">
                <div class="flex items-start gap-3">
                  <div class=${'sand-icon-box ' + selected.accent}><${Icon} name=${selected.icon} class="w-4 h-4" /></div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold text-white">${selected.name}</div>
                    <div class="text-[13px] font-mono text-sand-muted mt-1">${selected.source} / ${selected.category} / ${selected.type}</div>
                  </div>
                </div>
                <p class="text-[13px] leading-relaxed text-sand-secondary">${selected.detail}</p>
                <div class="space-y-2">
                  <div class="text-[13px] uppercase tracking-wide font-mono text-sand-muted">Usage</div>
                  <code class="sand-code-inline block break-all text-[13px]">${selected.usage}</code>
                </div>
                <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-black border border-sand-border">
                  <span class="text-[13px] text-sand-secondary">Favorite this entry</span>
                  <${FavoriteButton} item=${selected} favorite=${favorites.indexOf(selected.id) !== -1} onFavorite=${() => toggleFavorite(selected)} compact=${true} />
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" disabled=${visible.length === 0} onClick=${() => moveSelection(-1)} aria-label="Previous entry" title="Previous entry" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer disabled:opacity-40"><${Icon} name="chevron-left" class="w-3.5 h-3.5" /></button>
                  <span class="flex-1 text-center text-[13px] font-mono text-sand-muted">${visible.length ? String(selectedIndex < 0 ? 0 : selectedIndex + 1) + ' / ' + visible.length : '0 / 0'}</span>
                  <button type="button" disabled=${visible.length === 0} onClick=${() => moveSelection(1)} aria-label="Next entry" title="Next entry" class="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-black border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover transition cursor-pointer disabled:opacity-40"><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ` : html`<${EmptyState} title="Nothing selected" description="Choose an entry from the catalog to see its details here." icon="mouse-pointer-click" />`}
          </${Card}>

          <${Card} class="p-5 space-y-4">
            <${SectionTitle} title="Demo scope" hint="Only this page changes." icon="lightbulb" />
            <p class="text-[13px] leading-relaxed text-sand-secondary">The catalog reads from local arrays and keeps all filters, favorites and selection in component state. Nothing writes to the idea registry or the shared component library.</p>
            <${Button} icon="rotate-ccw" onClick=${reset}>Reset demo</${Button}>
          </${Card}>
        </div>
      </div>

      <${Card} class="p-5 space-y-4">
        <${SectionTitle} title="Old tabs vs one tab" hint="The same three sources, before and after the merge." icon="layers-3" />
        <div class="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
          <div class="p-4 rounded-xl bg-black border border-sand-border space-y-3">
            <div class="text-[13px] font-bold text-white">Old: three tabs</div>
            <div class="flex flex-wrap gap-2">
              ${SOURCE_TABS.map(tab => html`<span key=${tab} class="sand-chip text-[13px]">${tab}</span>`)}
            </div>
            <ul class="space-y-1.5 text-[13px] text-sand-secondary">
              <li>3 searches to find one item</li>
              <li>3 category systems to remember</li>
              <li>3 detail panels to open in turn</li>
            </ul>
          </div>
          <div class="hidden md:flex items-center justify-center"><${Icon} name="chevron-right" class="w-4 h-4 text-sand-muted" /></div>
          <div class="p-4 rounded-xl theme-card-gradient border border-sand-borderHover space-y-3">
            <div class="text-[13px] font-bold text-white">One: Unified Library</div>
            <div class="flex flex-wrap gap-2">
              ${CATEGORIES.slice(1).map(value => html`<span key=${value} class="sand-chip sand-chip-accent text-[13px]">${value}</span>`)}
            </div>
            <ul class="space-y-1.5 text-[13px] text-sand-secondary">
              <li>1 search across every source</li>
              <li>1 set of category chips</li>
              <li>1 detail panel and favorite list</li>
            </ul>
          </div>
        </div>
      </${Card}>
    </div>
  `;
}
