/* Canonical element catalog.
   Every entry is implemented in three places: the vanilla runtime
   (assets/element-runtime.js), the shared Preact components and the Studio
   generators. IDs are the runtime IDs; `aliases` are accepted for older
   markup but never counted as separate specimens. Props are generated from
   the runtime renderers into element-props.generated.js. */
import { RUNTIME_PROPS } from './element-props.generated.js';

export const ALIASES = {
  'primary-button': 'button',
  action: 'button',
  'pill-button': 'pill',
  toggle: 'switch',
  'text-input': 'input',
  'status-badge': 'badge',
  'stat-tile': 'stat',
  'progress-ring': 'ring',
  'code-block': 'code',
  'empty-state': 'empty',
  modal: 'dialog',
  'search-field': 'search',
  'data-table': 'table',
  'file-uploader': 'upload',
  'color-picker': 'color',
  kbd: 'keyboard',
  'file-tile': 'file',
  'list-row': 'list',
  'media-tile': 'media',
  'split-panels': 'split',
  'command-palette': 'command',
  'date-picker': 'date',
  'date-field': 'date',
  'file-upload': 'upload',
  'split-view': 'split',
  'keyboard-key': 'keyboard',
  'tree-view': 'tree',
  'radio-group': 'radio',
  'drawer-trigger': 'drawer'
};

const entry = (id, label, category, icon, attrs, studio, note) => ({
  id, label, category, icon, attrs: RUNTIME_PROPS[id] || attrs, studio, note,
  aliases: Object.keys(ALIASES).filter(key => ALIASES[key] === id).sort()
});

