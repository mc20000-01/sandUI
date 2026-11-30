/* Pure, dependency-free generators used by Component Studio.
   Kept separate from the Preact page so every generated snippet can be parsed
   by Node in tests without importing browser modules. */

export const CATEGORIES = ['All', 'Actions', 'Forms', 'Feedback', 'Data', 'Layout'];

export const PRESETS = [
  { label: 'Mobile', width: 375 },
  { label: 'Tablet', width: 768 },
  { label: 'Desktop', width: 1120 },
  { label: 'Full', width: 100 }
];

export const LANGUAGES = [
  { value: 'jsx', label: 'Preact / HTM (project)' },
  { value: 'jsx-standalone', label: 'Preact / HTM (standalone)' },
  { value: 'html', label: 'Legacy HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'text', label: 'Plain text' }
];

export const STATE_LABS = [
  { key: 'hover', label: 'Hover', icon: 'mouse-pointer-2' },
  { key: 'focus', label: 'Focus', icon: 'focus' },
  { key: 'active', label: 'Active', icon: 'hand' },
  { key: 'selected', label: 'Selected', icon: 'check-check' },
  { key: 'disabled', label: 'Disabled', icon: 'ban' },
  { key: 'loading', label: 'Loading', icon: 'loader-circle' },
  { key: 'success', label: 'Success', icon: 'circle-check' },
  { key: 'warning', label: 'Warning', icon: 'triangle-alert' },
  { key: 'error', label: 'Error', icon: 'circle-x' }
];

const SPINNER_PATTERNS = ['ring', 'orbit', 'comet', 'dots', 'bars', 'wave', 'grid', 'pulse', 'spiral', 'flip'];

export const CATALOG = [
  {
    id: 'button', label: 'Button', category: 'Actions', icon: 'mouse-pointer-click',
    defaults: { label: 'Continue', variant: 'primary', size: 'md', icon: 'arrow-right', iconPosition: 'left', fullWidth: false, disabled: false, loading: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'] },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'iconPosition', label: 'Icon position', type: 'select', options: ['left', 'right'] },
      { key: 'fullWidth', label: 'Full width', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
      { key: 'loading', label: 'Loading', type: 'boolean' }
    ]
  },
  {
    id: 'card', label: 'Card', category: 'Layout', icon: 'square-dashed',
    defaults: { title: 'Reusable surface', body: 'Cards share the same border, radius and spacing system.', variant: 'default', interactive: true },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['default', 'elevated', 'outlined', 'transparent'] },
      { key: 'interactive', label: 'Interactive', type: 'boolean' }
    ]
  },
  {
    id: 'pill', label: 'Pill button', category: 'Actions', icon: 'circle-dot',
    defaults: { label: 'Selected view', active: true, disabled: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'active', label: 'Active', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' }
    ]
  },
  {
    id: 'switch', label: 'Switch', category: 'Forms', icon: 'toggle-right',
    defaults: { label: 'Auto sync', checked: true, disabled: false, showLabel: true },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'checked', label: 'Checked', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' },
      { key: 'showLabel', label: 'Show label', type: 'boolean' }
    ]
  },
  {
    id: 'input', label: 'Text field', category: 'Forms', icon: 'text-cursor-input',
    defaults: { label: 'Display name', value: 'sand UI', placeholder: 'Enter a name', invalid: false, disabled: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial value', type: 'text' },
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'invalid', label: 'Invalid', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' }
    ]
  },
  {
    id: 'combobox', label: 'Combobox', category: 'Forms', icon: 'list-filter',
    defaults: { label: 'Runtime', value: 'preact', placeholder: 'Type to filter' },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial value', type: 'select', options: ['preact', 'react', 'vanilla', 'vue'] },
      { key: 'placeholder', label: 'Placeholder', type: 'text' }
    ]
  },
  {
    id: 'progress', label: 'Progress', category: 'Feedback', icon: 'chart-no-axes-column-increasing',
    defaults: { label: 'Build progress', value: 68, variant: 'primary', size: 'md', showValue: true },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'number', min: 0, max: 100 },
      { key: 'variant', label: 'Variant', type: 'select', options: ['primary', 'success', 'warning', 'error'] },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'showValue', label: 'Show value', type: 'boolean' }
    ]
  },
  {
    id: 'spinner', label: 'Spinner', category: 'Feedback', icon: 'loader-circle',
    defaults: { label: 'Syncing', pattern: 'orbit', size: 'lg', speed: 1, reverse: false, color: '#efbcd5' },
    fields: [
      { key: 'label', label: 'Accessible label', type: 'text' },
      { key: 'pattern', label: 'Pattern', type: 'select', options: SPINNER_PATTERNS },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
      { key: 'speed', label: 'Speed', type: 'select', options: [0.55, 1, 1.8] },
      { key: 'reverse', label: 'Reverse', type: 'boolean' },
      { key: 'color', label: 'Accent', type: 'color' }
    ]
  },
  {
    id: 'badge', label: 'Status badge', category: 'Data', icon: 'badge-check',
    defaults: { status: 'implemented', tone: 'primary' },
    fields: [
      { key: 'status', label: 'Status', type: 'select', options: ['submitted', 'demo', 'implemented', 'draft'] },
      { key: 'tone', label: 'Tone', type: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error', 'info'] }
    ]
  },
  {
    id: 'alert', label: 'Alert', category: 'Feedback', icon: 'triangle-alert',
    defaults: { title: 'Theme saved', body: 'Your palette is now active across every page.', tone: 'success' },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea' },
      { key: 'tone', label: 'Tone', type: 'select', options: ['success', 'warning', 'error', 'info'] }
    ]
  },
  {
    id: 'avatar', label: 'Avatar', category: 'Data', icon: 'user-round',
    defaults: { initials: 'SU', size: 'md', color: '#be97c6' },
    fields: [
      { key: 'initials', label: 'Initials', type: 'text' },
      { key: 'size', label: 'Size', type: 'select', options: ['sm', 'md', 'lg'] },
      { key: 'color', label: 'Accent', type: 'color' }
    ]
  },
  {
    id: 'datatable', label: 'Data table', category: 'Data', icon: 'table-2',
    defaults: { title: 'Runtime check', rows: 4, selectable: true, searchable: true },
    fields: [
      { key: 'title', label: 'Caption', type: 'text' },
      { key: 'rows', label: 'Rows', type: 'number', min: 1, max: 8 },
      { key: 'selectable', label: 'Selectable', type: 'boolean' },
      { key: 'searchable', label: 'Searchable', type: 'boolean' }
    ]
  },
  {
    id: 'color', label: 'Color picker', category: 'Forms', icon: 'pipette',
    defaults: { label: 'Accent color', value: '#efbcd5' },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial color', type: 'color' }
    ]
  }
];

