/* Studio: an interactive component browser, inspector, state lab and code generator. */
import { useState, useEffect, useMemo } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Button, Card, PageHead, SectionTitle, PillButton, Switch, Progress,
  StatusBadge, Link, CodeBlock, EmptyState, useIcons, Spinner, SPINNER_PATTERNS
} from './shared.js';
import { DataTable, Combobox, ColorPicker } from './ui-kit.js';

const CATEGORIES = ['All', 'Actions', 'Forms', 'Feedback', 'Data', 'Layout'];
const PRESETS = [
  { label: 'Mobile', width: 375 },
  { label: 'Tablet', width: 768 },
  { label: 'Desktop', width: 1120 },
  { label: 'Full', width: 100 }
];
const LANGUAGES = [
  { value: 'jsx', label: 'Preact / HTM' },
  { value: 'html', label: 'Legacy HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'text', label: 'Plain text' }
];
const STATE_LABS = [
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

const CATALOG = [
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
      { key: 'pattern', label: 'Pattern', type: 'select', options: SPINNER_PATTERNS.map(item => item.value) },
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

const escapeHtml = value => String(value == null ? '' : value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function highlightCode(source) {
  const code = String(source || '');
  const pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b(?:import|from|export|default|function|const|let|return|new|true|false|null|undefined)\b)|(\b(?:useState|useEffect|html|Button|Card|PillButton|Switch|Progress|Spinner|StatusBadge|DataTable|Combobox|ColorPicker)\b)/g;
  let output = '';
  let last = 0;
  let match;
  while ((match = pattern.exec(code)) !== null) {
    output += escapeHtml(code.slice(last, match.index));
    const cls = match[1] ? 'tok-comment' : match[2] ? 'tok-string' : match[3] ? 'tok-keyword' : 'tok-component';
    output += '<span class="' + cls + '">' + escapeHtml(match[0]) + '</span>';
    last = match.index + match[0].length;
  }
  output += escapeHtml(code.slice(last));
  return output;
}

function formatCode(source) {
  let depth = 0;
  let inTemplate = false;
  return String(source || '').split('\n').map(raw => {
    const line = raw.trim();
    if (!line) return '';
    if (!inTemplate && /^[}\])]/.test(line)) depth = Math.max(0, depth - 1);
    const output = '  '.repeat(depth) + line;
    if (!inTemplate) {
      const ticks = (line.match(/`/g) || []).length;
      if (ticks % 2 === 1) inTemplate = !inTemplate;
      if (/[{([]$/.test(line) && !inTemplate) depth += 1;
    } else if (/`$/.test(line)) {
      inTemplate = false;
    }
    return output;
  }).join('\n');
}

function componentKey(name) {
  return name.replace(/[^a-z0-9]+/gi, '').replace(/^./, char => char.toUpperCase()) + 'Example';
}

function selectedFromQuery() {
  try {
    const slug = new URLSearchParams(window.location.search).get('component');
    if (!slug) return 'button';
    return CATALOG.some(entry => entry.id === slug) ? slug : 'button';
  } catch (err) { return 'button'; }
}

function generatedImports(names, kitNames) {
  const lines = [
    'import { h } from "https://esm.sh/preact@10.26.4";',
    'import { useState } from "https://esm.sh/preact@10.26.4/hooks";',
    'import htm from "https://esm.sh/htm@3.1.1";'
  ];
  if (names.length) lines.push('import { html, ' + names.join(', ') + ' } from "./shared.js";');
  else lines.push('import { html } from "./shared.js";');
  if (kitNames && kitNames.length) lines.push('import { ' + kitNames.join(', ') + ' } from "./ui-kit.js";');
  return lines;
}

function generateJsx(entry, props, lab) {
  const name = componentKey(entry.label);
  const q = value => JSON.stringify(String(value == null ? '' : value));
  const labClasses = Object.keys(lab).filter(key => lab[key]).map(key => 'is-' + key);
  const labLine = labClasses.length ? '  const previewState = ' + q(labClasses.join(' ')) + ';' : '  const previewState = "";';
  let shared = ['html'];
  let kit = [];
  let setup = '';
  let body = '';

  switch (entry.id) {
    case 'button':
      shared.push('Button', 'Icon');
      setup = [
        '  const [disabled, setDisabled] = useState(' + String(props.disabled) + ');',
        '  const [loading, setLoading] = useState(' + String(props.loading) + ');',
        '  const handleClick = () => {',
        '    window.showToast && window.showToast(' + q(props.label + ' pressed') + ', "mint");',
        '  };',
        '  const toggleDisabled = () => setDisabled(value => !value);',
        '  const toggleLoading = () => setLoading(value => !value);'
      ].join('\n');
      body = [
        '    <${Button}',
        '      variant=' + q(props.variant),
        '      size=' + q(props.size),
        '      icon=' + q(props.icon),
        '      iconPosition=' + q(props.iconPosition),
        '      fullWidth={' + String(props.fullWidth) + '}',
        '      disabled=${disabled}',
        '      loading=${loading}',
        '      onClick=${handleClick}',
        '    >' + escapeHtml(props.label) + '</${Button}>',
        '    <div class="flex gap-2 mt-3">',
        '      <button type="button" onClick=${toggleDisabled}>Toggle disabled</button>',
        '      <button type="button" onClick=${toggleLoading}>Toggle loading</button>',
        '    </div>'
      ].join('\n');
      break;
    case 'card':
      shared.push('Card', 'Icon');
      body = [
        '    <${Card} variant=' + q(props.variant) + ' interactive={' + String(props.interactive) + '}>',
        '      <div class="sand-icon-box lavender"><${Icon} name="layers" /></div>',
        '      <h2 class="text-base font-bold text-white">' + escapeHtml(props.title) + '</h2>',
        '      <p class="text-xs text-sand-secondary">' + escapeHtml(props.body) + '</p>',
        '    </${Card}>'
      ].join('\n');
      break;
    case 'pill':
      shared.push('PillButton');
      setup = '  const [active, setActive] = useState(' + String(props.active) + ');';
      body = '    <${PillButton} active=${active} disabled={' + String(props.disabled) + '} onClick=${() => setActive(value => !value)}>' + escapeHtml(props.label) + '</${PillButton}>';
      break;
    case 'switch':
      shared.push('Switch');
      setup = '  const [enabled, setEnabled] = useState(' + String(props.checked) + ');';
      body = [
        '    <${Switch}',
        '      checked=${enabled}',
        '      label=' + q(props.label),
        '      showLabel={' + String(props.showLabel) + '}',
        '      disabled={' + String(props.disabled) + '}',
        '      onChange=${setEnabled}',
        '    />'
      ].join('\n');
      break;
    case 'input':
      setup = [
        '  const [value, setValue] = useState(' + q(props.value) + ');',
        '  const handleInput = event => setValue(event.currentTarget.value);'
      ].join('\n');
      body = [
        '    <label class="sand-field">',
        '      <span class="sand-field-label">' + escapeHtml(props.label) + '</span>',
        '      <input',
        '        class="sand-input ' + (props.invalid ? 'is-invalid' : '') + '"',
        '        value=${value}',
        '        placeholder=' + q(props.placeholder),
        '        disabled={' + String(props.disabled) + '}',
        '        onInput=${handleInput}',
        '      />',
        '    </label>'
      ].join('\n');
      break;
    case 'combobox': {
      kit.push('Combobox');
      const options = ['preact', 'react', 'vanilla', 'vue'].map(value => '      { value: ' + q(value) + ', label: ' + q(value[0].toUpperCase() + value.slice(1)) + ' }').join(',\n');
      setup = [
        '  const options = [',
        options,
        '  ];',
        '  const [value, setValue] = useState(' + q(props.value) + ');'
      ].join('\n');
      body = [
        '    <${Combobox}',
        '      label=' + q(props.label),
        '      placeholder=' + q(props.placeholder),
        '      options=${options}',
        '      value=${value}',
        '      onChange=${setValue}',
        '    />'
      ].join('\n');
      break;
    }
    case 'progress':
      shared.push('Progress');
      setup = [
        '  const [value, setValue] = useState(' + Number(props.value) + ');',
        '  const handleRange = event => setValue(Number(event.currentTarget.value));'
      ].join('\n');
      body = [
        '    <${Progress}',
        '      label=' + q(props.label),
        '      value=${value}',
        '      variant=' + q(props.variant),
        '      size=' + q(props.size),
        '      showValue={' + String(props.showValue) + '}',
        '    />',
        '    <input type="range" min="0" max="100" value=${value} onInput=${handleRange} aria-label="Adjust progress" class="sand-color-slider mt-3" />'
      ].join('\n');
      break;
    case 'spinner':
      shared.push('Spinner');
      body = [
        '    <${Spinner}',
        '      pattern=' + q(props.pattern),
        '      size=' + q(props.size),
        '      speed={' + Number(props.speed) + '}',
        '      reverse={' + String(props.reverse) + '}',
        '      color=' + q(props.color),
        '      label=' + q(props.label),
        '    />'
      ].join('\n');
      break;
    case 'badge':
      shared.push('StatusBadge');
      body = '    <${StatusBadge} status=' + q(props.status) + ' tone=' + q(props.tone) + ' />';
      break;
    case 'alert':
      shared.push('Card', 'Icon');
      setup = '  const [visible, setVisible] = useState(true);';
      body = [
        '  if (!visible) return html`<${Button} onClick=${() => setVisible(true)}>Restore alert</${Button}>`;',
        '  return html`',
        '    <${Card} class="sand-alert sand-alert--' + props.tone + ' flex gap-3">',
        '      <${Icon} name="circle-check" />',
        '      <div>',
        '        <h2 class="text-sm font-bold text-white">' + escapeHtml(props.title) + '</h2>',
        '        <p class="text-xs text-sand-secondary">' + escapeHtml(props.body) + '</p>',
        '      </div>',
        '      <button type="button" onClick=${() => setVisible(false)} aria-label="Dismiss alert">x</button>',
        '    </${Card}>'
      ].join('\n');
      shared.push('Button');
      break;
    case 'avatar':
      body = [
        '    <span class="sand-avatar sand-avatar--' + props.size + '" style="background:' + q(props.color) + ';color:#14121a">',
        '      ' + escapeHtml(props.initials),
        '    </span>'
      ].join('\n');
      break;
    case 'datatable': {
      kit.push('DataTable');
      const count = Math.max(1, Math.min(8, Number(props.rows) || 4));
      const rows = Array.from({ length: count }, (_, index) => '      { id: ' + (index + 1) + ', name: ' + q('Service ' + (index + 1)) + ', status: ' + q(index % 2 ? 'online' : 'idle') + ', owner: ' + q(index % 2 ? 'ops' : 'platform') + ' }').join(',\n');
      setup = [
        '  const rows = [',
        rows,
        '  ];',
        '  const columns = [',
        '    { key: "name", label: "Name" },',
        '    { key: "status", label: "Status" },',
        '    { key: "owner", label: "Owner" }',
        '  ];'
      ].join('\n');
      body = [
        '    <${DataTable}',
        '      columns=${columns}',
        '      rows=${rows}',
        '      searchable={' + String(props.searchable) + '}',
        '      selectable={' + String(props.selectable) + '}',
        '      pageSize={3}',
        '    />'
      ].join('\n');
      break;
    }
    case 'color':
      kit.push('ColorPicker');
      setup = '  const [color, setColor] = useState(' + q(props.value) + ');';
      body = [
        '    <${ColorPicker}',
        '      label=' + q(props.label),
        '      value=${color}',
        '      onChange=${setColor}',
        '    />'
      ].join('\n');
      break;
    default:
      body = '    <p>Choose a component in Studio.</p>';
  }

  const uniqueShared = Array.from(new Set(shared));
  const lines = generatedImports(uniqueShared, kit).concat([
    '',
    'export default function ' + name + '() {',
    labLine,
    setup,
    '',
    body,
    '  `;',
    '}'
  ]);

  if (props.label !== undefined && entry.id !== 'input' && entry.id !== 'combobox') {
    lines.splice(lines.length - 2, 0, '  const label = ' + q(props.label) + ';');
  }
  if (labClasses.length) {
    lines.splice(lines.length - 2, 0, '  /* State lab classes: ' + labClasses.join(', ') + ' */');
  }
  return lines.filter(line => line !== '').join('\n').replace(/\n  \n/g, '\n\n');
}

function generateHtml(entry, props) {
  const q = value => escapeHtml(String(value == null ? '' : value));
  switch (entry.id) {
    case 'button':
      return '<button type="button" class="sand-btn sand-btn--' + props.variant + ' sand-btn--' + props.size + '" onclick="window.showToast && window.showToast(' + JSON.stringify(props.label + ' pressed') + ', \'mint\')">' + (props.icon ? '<i data-lucide="' + props.icon + '"></i>' : '') + q(props.label) + '</button>';
    case 'card':
      return '<div class="sand-card sand-card--' + props.variant + '"><h2 class="text-base font-bold text-white">' + q(props.title) + '</h2><p class="text-xs text-sand-secondary">' + q(props.body) + '</p></div>';
    case 'switch':
      return '<button type="button" class="sand-switch has-thumb ' + (props.checked ? 'on' : '') + '" role="switch" aria-checked="' + props.checked + '" aria-label="' + q(props.label) + '"><span class="sand-switch-thumb"></span></button>';
    case 'badge':
      return '<span class="sand-chip">' + q(props.status) + '</span>';
    case 'alert':
      return '<div class="sand-card sand-alert sand-alert--' + props.tone + '"><div><strong>' + q(props.title) + '</strong><p>' + q(props.body) + '</p></div></div>';
    case 'avatar':
      return '<span class="sand-avatar sand-avatar--' + props.size + '" style="background:' + props.color + '">' + q(props.initials) + '</span>';
    case 'progress':
      return '<div class="sand-progress" role="progressbar" aria-valuenow="' + props.value + '" aria-valuemin="0" aria-valuemax="100"><div class="theme-bg-primary" style="width:' + props.value + '%"></div></div>';
    case 'spinner':
      return '<element data="spinner" pattern="' + q(props.pattern) + '" size="' + q(props.size) + '" speed="' + q(props.speed) + '" reverse="' + String(props.reverse) + '" color="' + q(props.color) + '">' + q(props.label) + '</element>';
    case 'input':
      return '<label class="sand-field"><span class="sand-field-label">' + q(props.label) + '</span><input class="sand-input" value="' + q(props.value) + '" placeholder="' + q(props.placeholder) + '" /></label>';
    default:
      return '<div class="sand-card"><p class="text-xs text-sand-secondary">Use the Preact / HTM output for this component.</p></div>';
  }
}

function generateCss(entry, props) {
  const prefix = '.' + entry.id + '-example';
  if (entry.id === 'spinner') {
    return [
      prefix + ' {',
      '  --spinner-size: ' + ({ xs: 12, sm: 16, md: 24, lg: 40, xl: 56 }[props.size] || 40) + 'px;',
      '  --spinner-duration: ' + Number(props.speed || 1) + 's;',
      '  --spinner-direction: ' + (props.reverse ? 'reverse' : 'normal') + ';',
      '  color: ' + props.color + ';',
      '}',
      '',
      '/* Pattern: ' + props.pattern + '. Add data-pattern="' + props.pattern + '" to the element. */'
    ].join('\n');
  }
  const base = [
    prefix + ' {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  padding: 12px 16px;',
    '  border: 1px solid var(--sand-border-default);',
    '  border-radius: var(--sand-radius-md);',
    '  background: var(--sand-surface);',
    '  color: var(--sand-text-primary);',
    '}',
    prefix + ':hover {',
    '  border-color: var(--sand-border-hover);',
    '  background: var(--sand-surface-hover);',
    '}'
  ];
  if (props.color) base.push(prefix + ' { background: ' + props.color + '; color: #14121a; }');
  return base.join('\n');
}

function generateText(entry, props, lab) {
  const fields = Object.keys(props).map(key => '  ' + key + ': ' + JSON.stringify(props[key])).join('\n');
  const states = Object.keys(lab).filter(key => lab[key]).join(', ') || 'default';
  return entry.label + '\nCategory: ' + entry.category + '\nProps:\n' + fields + '\nState lab: ' + states;
}

function validateGenerated(code) {
  const declared = new Set(['html', 'h', 'useState', 'window', 'document', 'true', 'false', 'null', 'undefined']);
  const patterns = [
    /\bimport\s*\{([^}]+)\}/g,
    /\bconst\s*\[([^\]]+)\]/g,
    /\bconst\s+([A-Za-z_$][\w$]*)/g,
    /\bfunction\s+([A-Za-z_$][\w$]*)/g
  ];
  patterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(code)) !== null) {
      match[1].split(',').forEach(part => {
        const name = part.trim().replace(/^\.\.\./, '').split(/[:=]/)[0].trim();
        if (/^[A-Za-z_$][\w$]*$/.test(name)) declared.add(name);
      });
    }
  });
  const missing = new Set();
  let match;
  const usage = /\$\{([A-Za-z_$][\w$]*)/g;
  while ((match = usage.exec(code)) !== null) {
    if (!declared.has(match[1])) missing.add(match[1]);
  }
  return Array.from(missing);
}