export const ELEMENTS = [
  entry('accordion', 'Accordion', 'Actions', 'chevrons-up-down', ['label', 'body'], null, 'Expandable detail panel with a keyboard-operable trigger.'),
  entry('alert', 'Alert', 'Feedback', 'triangle-alert', ['title', 'body', 'tone'], 'alert', 'Inline status message with semantic tones.'),
  entry('avatar', 'Avatar', 'Data', 'user-round', ['label', 'size', 'color', 'presence'], 'avatar', 'Identity marker with optional presence dot.'),
  entry('badge', 'Badge', 'Data', 'badge-check', ['label', 'accent'], 'badge', 'Compact status label.'),
  entry('breadcrumb', 'Breadcrumb', 'Navigation', 'chevrons-right', ['items'], null, 'Hierarchy path separated by slashes.'),
  entry('button', 'Button', 'Actions', 'mouse-pointer-click', ['label', 'variant', 'size', 'icon', 'disabled', 'loading', 'spinner-pattern', 'spinner-speed'], 'button', 'Primary action with variants, sizes, loading and an icon slot.'),
  entry('card', 'Card', 'Layout', 'square-dashed', ['title', 'body', 'variant', 'icon'], 'card', 'Surface with a title, body and optional icon.'),
  entry('checkbox', 'Checkbox', 'Forms', 'square-check', ['label', 'checked'], 'checkbox', 'Independent boolean choice.'),
  entry('chip', 'Chip', 'Data', 'tag', ['label'], 'chip', 'Small removable label.'),
  entry('code', 'Code block', 'Basics', 'file-code-2', ['code', 'filename'], null, 'Copyable source text with a filename.'),
  entry('color', 'Color picker', 'Forms', 'pipette', ['value'], null, 'Native color input paired with a hex field.'),
  entry('combobox', 'Combobox', 'Forms', 'chevrons-up-down', ['label', 'options', 'placeholder'], null, 'Editable field with a filtered option list.'),
  entry('command', 'Command palette', 'Overlays', 'command', ['items', 'placeholder'], null, 'Searchable command surface.'),
  entry('date', 'Date field', 'Forms', 'calendar-days', ['label', 'value'], null, 'Native date selection.'),
  entry('dialog', 'Dialog', 'Overlays', 'app-window', ['label', 'title', 'body'], null, 'Modal surface with focus management and Escape to close.'),
  entry('divider', 'Divider', 'Layout', 'minus', [], 'divider', 'Horizontal separator.'),
  entry('empty', 'Empty state', 'Feedback', 'inbox', ['title', 'body'], 'empty-state', 'No-content placeholder.'),
  entry('file', 'File tile', 'Data', 'file-code', ['label', 'body'], null, 'File row with an icon and description.'),
  entry('icon', 'Icon', 'Basics', 'sparkles', ['icon', 'label'], null, 'Lucide glyph inside an icon box.'),
  entry('input', 'Text input', 'Forms', 'text-cursor-input', ['label', 'type', 'value', 'placeholder'], 'input', 'Single-line text field.'),
  entry('keyboard', 'Keyboard keys', 'Basics', 'keyboard', ['keys'], null, 'Shortcut labels.'),
  entry('link', 'Link', 'Basics', 'arrow-up-right', ['label', 'href'], null, 'In-site or external link.'),
  entry('list', 'List row', 'Data', 'list', ['initials', 'title', 'body', 'meta'], null, 'Compact record for dense lists.'),
  entry('media', 'Media tile', 'Data', 'image', [], null, 'Gradient placeholder for media grids.'),
  entry('notification-dot', 'Notification dot', 'Feedback', 'circle', ['label'], null, 'Unread indicator.'),
  entry('pagination', 'Pagination', 'Actions', 'chevrons-left-right', ['page', 'total'], null, 'Previous and next page controls.'),
  entry('pill', 'Pill button', 'Actions', 'circle-dot', ['label', 'active'], 'pill', 'Compact toggle with a pressed state.'),
  entry('popover', 'Popover', 'Overlays', 'panel-top', ['label', 'content'], null, 'Anchored panel toggled by a button.'),
  entry('progress', 'Progress', 'Feedback', 'chart-no-axes-column-increasing', ['value', 'label', 'interactive'], 'progress', 'Determinate progress bar with an optional live range.'),
  entry('range', 'Range', 'Forms', 'sliders-horizontal', ['value', 'min', 'max', 'label'], null, 'Continuous value control.'),
  entry('rating', 'Rating', 'Actions', 'star', ['value', 'max', 'splits', 'label'], null, 'Star rating with keyboard and pointer input.'),
  entry('ring', 'Progress ring', 'Feedback', 'circle-dashed', ['value'], null, 'Circular progress metric.'),
  entry('search', 'Search field', 'Forms', 'search', ['placeholder'], 'search-bar', 'Query input with a clear button.'),
  entry('select', 'Select', 'Forms', 'list', ['label', 'options', 'value'], 'select', 'Choice from a short list.'),
  entry('skeleton', 'Skeleton', 'Feedback', 'loader-circle', [], null, 'Loading placeholder lines.'),
  entry('spinner', 'Spinner', 'Feedback', 'loader', ['pattern', 'size', 'speed', 'reverse', 'color', 'label'], 'spinner', 'Animated loading indicator.'),
  entry('split', 'Split view', 'Layout', 'columns-2', ['start', 'end'], 'split-view', 'Two panes with a keyboard-resizable divider.'),
  entry('stat', 'Stat tile', 'Data', 'chart-no-axes-column-increasing', ['label', 'value', 'hint'], 'stat-tile', 'Compact metric tile.'),
  entry('steps', 'Steps', 'Actions', 'list-ordered', ['current'], null, 'Ordered workflow progress.'),
  entry('swatch', 'Swatch', 'Data', 'palette', ['label', 'color'], null, 'Theme token sample.'),
  entry('switch', 'Switch', 'Forms', 'toggle-right', ['label', 'checked'], 'switch', 'Binary setting with a switch role.'),
  entry('table', 'Table', 'Data', 'table-2', ['rows'], null, 'Compact data grid.'),
  entry('tabs', 'Tabs', 'Actions', 'panels-top-left', ['items'], null, 'Keyboard-operable tab list.'),
  entry('textarea', 'Textarea', 'Forms', 'align-left', ['label', 'rows', 'maxlength', 'placeholder', 'value'], 'textarea', 'Multi-line text field.'),
  entry('timeline', 'Timeline', 'Data', 'git-commit-horizontal', ['items'], null, 'Ordered events with status dots.'),
  entry('toast', 'Toast', 'Feedback', 'bell-ring', ['label', 'message', 'accent'], 'toast', 'Non-blocking notice trigger.'),
  entry('tooltip', 'Tooltip', 'Overlays', 'message-circle', ['label', 'content'], 'tooltip', 'Hover and focus hint.'),
  entry('tree', 'Tree view', 'Data', 'list-tree', ['items'], null, 'File or category hierarchy.'),
  entry('upload', 'File upload', 'Forms', 'upload', ['label', 'multiple'], 'file-uploader', 'Click, keyboard and drag-and-drop file target.'),
  entry('radio', 'Radio group', 'Forms', 'circle-dot', ['label', 'options', 'value'], 'radio', 'Single choice from a visible set.'),
  entry('carousel', 'Carousel', 'Media', 'gallery-horizontal', ['label', 'slides', 'index'], null, 'Slide deck with previous, next, dots, keyboard and swipe input.'),
  entry('calendar', 'Calendar', 'Productivity', 'calendar', ['label', 'month', 'selected'], null, 'Month grid with keyboard navigation and selectable days.'),
  entry('context-menu', 'Context menu', 'Overlays', 'mouse-pointer-2', ['label', 'items'], null, 'Right-click and keyboard menu.'),
  entry('drawer', 'Drawer', 'Overlays', 'panel-left', ['label', 'side', 'title', 'body'], null, 'Side sheet with focus handling and Escape to close.'),
  entry('segmented-control', 'Segmented control', 'Navigation', 'columns-3', ['label', 'items', 'value'], null, 'Mutually exclusive views with arrow-key selection.')
];