const q = value => JSON.stringify(String(value == null ? '' : value));
const dq = value => '=${' + q(value) + '}';
const bool = value => Boolean(value);
const num = (value, fallback, min, max) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
};
const clampRows = value => Math.round(num(value, 4, 1, 8));
const safeColor = (value, fallback) => {
  const text = String(value == null ? '' : value).trim();
  if (/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(text)) return text.toLowerCase();
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(text)) return text.toLowerCase();
  return fallback;
};

export function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function componentKey(name) {
  return String(name || 'Example').replace(/[^a-z0-9]+/gi, '').replace(/^./, char => char.toUpperCase()) + 'Example';
}

export function labClasses(lab) {
  return STATE_LABS.filter(item => lab && lab[item.key]).map(item => 'is-' + item.key);
}

function importsFor(names, kitNames, standalone, usesState) {
  const lines = [];
  if (standalone) {
    lines.push('import { h } from "https://esm.sh/preact@10.26.4";');
    if (usesState) lines.push('import { useState } from "https://esm.sh/preact@10.26.4/hooks";');
    lines.push('import htm from "https://esm.sh/htm@3.1.1";');
    lines.push('', 'const html = htm.bind(h);');
  } else {
    if (usesState) lines.push('import { useState } from "https://esm.sh/preact@10.26.4/hooks";');
    lines.push('import { html' + (names.length ? ', ' + names.join(', ') : '') + ' } from "./shared.js";');
    if (kitNames.length) lines.push('import { ' + kitNames.join(', ') + ' } from "./ui-kit.js";');
  }
  return lines;
}

function wrapBody(body) {
  return [
    '    <div class=${"sand-studio-example " + previewState}>',
    body,
    '    </div>'
  ].join('\n');
}