function renderPreview(entry, props, lab) {
  switch (entry.id) {
    case 'button':
      return html`<${Button} variant=${props.variant} size=${props.size} icon=${props.icon || null} iconPosition=${props.iconPosition} fullWidth=${props.fullWidth} disabled=${props.disabled} loading=${props.loading} onClick=${() => window.showToast && window.showToast(props.label + ' pressed', 'mint')}>${props.label}</${Button}>`;
    case 'card':
      return html`<${Card} variant=${props.variant} interactive=${props.interactive} class="max-w-md space-y-2 p-5"><div class="sand-icon-box lavender"><${Icon} name="layers" class="w-4 h-4" /></div><h3 class="text-base font-bold text-white">${props.title}</h3><p class="text-xs text-sand-secondary">${props.body}</p></${Card}>`;
    case 'pill':
      return html`<${PillButton} active=${props.active} disabled=${props.disabled} onClick=${() => window.showToast && window.showToast(props.label, 'sky')}>${props.label}</${PillButton}>`;
    case 'switch':
      return html`<${Switch} checked=${props.checked} label=${props.label} showLabel=${props.showLabel} disabled=${props.disabled} onChange=${value => window.showToast && window.showToast(props.label + ' ' + (value ? 'on' : 'off'), 'mint')} />`;
    case 'input':
      return html`<label class="sand-field w-full max-w-sm"><span class="sand-field-label">${props.label}</span><input class=${'sand-input ' + (props.invalid ? 'is-invalid' : '')} value=${props.value} placeholder=${props.placeholder} disabled=${props.disabled} /></label>`;
    case 'combobox': {
      const options = ['preact', 'react', 'vanilla', 'vue'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
      return html`<div class="max-w-sm"><${Combobox} label=${props.label} placeholder=${props.placeholder} options=${options} value=${props.value} onChange=${value => window.showToast && window.showToast('Runtime: ' + value, 'sky')} /></div>`;
    }
    case 'progress':
      return html`<div class="w-full max-w-md"><${Progress} value=${props.value} label=${props.label} variant=${props.variant} size=${props.size} showValue=${props.showValue} /><input type="range" min="0" max="100" value=${props.value} class="sand-color-slider mt-3 w-full" aria-label="Adjust progress" /></div>`;
    case 'spinner':
      return html`
        <div class="flex flex-col items-center gap-4 p-4">
          <${Spinner} pattern=${props.pattern} size=${props.size} speed=${Number(props.speed)} reverse=${props.reverse} color=${props.color} label=${props.label} />
          <span class="text-[11px] font-mono text-sand-muted">${props.pattern} / ${props.size} / ${props.speed}s</span>
        </div>
      `;
    case 'badge':
      return html`<${StatusBadge} status=${props.status} tone=${props.tone} />`;
    case 'alert': {
      const colors = { success: '#bcefd5', warning: '#efdfbc', error: '#efbcd5', info: '#bcd5ef' };
      return html`<div class="sand-card p-4 flex items-start gap-3 max-w-lg"><span class="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style=${'background:' + (colors[props.tone] || colors.info)}></span><div class="space-y-1"><h3 class="text-sm font-bold text-white">${props.title}</h3><p class="text-xs text-sand-secondary">${props.body}</p></div></div>`;
    }
    case 'avatar':
      return html`<span class=${'sand-avatar sand-avatar--' + props.size} style=${'background:' + props.color + ';color:#14121a'}>${props.initials}</span>`;
    case 'datatable': {
      const count = Math.max(1, Math.min(8, Number(props.rows) || 4));
      const rows = Array.from({ length: count }, (_, index) => ({ id: index + 1, name: 'Service ' + (index + 1), status: index % 2 ? 'online' : 'idle', owner: index % 2 ? 'ops' : 'platform' }));
      const columns = [{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }, { key: 'owner', label: 'Owner' }];
      return html`<div class="w-full"><${DataTable} columns=${columns} rows=${rows} searchable=${props.searchable} selectable=${props.selectable} pageSize=${3} /></div>`;
    }
    case 'color':
      return html`<div class="w-full max-w-md"><${ColorPicker} label=${props.label} value=${props.value} onChange=${value => window.showToast && window.showToast('Color: ' + value, 'lavender')} /></div>`;
    default:
      return html`<${EmptyState} title="No component selected" description="Choose a component from the catalog." />`;
  }
}

function InspectorField({ field, value, onChange }) {
  const id = 'inspector-' + field.key;
  if (field.type === 'boolean') {
    return html`
      <div key=${id} class="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-black border border-sand-border">
        <label class="text-xs text-sand-secondary" htmlFor=${id}>${field.label}</label>
        <${Switch} id=${id} checked=${!!value} label=${field.label} onChange=${onChange} />
      </div>
    `;
  }
  if (field.type === 'select') {
    return html`
      <label key=${id} class="sand-field" htmlFor=${id}>
        <span class="sand-field-label">${field.label}</span>
        <select id=${id} class="sand-select" value=${value} onChange=${event => onChange(event.currentTarget.value)}>
          ${field.options.map(option => html`<option key=${option} value=${option}>${option}</option>`)}
        </select>
      </label>
    `;
  }
  if (field.type === 'textarea') {
    return html`
      <label key=${id} class="sand-field" htmlFor=${id}>
        <span class="sand-field-label">${field.label}</span>
        <textarea id=${id} class="sand-textarea" rows="3" value=${value} onInput=${event => onChange(event.currentTarget.value)}></textarea>
      </label>
    `;
  }
  const inputType = field.type === 'color' ? 'color' : field.type === 'number' ? 'number' : 'text';
  return html`
    <label key=${id} class="sand-field" htmlFor=${id}>
      <span class="sand-field-label">${field.label}</span>
      <input
        id=${id}
        type=${inputType}
        class="sand-input"
        value=${value}
        min=${field.min}
        max=${field.max}
        onInput=${event => onChange(inputType === 'number' ? Number(event.currentTarget.value) : event.currentTarget.value)}
      />
    </label>
  `;
}

function CodePanel({ code, filename, onFilename, language, onLanguage, wrap, onWrap, onFormat, onCopy, onDownload, error, onValidate, onClearError }) {
  return html`
    <${Card} class="space-y-3 overflow-hidden">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0">
          <${Icon} name="file-code-2" class="w-4 h-4 theme-text-primary" />
          <input value=${filename} onInput=${event => onFilename(event.currentTarget.value)} aria-label="Generated filename" class="sand-input !w-auto max-w-[240px] font-mono" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select value=${language} onChange=${event => onLanguage(event.currentTarget.value)} aria-label="Code language" class="sand-select !w-auto text-xs">
            ${LANGUAGES.map(item => html`<option key=${item.value} value=${item.value}>${item.label}</option>`)}
          </select>
          <${Button} size="sm" onClick=${onFormat}><${Icon} name="align-left" class="w-3.5 h-3.5" />Format</${Button}>
          <${Button} size="sm" onClick=${onWrap}><${Icon} name="wrap-text" class="w-3.5 h-3.5" />${wrap ? 'Unwrap' : 'Wrap'}</${Button}>
          <${Button} size="sm" onClick=${onCopy}><${Icon} name="copy" class="w-3.5 h-3.5" />Copy</${Button}>
          <${Button} size="sm" onClick=${onDownload}><${Icon} name="download" class="w-3.5 h-3.5" />Download</${Button}>
        </div>
      </div>

      ${error ? html`
        <div class="p-3 rounded-lg border border-[#c22887]/50 bg-[#c22887]/10 text-xs text-[#efbcd5] flex items-start justify-between gap-3" role="alert">
          <span>${error}</span>
          <button type="button" class="text-[#efbcd5] hover:text-white" aria-label="Clear error" onClick=${onClearError}><${Icon} name="x" class="w-3.5 h-3.5" /></button>
        </div>
      ` : null}

      <div class="sand-code-block">
        <pre tabindex="0" class=${'sand-code-output font-mono text-[11px] leading-relaxed ' + (wrap ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto')} dangerouslySetInnerHTML=${{ __html: highlightCode(code) }}></pre>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 text-[11px] text-sand-secondary">
        <span>${code.split('\n').length} lines · ${code.length} characters</span>
        <${Button} size="sm" variant="outline" onClick=${onValidate}><${Icon} name="shield-check" class="w-3.5 h-3.5" />Validate identifiers</${Button}>
      </div>
    </${Card}>
  `;
}

export function StudioPage() {
  const [selectedId, setSelectedId] = useState(selectedFromQuery);
  const [category, setCategory] = useState('All');
  const [propsByComponent, setPropsByComponent] = useState(() => {
    const initial = {};
    CATALOG.forEach(entry => { initial[entry.id] = Object.assign({}, entry.defaults); });
    return initial;
  });
  const [lab, setLab] = useState(() => {
    const initial = {};
    STATE_LABS.forEach(item => { initial[item.key] = false; });
    return initial;
  });
  const [preset, setPreset] = useState('Desktop');
  const [customWidth, setCustomWidth] = useState(1120);
  const [language, setLanguage] = useState('jsx');
  const [filename, setFilename] = useState('GeneratedButton.jsx');
  const [wrap, setWrap] = useState(true);
  const [codeOverride, setCodeOverride] = useState(null);
  const [error, setError] = useState('');

  useIcons([selectedId, category, language, preset]);

  useEffect(() => {
    const update = () => setSelectedId(selectedFromQuery());
    window.addEventListener('sandui:navigate', update);
    return () => window.removeEventListener('sandui:navigate', update);
  }, []);

  const active = CATALOG.find(entry => entry.id === selectedId) || CATALOG[0];
  const props = propsByComponent[active.id] || active.defaults;
  const visible = CATALOG.filter(entry => category === 'All' || entry.category === category);

  const generated = useMemo(() => {
    try {
      if (language === 'jsx') return generateJsx(active, props, lab);
      if (language === 'html') return generateHtml(active, props);
      if (language === 'css') return generateCss(active, props);
      return generateText(active, props, lab);
    } catch (err) {
      setError('Code generation failed: ' + err.message);
      return '';
    }
  }, [active, props, lab, language]);
  const code = codeOverride === null ? generated : codeOverride;

  useEffect(() => {
    const suffix = active.label.replace(/[^a-z0-9]/gi, '') + 'Example';
    const ext = language === 'jsx' ? 'jsx' : language === 'html' ? 'html' : language === 'css' ? 'css' : 'txt';
    setFilename(language === 'jsx' ? suffix : suffix.toLowerCase() + '.' + ext);
    setError('');
    setCodeOverride(null);
  }, [active.id, language]);

  useEffect(() => {
    setCodeOverride(null);
  }, [props, lab]);

  const updateProp = (key, value) => setPropsByComponent(current => Object.assign({}, current, { [active.id]: Object.assign({}, current[active.id], { [key]: value }) }));

  const copyCode = () => {
    const ok = window.safeCopy ? window.safeCopy(code) : false;
    if (window.showToast) window.showToast(ok ? 'Copied ' + filename : 'Copy failed. Select the code manually.', ok ? 'mint' : 'magenta');
  };

  const downloadCode = () => {
    try {
      const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'sandui-example.txt';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      if (window.showToast) window.showToast('Downloaded ' + link.download, 'mint');
    } catch (err) {
      setError('Download failed: ' + err.message);
    }
  };

  const validate = () => {
    if (language !== 'jsx') {
      setError('Identifier validation is available for Preact / HTM output.');
      return;
    }
    const missing = validateGenerated(code);
    if (missing.length) {
      setError('Undefined identifiers in generated code: ' + missing.join(', '));
      return;
    }
    setError('');
    if (window.showToast) window.showToast('Generated code identifiers are all declared', 'mint');
  };

  const previewWidth = preset === 'Custom' ? customWidth : (PRESETS.find(item => item.label === preset) || {}).width || 100;
  const stateClasses = Object.keys(lab).filter(key => lab[key]).map(key => 'is-' + key).join(' ');

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Interactive workbench"
        title="Component Studio"
        description="Browse the shared library, tune props, test interactive states at responsive widths, and export complete runnable code."
        icon="wand-sparkles"
        breadcrumb=${[{ label: 'Overview', to: '/' }, { label: 'Build', to: '/demo/components' }, { label: 'Studio' }]}
      />

      <div class="flex flex-wrap gap-2" role="group" aria-label="Component categories">
        ${CATEGORIES.map(item => html`<${PillButton} key=${item} active=${category === item} onClick=${() => setCategory(item)}>${item}</${PillButton}>`)}
      </div>

      <div class="sand-studio-shell">
        <${Card} class="sand-studio-side space-y-3 p-4">
          <${SectionTitle} title="Components" hint=${visible.length + ' available'} icon="blocks" />
          <div class="space-y-1.5" role="listbox" aria-label="Components">
            ${visible.length === 0 ? html`<${EmptyState} title="No components" description="Choose another category." />` : null}
            ${visible.map(entry => html`
              <button
                key=${entry.id}
                type="button"
                role="option"
                aria-selected=${entry.id === selectedId ? 'true' : 'false'}
                class=${'sand-drawer-link ' + (entry.id === selectedId ? 'active' : '')}
                onClick=${() => setSelectedId(entry.id)}
              >
                <${Icon} name=${entry.icon} class="w-4 h-4" />
                <span class="flex-1 text-left">${entry.label}</span>
                <span class="text-[10px] font-mono text-sand-muted">${entry.category}</span>
              </button>
            `)}
          </div>
          <div class="pt-3 border-t border-sand-border text-[11px] text-sand-secondary">
            <${Link} to="/demo/components" class="theme-text-primary hover:underline">Full component reference &rarr;</${Link}>
          </div>
        </${Card}>

        <div class="min-w-0 space-y-6">
          <${Card} class="space-y-4 p-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <${SectionTitle} title=${active.label + ' preview'} hint=${'Category: ' + active.category} icon=${active.icon} />
              <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Preview width presets">
                ${PRESETS.map(item => html`<${PillButton} key=${item.label} active=${preset === item.label} onClick=${() => setPreset(item.label)}>${item.label}</${PillButton}>`)}
                <${PillButton} active=${preset === 'Custom'} onClick=${() => setPreset('Custom')}>Custom</${PillButton}>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-3 text-[11px] text-sand-secondary">
              <label class="flex items-center gap-2" htmlFor="studio-width">Width
                <input id="studio-width" type="number" min="280" max="1400" value=${customWidth} onInput=${event => { setCustomWidth(Number(event.currentTarget.value) || 375); setPreset('Custom'); }} class="sand-input !w-24" />
              </label>
              <span class="font-mono text-white">${previewWidth === 100 ? '100%' : previewWidth + 'px'}</span>
              <span>Height 340px</span>
            </div>
            <div class="sand-preview-frame" style=${'height:340px;width:' + (previewWidth === 100 ? '100%' : Math.min(previewWidth, 1120) + 'px')}>
              <div class="p-6 h-full overflow-auto">
                <div class=${'sand-specimen ' + stateClasses}>
                  <div class="sand-specimen-preview flex-1 flex items-center justify-center p-2">${renderPreview(active, props, lab)}</div>
                  <div class="text-[10px] font-mono text-sand-muted text-center">${stateClasses || 'default state'}</div>
                </div>
              </div>
            </div>
          </${Card}>

          <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <${Card} class="sand-studio-inspector space-y-3 p-5">
              <${SectionTitle} title="Properties" hint="Every control updates the preview and generated code." icon="sliders-horizontal" />
              ${active.fields.map(field => html`<${InspectorField} key=${active.id + '-' + field.key} field=${field} value=${props[field.key]} onChange=${value => updateProp(field.key, value)} />`)}
            </${Card}>

            <${Card} class="sand-studio-inspector space-y-3 p-5">
              <${SectionTitle} title="State laboratory" hint="Toggle interaction and status states on the specimen." icon="flask-conical" />
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                ${STATE_LABS.map(item => html`
                  <button
                    key=${item.key}
                    type="button"
                    aria-pressed=${lab[item.key] ? 'true' : 'false'}
                    class=${'sand-pill-button flex items-center gap-2 ' + (lab[item.key] ? 'active' : '')}
                    onClick=${() => setLab(current => Object.assign({}, current, { [item.key]: !current[item.key] }))}
                  ><${Icon} name=${item.icon} class="w-3.5 h-3.5" />${item.label}</button>
                `)}
              </div>
              <div class="pt-2 border-t border-sand-border space-y-2 text-[11px] text-sand-secondary">
                <div><span class="font-mono text-white">${Object.keys(lab).filter(key => lab[key]).length}</span> states active</div>
                <${Button} size="sm" onClick=${() => { const next = {}; STATE_LABS.forEach(item => { next[item.key] = false; }); setLab(next); }}>Reset states</${Button}>
              </div>
            </${Card}>

            <${CodeBlock} code=${code.slice(0, 900)} filename=${filename + '.preview'} language=${language} download=${false} />
          </div>
        </div>
      </div>

      <${CodePanel}
        code=${code}
        filename=${filename}
        onFilename=${setFilename}
        language=${language}
        onLanguage=${setLanguage}
        wrap=${wrap}
        onWrap=${() => setWrap(value => !value)}
        onFormat=${() => setCodeOverride(formatCode(code))}
        onCopy=${copyCode}
        onDownload=${downloadCode}
        error=${error}
        onValidate=${validate}
        onClearError=${() => setError('')}
      />
    </div>
  `;
}