export const ELEMENT_IDS = ELEMENTS.map(item => item.id);
export const BY_ID = Object.fromEntries(ELEMENTS.map(item => [item.id, item]));

/* Studio patterns that are composed layouts rather than single elements.
   They intentionally do not appear in the element gallery or runtime. */
export const PREACT_ONLY = [
  ['alert-list', 'Composed list of alerts.'],
  ['audio-card', 'Media card composition.'],
  ['autocomplete', 'Composite search field with a result panel.'],
  ['avatar-group', 'Composition of several avatars.'],
  ['avatar-stack', 'Overlapping avatar composition.'],
  ['chart-line', 'Chart composition, not a single element.'],
  ['chat-layout', 'Page-level chat composition.'],
  ['code-editor', 'Full editor surface with toolbar and status.'],
  ['commit-graph', 'Developer visualisation composition.'],
  ['dashboard', 'Page-level metric composition.'],
  ['email-folder', 'Mail list composition.'],
  ['file-grid', 'Grid composition of file tiles.'],
  ['follow-button', 'Social action pattern composed from buttons.'],
  ['gauge', 'Chart composition using a ring.'],
  ['like-button', 'Social action pattern with count.'],
  ['log-viewer', 'Developer log composition.'],
  ['mail-composer', 'Page-level mail composition.'],
  ['markdown-editor', 'Editor surface composition.'],
  ['media-grid', 'Grid composition of media tiles.'],
  ['mention', 'Inline social token.'],
  ['message-composer', 'Composed input with a send action.'],
  ['message-item', 'Chat message composition.'],
  ['message-list', 'List of message items.'],
  ['metric-card', 'Dashboard metric composition.'],
  ['post-card', 'Social post composition.'],
  ['post-composer', 'Social composer composition.'],
  ['progress-bar', 'Inline chart composition around progress.'],
  ['pull-request', 'Developer review composition.'],
  ['reaction-bar', 'Group of reaction buttons.'],
  ['reaction-picker', 'Group of reaction choices.'],
  ['responsive-grid', 'Layout composition.'],
  ['rich-text-editor', 'Full editor surface with toolbar.'],
  ['social-feed', 'Page-level feed composition.'],
  ['terminal', 'Developer console composition.'],
  ['todo-list', 'Composition of task rows.'],
  ['video-card', 'Media card composition.'],
  ['video-thumbnail', 'Image and play-button composition.'],
  ['video-player', 'Media player composition.'],
  ['audio-player', 'Media player composition.'],
  ['typing-indicator', 'Chat status composition.'],
  ['code-diff', 'Developer diff composition.']
];

export const PREACT_ONLY_IDS = PREACT_ONLY.map(([id]) => id);
export const PREACT_ONLY_BY_ID = Object.fromEntries(PREACT_ONLY);

export function canonicalId(value) {
  const id = String(value || '').trim();
  return ALIASES[id] || id;
}

export function propsText(item) {
  return item.attrs.length ? item.attrs.join(', ') : 'no attributes';
}

export function codeFor(item) {
  return `<element data="${item.id}">${item.label}</element>`;
}

export function normalizeElement(item) {
  const id = canonicalId(item && item.id);
  const meta = BY_ID[id];
  if (!meta) return null;
  return {
    ...item,
    id,
    name: meta.label,
    category: meta.category,
    icon: meta.icon,
    studio: meta.studio,
    props: propsText(meta),
    note: meta.note,
    code: codeFor(meta)
  };
}