function projectBody(entry, props, setup) {
  const classes = labClasses(setup.lab);
  const disabled = setup.lab && setup.lab.disabled;
  switch (entry.id) {
    case 'button':
      return wrapBody([
        '      <${Button} variant' + dq(props.variant) + ' size' + dq(props.size) + ' icon' + dq(props.icon || null) + ' iconPosition' + dq(props.iconPosition) + ' fullWidth={' + bool(props.fullWidth) + '} disabled={' + bool(disabled || props.disabled) + '} loading={' + bool(props.loading) + '} onClick=${handleClick}>${' + q(props.label) + '}</${Button}>'
      ].join('\n'), classes);
    case 'card':
      return wrapBody([
        '      <${Card} variant' + dq(props.variant) + ' interactive={' + bool(props.interactive) + '}>',
        '        <h2 class="text-base font-bold text-white">${' + q(props.title) + '}</h2>',
        '        <p class="text-xs text-sand-secondary">${' + q(props.body) + '}</p>',
        '      </${Card}>'
      ].join('\n'), classes);
    case 'pill':
      return wrapBody(['      <${PillButton} active=${active} disabled={' + bool(disabled || props.disabled) + '} onClick=${toggleActive}>${' + q(props.label) + '}</${PillButton}>'].join('\n'), classes);
    case 'switch':
      return wrapBody([
        '      <${Switch} checked=${enabled} label' + dq(props.label) + ' showLabel={' + bool(props.showLabel) + '} disabled={' + bool(disabled || props.disabled) + '} onChange=${setEnabled} />'
      ].join('\n'), classes);
    case 'input':
      return wrapBody([
        '      <label class="sand-field">',
        '        <span class="sand-field-label">${' + q(props.label) + '}</span>',
        '        <input class=${inputClass} value=${value} placeholder' + dq(props.placeholder) + ' disabled={' + bool(disabled || props.disabled) + '} onInput=${handleInput} />',
        '      </label>'
      ].join('\n'), classes);
    case 'combobox':
      return wrapBody([
        '      <${Combobox} label' + dq(props.label) + ' placeholder' + dq(props.placeholder) + ' options=${options} value=${value} onChange=${setValue} />'
      ].join('\n'), classes);
    case 'progress':
      return wrapBody([
        '      <${Progress} label' + dq(props.label) + ' value=${value} variant' + dq(props.variant) + ' size' + dq(props.size) + ' showValue={' + bool(props.showValue) + '} />',
        '      <input type="range" min="0" max="100" value=${value} onInput=${handleRange} aria-label="Adjust progress" class="sand-color-slider mt-3" />'
      ].join('\n'), classes);
    case 'spinner':
      return wrapBody([
        '      <${Spinner} pattern' + dq(props.pattern) + ' size' + dq(props.size) + ' speed={' + num(props.speed, 1, 0.25, 4) + '} reverse={' + bool(props.reverse) + '} color' + dq(safeColor(props.color, '#efbcd5')) + ' label' + dq(props.label) + ' />'
      ].join('\n'), classes);
    case 'badge':
      return wrapBody(['      <${StatusBadge} status' + dq(props.status) + ' tone' + dq(props.tone) + ' />'].join('\n'), classes);
    case 'alert':
      return wrapBody([
        '      ${visible ? html`',
        '        <div class=${alertClass}>',
        '          <strong class="text-sm font-bold text-white">${' + q(props.title) + '}</strong>',
        '          <p class="text-xs text-sand-secondary">${' + q(props.body) + '}</p>',
        '          <button type="button" onClick=${dismiss} aria-label="Dismiss alert">x</button>',
        '        </div>',
        '      ` : html`<${Button} onClick=${restore}>Restore alert</${Button}>`}'
      ].join('\n'), classes);
    case 'avatar':
      return wrapBody([
        '      <span class=${avatarClass} style=${avatarStyle}>${' + q(props.initials) + '}</span>'
      ].join('\n'), classes);
    case 'datatable':
      return wrapBody([
        '      <p class="text-xs text-sand-secondary">${' + q(props.title) + '}</p>',
        '      <${DataTable} columns=${columns} rows=${rows} searchable={' + bool(props.searchable) + '} selectable={' + bool(props.selectable) + '} pageSize={3} />'
      ].join('\n'), classes);
    case 'color':
      return wrapBody(['      <${ColorPicker} label' + dq(props.label) + ' value=${color} onChange=${setColor} />'].join('\n'), classes);
    default:
      return wrapBody(['      <p>Choose a component in Studio.</p>'], classes);
  }
}

function projectSetup(entry, props, shared, kit) {
  const lines = [];
  switch (entry.id) {
    case 'button':
      shared.push('Button');
      lines.push('  const [disabled, setDisabled] = useState(' + bool(props.disabled) + ');');
      lines.push('  const [loading, setLoading] = useState(' + bool(props.loading) + ');');
      lines.push('  const handleClick = () => window.showToast && window.showToast(' + q(props.label + ' pressed') + ', "mint");');
      lines.push('  const toggleDisabled = () => setDisabled(value => !value);');
      lines.push('  const toggleLoading = () => setLoading(value => !value);');
      break;
    case 'card':
      shared.push('Card');
      break;
    case 'pill':
      shared.push('PillButton');
      lines.push('  const [active, setActive] = useState(' + bool(props.active) + ');');
      lines.push('  const toggleActive = () => setActive(value => !value);');
      break;
    case 'switch':
      shared.push('Switch');
      lines.push('  const [enabled, setEnabled] = useState(' + bool(props.checked) + ');');
      break;
    case 'input':
      lines.push('  const [value, setValue] = useState(' + q(props.value) + ');');
      lines.push('  const handleInput = event => setValue(event.currentTarget.value);');
      lines.push('  const inputClass = ' + q('sand-input ' + (props.invalid ? 'is-invalid' : '')) + ';');
      break;
    case 'combobox':
      kit.push('Combobox');
      lines.push('  const options = [' + ['preact', 'react', 'vanilla', 'vue'].map(value => '{ value: ' + q(value) + ', label: ' + q(value[0].toUpperCase() + value.slice(1)) + ' }').join(', ') + '];');
      lines.push('  const [value, setValue] = useState(' + q(props.value) + ');');
      break;
    case 'progress':
      shared.push('Progress');
      lines.push('  const [value, setValue] = useState(' + num(props.value, 68, 0, 100) + ');');
      lines.push('  const handleRange = event => setValue(Number(event.currentTarget.value));');
      break;
    case 'spinner':
      shared.push('Spinner');
      break;
    case 'badge':
      shared.push('StatusBadge');
      break;
    case 'alert':
      shared.push('Button');
      lines.push('  const [visible, setVisible] = useState(true);');
      lines.push('  const dismiss = () => setVisible(false);');
      lines.push('  const restore = () => setVisible(true);');
      lines.push('  const alertClass = ' + q('sand-card p-4 flex flex-wrap items-start gap-3 sand-alert-' + props.tone) + ';');
      break;
    case 'avatar':
      lines.push('  const avatarClass = ' + q('sand-avatar sand-avatar--' + props.size) + ';');
      lines.push('  const avatarStyle = ' + q('background:' + safeColor(props.color, '#be97c6') + ';color:#14121a') + ';');
      break;
    case 'datatable':
      kit.push('DataTable');
      lines.push('  const rows = [' + Array.from({ length: clampRows(props.rows) }, (_, index) => '{ id: ' + (index + 1) + ', name: ' + q('Service ' + (index + 1)) + ', status: ' + q(index % 2 ? 'online' : 'idle') + ', owner: ' + q(index % 2 ? 'ops' : 'platform') + ' }').join(', ') + '];');
      lines.push('  const columns = [{ key: "name", label: "Name" }, { key: "status", label: "Status" }, { key: "owner", label: "Owner" }];');
      break;
    case 'color':
      kit.push('ColorPicker');
      lines.push('  const [color, setColor] = useState(' + q(safeColor(props.value, '#efbcd5')) + ');');
      break;
    default:
      break;
  }
  return lines;
}

function standaloneBody(entry, props, lab) {
  const classes = labClasses(lab);
  const disabled = lab && lab.disabled;
  switch (entry.id) {
    case 'button':
      return wrapBody([
        '      <button type="button" class=${buttonClass} disabled={' + bool(disabled || props.disabled) + '} onClick=${handleClick}>${' + q(props.label) + '}</button>'
      ].join('\n'), classes);
    case 'card':
      return wrapBody([
        '      <div class=${cardClass}>',
        '        <h2 class="text-base font-bold text-white">${' + q(props.title) + '}</h2>',
        '        <p class="text-xs text-sand-secondary">${' + q(props.body) + '}</p>',
        '      </div>'
      ].join('\n'), classes);
    case 'pill':
      return wrapBody(['      <button type="button" class=${pillClass} aria-pressed=${active} disabled={' + bool(disabled || props.disabled) + '} onClick=${toggleActive}>${' + q(props.label) + '}</button>'].join('\n'), classes);
    case 'switch':
      return wrapBody([
        '      <div class="flex items-center gap-3">',
        '        <button type="button" class=${switchClass} role="switch" aria-checked=${enabled} aria-label' + dq(props.label) + ' disabled={' + bool(disabled || props.disabled) + '} onClick=${toggleEnabled}><span class="sand-switch-thumb" aria-hidden="true"></span></button>',
        props.showLabel ? '        <span class="text-xs text-sand-secondary">${' + q(props.label) + '}</span>' : '',
        '      </div>'
      ].filter(Boolean).join('\n'), classes);
    case 'input':
      return wrapBody([
        '      <label class="sand-field">',
        '        <span class="sand-field-label">${' + q(props.label) + '}</span>',
        '        <input class=${inputClass} value=${value} placeholder' + dq(props.placeholder) + ' disabled={' + bool(disabled || props.disabled) + '} onInput=${handleInput} />',
        '      </label>'
      ].join('\n'), classes);
    case 'combobox':
      return wrapBody([
        '      <label class="sand-field">',
        '        <span class="sand-field-label">${' + q(props.label) + '}</span>',
        '        <select class="sand-select" value=${value} onChange=${handleSelect}>${options.map(option => html`<option value=${option.value}>${option.label}</option>`)}</select>',
        '      </label>'
      ].join('\n'), classes);
    case 'progress':
      return wrapBody([
        '      <div class="sand-progress" role="progressbar" aria-label' + dq(props.label) + ' aria-valuenow=${value} aria-valuemin="0" aria-valuemax="100"><div class="theme-bg-primary h-full" style=${progressStyle}></div></div>',
        '      <input type="range" min="0" max="100" value=${value} onInput=${handleRange} aria-label="Adjust progress" class="sand-color-slider mt-3" />'
      ].join('\n'), classes);
    case 'spinner':
      return wrapBody(['      <div class=${spinnerClass} style=${spinnerStyle} role="status" aria-label' + dq(props.label) + '></div>'].join('\n'), classes);
    case 'badge':
      return wrapBody(['      <span class=${badgeClass}>${' + q(props.status) + '}</span>'].join('\n'), classes);
    case 'alert':
      return wrapBody([
        '      ${visible ? html`',
        '        <div class=${alertClass}>',
        '          <strong>${' + q(props.title) + '}</strong>',
        '          <p>${' + q(props.body) + '}</p>',
        '          <button type="button" onClick=${dismiss} aria-label="Dismiss alert">x</button>',
        '        </div>',
        '      ` : html`<button type="button" onClick=${restore}>Restore alert</button>`}'
      ].join('\n'), classes);
    case 'avatar':
      return wrapBody(['      <span class=${avatarClass} style=${avatarStyle}>${' + q(props.initials) + '}</span>'].join('\n'), classes);
    case 'datatable':
      return wrapBody([
        '      <p class="text-xs text-sand-secondary">${' + q(props.title) + '}</p>',
        '      <table class="sand-table w-full text-xs">',
        '        <thead><tr><th>Name</th><th>Status</th><th>Owner</th></tr></thead>',
        '        <tbody>${rows.map(row => html`<tr key=${row.id}><td>${row.name}</td><td>${row.status}</td><td>${row.owner}</td></tr>`)}</tbody>',
        '      </table>'
      ].join('\n'), classes);
    case 'color':
      return wrapBody([
        '      <label class="sand-field">',
        '        <span class="sand-field-label">${' + q(props.label) + '}</span>',
        '        <input type="color" value=${color} onInput=${handleColor} />',
        '      </label>'
      ].join('\n'), classes);
    default:
      return wrapBody(['      <p>Choose a component in Studio.</p>'], classes);
  }
}

function standaloneSetup(entry, props, lab) {
  const lines = [];
  switch (entry.id) {
    case 'button':
      lines.push('  const buttonClass = ' + q('sand-btn sand-btn--' + props.variant + ' sand-btn--' + props.size + (props.fullWidth ? ' w-full' : '')) + ';');
      lines.push('  const handleClick = () => window.showToast && window.showToast(' + q(props.label + ' pressed') + ', "mint");');
      break;
    case 'card':
      lines.push('  const cardClass = ' + q('sand-card sand-card--' + props.variant + (props.interactive ? ' sand-card-interactive' : '')) + ';');
      break;
    case 'pill':
      lines.push('  const [active, setActive] = useState(' + bool(props.active) + ');');
      lines.push('  const toggleActive = () => setActive(value => !value);');
      lines.push('  const pillClass = ' + q('sand-pill-button' + (props.active ? ' active' : '')) + ';');
      lines.push('  const activeLabel = active;');
      break;
    case 'switch':
      lines.push('  const [enabled, setEnabled] = useState(' + bool(props.checked) + ');');
      lines.push('  const toggleEnabled = () => setEnabled(value => !value);');
      lines.push('  const switchClass = ' + q('sand-switch has-thumb' + (props.checked ? ' on' : '')) + ';');
      break;
    case 'input':
      lines.push('  const [value, setValue] = useState(' + q(props.value) + ');');
      lines.push('  const handleInput = event => setValue(event.currentTarget.value);');
      lines.push('  const inputClass = ' + q('sand-input ' + (props.invalid ? 'is-invalid' : '')) + ';');
      break;
    case 'combobox': {
      const options = ['preact', 'react', 'vanilla', 'vue'];
      lines.push('  const options = [' + options.map(value => '{ value: ' + q(value) + ', label: ' + q(value[0].toUpperCase() + value.slice(1)) + ' }').join(', ') + '];');
      lines.push('  const [value, setValue] = useState(' + q(props.value) + ');');
      lines.push('  const handleSelect = event => setValue(event.currentTarget.value);');
      break;
    }
    case 'progress':
      lines.push('  const [value, setValue] = useState(' + num(props.value, 68, 0, 100) + ');');
      lines.push('  const handleRange = event => setValue(Number(event.currentTarget.value));');
      lines.push('  const progressStyle = `width:${value}%`;');
      break;
    case 'spinner':
      lines.push('  const spinnerClass = ' + q('sand-spinner sand-spinner--' + props.pattern + ' sand-spinner--' + props.size) + ';');
      lines.push('  const spinnerStyle = ' + q('--spinner-duration:' + num(props.speed, 1, 0.25, 4) + 's;--spinner-direction:' + (props.reverse ? 'reverse' : 'normal') + ';color:' + safeColor(props.color, '#efbcd5')) + ';');
      break;
    case 'badge':
      lines.push('  const badgeClass = ' + q('sand-chip sand-chip--' + props.tone) + ';');
      break;
    case 'alert':
      lines.push('  const [visible, setVisible] = useState(true);');
      lines.push('  const dismiss = () => setVisible(false);');
      lines.push('  const restore = () => setVisible(true);');
      lines.push('  const alertClass = ' + q('sand-card p-4 flex flex-wrap gap-3 sand-alert-' + props.tone) + ';');
      break;
    case 'avatar':
      lines.push('  const avatarClass = ' + q('sand-avatar sand-avatar--' + props.size) + ';');
      lines.push('  const avatarStyle = ' + q('background:' + safeColor(props.color, '#be97c6') + ';color:#14121a') + ';');
      break;
    case 'datatable':
      lines.push('  const rows = [' + Array.from({ length: clampRows(props.rows) }, (_, index) => '{ id: ' + (index + 1) + ', name: ' + q('Service ' + (index + 1)) + ', status: ' + q(index % 2 ? 'online' : 'idle') + ', owner: ' + q(index % 2 ? 'ops' : 'platform') + ' }').join(', ') + '];');
      break;
    case 'color':
      lines.push('  const [color, setColor] = useState(' + q(safeColor(props.value, '#efbcd5')) + ');');
      lines.push('  const handleColor = event => setColor(event.currentTarget.value);');
      break;
    default:
      break;
  }
  return lines;
}

export function generateJsx(entry, props, lab, options) {
  const opts = options || {};
  const standalone = opts.standalone === true || opts.language === 'jsx-standalone';
  const name = componentKey(entry.label || entry.id);
  const shared = [];
  const kit = [];
  const setupLines = standalone ? standaloneSetup(entry, props, lab) : projectSetup(entry, props, shared, kit);
  const usesState = setupLines.some(line => line.includes('useState'));
  const head = importsFor(Array.from(new Set(shared)), Array.from(new Set(kit)), standalone, usesState);
  const wrapperClasses = labClasses(lab);
  const lines = head.concat([
    '',
    'export default function ' + name + '() {',
    '  const previewState = ' + q(wrapperClasses.join(' ')) + ';',
    ...setupLines,
    '',
    '  return html`',
    standalone ? standaloneBody(entry, props, lab) : projectBody(entry, props, { lab: lab }),
    '  `;',
    '}'
  ]);
  return lines.filter((line, index) => line !== '' || (index > 0 && lines[index - 1] !== '')).join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

export function generateHtml(entry, props, lab) {
  const classes = ['sand-studio-example'].concat(labClasses(lab));
  const value = key => escapeHtml(props[key]);
  const number = (key, fallback, min, max) => escapeHtml(num(props[key], fallback, min, max));
  let body;
  switch (entry.id) {
    case 'button':
      body = '<button type="button" class="sand-btn sand-btn--' + value('variant') + ' sand-btn--' + value('size') + (props.fullWidth ? ' w-full' : '') + '"' + (props.disabled || lab.disabled ? ' disabled' : '') + '>' + (props.icon ? '<i data-lucide="' + value('icon') + '"></i>' : '') + value('label') + '</button>';
      break;
    case 'card':
      body = '<div class="sand-card sand-card--' + value('variant') + (props.interactive ? ' sand-card-interactive' : '') + '"><h2 class="text-base font-bold text-white">' + value('title') + '</h2><p class="text-xs text-sand-secondary">' + value('body') + '</p></div>';
      break;
    case 'pill':
      body = '<button type="button" class="sand-pill-button' + (props.active ? ' active' : '') + '" aria-pressed="' + (props.active ? 'true' : 'false') + '"' + (props.disabled || lab.disabled ? ' disabled' : '') + '>' + value('label') + '</button>';
      break;
    case 'switch':
      body = (props.showLabel ? '<span class="text-xs text-sand-secondary">' + value('label') + '</span>' : '') + '<button type="button" class="sand-switch has-thumb' + (props.checked ? ' on' : '') + '" role="switch" aria-checked="' + (props.checked ? 'true' : 'false') + '" aria-label="' + value('label') + '"' + (props.disabled || lab.disabled ? ' disabled' : '') + '><span class="sand-switch-thumb" aria-hidden="true"></span></button>';
      break;
    case 'input':
      body = '<label class="sand-field"><span class="sand-field-label">' + value('label') + '</span><input class="sand-input' + (props.invalid ? ' is-invalid' : '') + '" value="' + value('value') + '" placeholder="' + value('placeholder') + '"' + (props.disabled || lab.disabled ? ' disabled' : '') + ' /></label>';
      break;
    case 'combobox':
      body = '<element data="combobox" label="' + value('label') + '" placeholder="' + value('placeholder') + '" options="preact,react,vanilla,vue" value="' + value('value') + '">' + value('label') + '</element>';
      break;
    case 'progress': {
      const progress = number('value', 68, 0, 100);
      body = '<div class="sand-progress" role="progressbar" aria-label="' + value('label') + '" aria-valuenow="' + progress + '" aria-valuemin="0" aria-valuemax="100"><div class="theme-bg-primary" style="width:' + progress + '%"></div></div>';
      if (props.showValue) body += '<span class="text-xs text-sand-secondary">' + progress + '%</span>';
      break;
    }
    case 'spinner':
      body = '<element data="spinner" pattern="' + value('pattern') + '" size="' + value('size') + '" speed="' + number('speed', 1, 0.25, 4) + '" reverse="' + bool(props.reverse) + '" color="' + escapeHtml(safeColor(props.color, '#efbcd5')) + '" label="' + value('label') + '">' + value('label') + '</element>';
      break;
    case 'badge':
      body = '<span class="sand-chip sand-chip--' + value('tone') + '">' + value('status') + '</span>';
      break;
    case 'alert':
      body = '<div class="sand-card p-4 flex flex-wrap gap-3 sand-alert-' + value('tone') + '"><strong class="text-sm font-bold text-white">' + value('title') + '</strong><p class="text-xs text-sand-secondary">' + value('body') + '</p></div>';
      break;
    case 'avatar':
      body = '<span class="sand-avatar sand-avatar--' + value('size') + '" style="background:' + escapeHtml(safeColor(props.color, '#be97c6')) + ';color:#14121a">' + value('initials') + '</span>';
      break;
    case 'datatable': {
      const rows = Array.from({ length: clampRows(props.rows) }, (_, index) => '<tr><td>Service ' + (index + 1) + '</td><td>' + (index % 2 ? 'online' : 'idle') + '</td><td>' + (index % 2 ? 'ops' : 'platform') + '</td></tr>').join('');
      body = '<div class="w-full"><p class="text-xs text-sand-secondary">' + value('title') + '</p><table class="sand-table w-full text-xs"><thead><tr><th>Name</th><th>Status</th><th>Owner</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      break;
    }
    case 'color':
      body = '<label class="sand-field"><span class="sand-field-label">' + value('label') + '</span><input type="color" value="' + escapeHtml(safeColor(props.value, '#efbcd5')) + '" /></label>';
      break;
    default:
      body = '<div class="sand-card"><p class="text-xs text-sand-secondary">Use the Preact / HTM output for this component.</p></div>';
  }
  return '<div class="' + escapeHtml(classes.join(' ')) + '">\n  ' + body + '\n</div>\n';
}

export function generateCss(entry, props, lab) {
  const accent = safeColor(props.color || props.value, '#efbcd5');
  const lines = [
    '.sand-studio-example {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  flex-wrap: wrap;',
    '  gap: 8px;',
    '  padding: 16px;',
    '  border: 1px solid var(--sand-border-default);',
    '  border-radius: 12px;',
    '  background: var(--sand-surface);',
    '  color: var(--sand-text-primary);',
    '  --example-accent: ' + accent + ';',
    '}',
    '',
    '.sand-studio-example > * {',
    '  max-width: 100%;',
    '}'
  ];
  labClasses(lab).forEach(key => {
    lines.push('', '.sand-studio-example.is-' + key + ' {');
    lines.push('  outline: 2px solid var(--example-accent);');
    lines.push('  outline-offset: 2px;');
    lines.push('}');
  });
  return lines.join('\n') + '\n';
}

export function generateText(entry, props, lab) {
  const fields = Object.keys(props).map(key => '  ' + key + ': ' + JSON.stringify(props[key])).join('\n');
  const states = labClasses(lab).join(', ') || 'default';
  return entry.label + '\nCategory: ' + entry.category + '\nProps:\n' + fields + '\nState lab: ' + states + '\n';
}

export function formatCode(source) {
  return String(source == null ? '' : source).split('\n').map(line => line.replace(/\s+$/, '')).join('\n');
}

function balanced(code, open, close) {
  let depth = 0;
  for (const char of code) {
    if (char === open) depth += 1;
    if (char === close) depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

export function validateGenerated(code, language) {
  const source = String(code == null ? '' : code);
  const issues = [];
  if (!source.trim()) return ['Generated output is empty.'];
  if (language === 'jsx' || language === 'jsx-standalone') {
    const names = [];
    let match;
    const importPattern = /\bimport\s+\{([^}]+)\}\s+from/g;
    while ((match = importPattern.exec(source)) !== null) {
      match[1].split(',').map(part => part.trim().split(/\s+as\s+/).pop()).filter(Boolean).forEach(name => names.push(name));
    }
    names.forEach(name => {
      if (names.indexOf(name) !== names.lastIndexOf(name)) issues.push('Duplicate import binding: ' + name);
    });
    if (!/return\s+html`/.test(source)) issues.push('Missing return html template.');
    if (!/export\s+default\s+function\s+[A-Za-z_$]/.test(source)) issues.push('Missing default component export.');
    if (!balanced(source, '{', '}')) issues.push('Unbalanced braces.');
    if (!balanced(source, '(', ')')) issues.push('Unbalanced parentheses.');
    if (!balanced(source, '[', ']')) issues.push('Unbalanced brackets.');
  } else if (language === 'html') {
    if (/\son[a-z]+\s*=/i.test(source)) issues.push('Inline event handlers are not allowed.');
    if (/javascript\s*:/i.test(source)) issues.push('javascript: URLs are not allowed.');
    if (/<script\b/i.test(source)) issues.push('Embedded scripts are not allowed.');
    if (!balanced(source, '<', '>')) issues.push('Unbalanced angle brackets.');
  } else if (language === 'css') {
    if (!balanced(source, '{', '}')) issues.push('Unbalanced CSS braces.');
    if (/expression\s*\(|javascript\s*:/i.test(source)) issues.push('Unsafe CSS expression detected.');
  }
  return issues;
}

export const GENERATOR_IDS = CATALOG.map(entry => entry.id);
