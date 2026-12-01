/* Shared Preact building blocks for the sandUI SPA.
   Every component keeps backwards-compatible defaults while exposing a small,
   consistent variant API: variant, size, disabled, loading and class. */
import { h } from 'https://esm.sh/preact@10.26.4';
import { useEffect, useRef, useState } from 'https://esm.sh/preact@10.26.4/hooks';
import htm from 'https://esm.sh/htm@3.1.1';
import { useDialogFocus } from './overlay.js';

const htmlBound = htm.bind(h);

const HTML_ENTITY_MAP = {
  '&rarr;': '→', '&RightArrow;': '→',
  '&larr;': '←', '&LeftArrow;': '←',
  '&harr;': '↔', '&hArr;': '↔',
  '&nbsp;': '\u00a0', '&ndash;': '–', '&mdash;': '—', '&hellip;': '…'
};
const HTML_ENTITY_RE = /&(?:rarr|RightArrow|larr|LeftArrow|harr|hArr|nbsp|ndash|mdash|hellip);/gi;

function decodeHtmlEntities(text) {
  return text.replace(HTML_ENTITY_RE, match => HTML_ENTITY_MAP[match.toLowerCase()] || match);
}

/* htm parses template strings itself, so HTML entities would otherwise appear
   as literal text. Decode the small set used by this project before binding. */
export function html(strings, ...values) {
  const decoded = strings.map(decodeHtmlEntities);
  decoded.raw = decoded;
  return htmlBound(decoded, ...values);
}

export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try { window.lucide.createIcons(); }
    catch (err) { console.warn('Icon refresh failed', err); }
  }
}

/* Lucide replaces <i data-lucide> nodes with SVG. When Preact re-renders a
   keyed list it can put a fresh <i> back in the DOM without re-running an
   effect, which makes arrows and other icons vanish. Watch for those nodes
   and refresh them after the current render settles. */
export function watchIcons(root = document.body) {
  if (typeof MutationObserver === 'undefined' || !root) return () => {};
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(() => {
      queued = false;
      if (root.querySelector('i[data-lucide]')) refreshIcons();
    });
  };
  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches && node.matches('i[data-lucide]')) { schedule(); break; }
        if (node.querySelector && node.querySelector('i[data-lucide]')) { schedule(); break; }
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  schedule();
  return () => observer.disconnect();
}

let idCounter = 0;
export function useId(prefix = 'sand') {
  const ref = useRef(null);
  if (!ref.current) {
    idCounter += 1;
    ref.current = prefix + '-' + idCounter;
  }
  return ref.current;
}

export function useIcons(deps) {
  useEffect(() => {
    refreshIcons();
  }, deps || []);
}

export function Icon({ name, class: cls = 'w-4 h-4', title, decorative = true }) {
  return html`<i data-lucide=${name} class=${cls} role=${decorative ? null : 'img'} aria-label=${decorative ? null : title} aria-hidden=${decorative ? 'true' : null}></i>`;
}

function classNames() {
  return Array.prototype.slice.call(arguments).filter(Boolean).join(' ');
}

export function Card({
  children,
  class: cls = '',
  variant = 'default',
  interactive = false,
  filter = true,
  as = 'div',
  id,
  role
}) {
  const resolved = interactive && variant === 'default' ? 'interactive' : variant;
  const Tag = as;
  return html`
    <${Tag}
      id=${id}
      role=${role}
      class=${classNames('sand-card sand-card--' + resolved, cls, filter ? 'filterable-item' : null)}
    >${children}<//>
  `;
}

export function PageHead({ eyebrow, title, description, icon, breadcrumb }) {
  const crumbs = Array.isArray(breadcrumb) && breadcrumb.length ? breadcrumb : [{ label: 'Overview', to: '/' }, { label: title }];
  return html`
    <div class="space-y-3">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-[13px] text-sand-secondary">
        ${crumbs.map((item, index) => html`
          <span key=${index} class="flex items-center gap-2">
            ${index > 0 ? html`<span aria-hidden="true">/</span>` : null}
            ${item.to ? html`<${Link} to=${item.to} class="hover:text-white transition">${item.label}</${Link}>` : html`<span class="theme-text-primary" aria-current="page">${item.label}</span>`}
          </span>
        `)}
      </nav>
      <div class="flex items-start gap-3">
        ${icon ? html`<div class="sand-icon-box theme-icon-active w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"><${Icon} name=${icon} class="w-5 h-5" /></div>` : null}
        <div class="space-y-1.5 min-w-0">
          ${eyebrow ? html`<div class="text-[13px] uppercase tracking-[0.16em] font-mono theme-text-primary">${eyebrow}</div>` : null}
          <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">${title}</h1>
          ${description ? html`<p class="text-sand-secondary text-[15px] max-w-3xl leading-relaxed">${description}</p>` : null}
        </div>
      </div>
    </div>
  `;
}

export function SectionTitle({ title, hint, icon, action }) {
  return html`
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold text-white flex items-center gap-2">
          ${icon ? html`<${Icon} name=${icon} class="w-4 h-4 theme-text-primary" />` : null}
          ${title}
        </h2>
        ${hint ? html`<p class="text-[13px] text-sand-secondary mt-1">${hint}</p>` : null}
      </div>
      ${action || null}
    </div>
  `;
}

export function StatTile({ label, value, icon, accent = 'petal', hint, trend }) {
  return html`
    <${Card} class="sand-stat-tile">
      <div class="flex items-start justify-between gap-4">
        <div class="space-y-2 min-w-0">
          <div class="text-[13px] text-sand-secondary">${label}</div>
          <div class="text-2xl font-bold font-mono text-white break-words">${value}</div>
          ${hint ? html`<div class="text-[13px] text-sand-secondary">${hint}</div>` : null}
          ${trend ? html`<div class="text-[13px] font-mono theme-text-primary">${trend}</div>` : null}
        </div>
        ${icon ? html`<div class=${'sand-icon-box ' + accent}><${Icon} name=${icon} class="w-4 h-4" /></div>` : null}
      </div>
    <//>
  `;
}

export function StatusBadge({ status, tone }) {
  const map = {
    submitted: { label: 'Submitted', cls: 'bg-sand-pill border border-sand-border text-sand-secondary' },
    demo: { label: 'Demo made', cls: 'bg-[#bcd5ef]/15 text-[#bcd5ef]' },
    implemented: { label: 'Implemented', cls: 'bg-[#bcefd5]/15 text-[#bcefd5]' }
  };
  const tones = {
    neutral: 'bg-sand-pill border border-sand-border text-sand-secondary',
    primary: 'theme-chip',
    success: 'bg-[#bcefd5]/15 text-[#bcefd5]',
    warning: 'bg-[#efdfbc]/15 text-[#efdfbc]',
    error: 'bg-[#c22887]/15 text-[#efbcd5]',
    info: 'bg-[#bcd5ef]/15 text-[#bcd5ef]'
  };
  const item = map[status] || { label: status || 'Status', cls: tones.neutral };
  return html`<span class=${'inline-flex items-center px-2.5 py-1 rounded-full text-[13px] font-semibold ' + (tone ? tones[tone] || tones.neutral : item.cls)}>${item.label}</span>`;
}

export function Button({
  children,
  onClick,
  accent = false,
  variant,
  size = 'md',
  class: cls = '',
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  title,
  ariaLabel,
  id,
  radius
}) {
  const resolved = variant || (accent ? 'primary' : 'secondary');
  const inactive = disabled || loading;
  const handleClick = event => {
    if (inactive) {
      event.preventDefault();
      return;
    }
    if (onClick) onClick(event);
  };
  const glyph = icon ? html`<${Icon} name=${icon} class="w-4 h-4" />` : null;
  const radiusStyle = radius == null ? null : { borderRadius: Math.max(0, Math.min(24, radius)) + 'px' };

  return html`
    <button
      id=${id}
      type=${type}
      title=${title}
      aria-label=${ariaLabel}
      aria-busy=${loading ? 'true' : null}
      disabled=${inactive}
      onClick=${handleClick}
      style=${radiusStyle}
      class=${classNames(
        'sand-btn sand-btn--' + resolved,
        'sand-btn--' + size,
        fullWidth ? 'sand-btn--full' : null,
        loading ? 'is-loading' : null,
        cls
      )}
    >
      ${loading ? html`<${Spinner} pattern="ring" size="xs" speed="fast" />` : null}
      ${!loading && icon && iconPosition !== 'right' ? glyph : null}
      <span>${children}</span>
      ${!loading && icon && iconPosition === 'right' ? glyph : null}
    </button>
  `;
}

export function PillButton({ active = false, children, onClick, class: cls = '', ariaLabel, disabled = false }) {
  return html`
    <button
      type="button"
      aria-pressed=${active ? 'true' : 'false'}
      aria-label=${ariaLabel}
      disabled=${disabled}
      onClick=${onClick}
      class=${classNames('sand-pill-button', active ? 'active' : '', cls)}
    >${children}</button>
  `;
}

export function Switch({ checked = false, onChange, label, disabled = false, id, showLabel = false }) {
  const change = value => {
    if (!disabled && typeof onChange === 'function') onChange(value);
  };
  const control = html`
    <button
      id=${id}
      type="button"
      role="switch"
      aria-checked=${checked ? 'true' : 'false'}
      aria-label=${label || 'Toggle'}
      disabled=${disabled}
      onClick=${() => change(!checked)}
      class=${classNames('sand-switch', 'has-thumb', checked ? 'on' : '', disabled ? 'is-disabled' : '')}
    ><span class="sand-switch-thumb" aria-hidden="true"></span></button>
  `;
  if (!showLabel) return control;
  return html`<span class="inline-flex items-center gap-2.5">${control}<label htmlFor=${id} class="text-[13px] text-sand-secondary">${label}</label></span>`;
}

export function Progress({ value, label, color = 'theme-bg-primary', variant = 'primary', size = 'md', showValue = true }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return html`
    <div class="space-y-1.5 sand-progress sand-progress--${variant} sand-progress--${size}">
      ${label || showValue ? html`
        <div class="flex justify-between text-[13px]">
          <span class="text-sand-secondary">${label}</span>
          ${showValue ? html`<span class="font-mono text-white">${safe}%</span>` : null}
        </div>
      ` : null}
      <div
        class="w-full h-2 rounded-full bg-black border border-sand-border overflow-hidden"
        role="progressbar"
        aria-label=${label || 'Progress'}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${safe}
      >
        <div class=${'h-full rounded-full ' + color} style=${'width:' + safe + '%'}></div>
      </div>
    </div>
  `;
}

export const SPINNER_PATTERNS = [
  { value: 'ring', label: 'Ring', description: 'The classic accent arc with a soft track.' },
  { value: 'orbit', label: 'Orbit', description: 'Eight dots circling the accent color.' },
  { value: 'comet', label: 'Comet', description: 'A bright arc with a trailing highlight.' },
  { value: 'dots', label: 'Dots', description: 'Three bouncing dots.' },
  { value: 'bars', label: 'Bars', description: 'Five animated equalizer bars.' },
  { value: 'wave', label: 'Wave', description: 'A travelling sine wave of dots.' },
  { value: 'grid', label: 'Grid', description: 'A 3 by 3 fading matrix.' },
  { value: 'pulse', label: 'Pulse', description: 'Concentric breathing circles.' },
  { value: 'spiral', label: 'Spiral', description: 'A masked conic-gradient spiral.' },
  { value: 'flip', label: 'Flip', description: 'A soft rotating square.' }
];

const SPINNER_PARTS = {
  ring: 0,
  orbit: 8,
  comet: 3,
  dots: 3,
  bars: 5,
  wave: 5,
  grid: 9,
  pulse: 2,
  spiral: 1,
  flip: 1
};

function spinnerSizeValue(size) {
  const presets = { xs: 12, sm: 16, md: 24, lg: 40, xl: 56 };
  if (presets[size]) return presets[size];
  const numeric = Number(size);
  return Number.isFinite(numeric) && numeric > 0 ? Math.min(96, numeric) : presets.md;
}

function spinnerDurationValue(speed) {
  const presets = { slow: 1.8, normal: 1, fast: 0.55 };
  if (presets[speed]) return presets[speed];
  const numeric = Number(speed);
  return Number.isFinite(numeric) && numeric > 0 ? Math.min(4, Math.max(0.2, numeric)) : 1;
}

export function Spinner({
  pattern = 'orbit',
  size = 'md',
  speed = 1,
  reverse = false,
  color,
  label,
  class: cls = ''
}) {
  const resolved = SPINNER_PARTS[pattern] ? pattern : 'orbit';
  const count = SPINNER_PARTS[resolved];
  const parts = [];
  const cometPoints = [[40, 4], [82, 40], [50, 84]];
  for (let index = 0; index < count; index += 1) {
    const style = ['--i:' + index];
    if (resolved === 'grid') style.push('--x:' + (index % 3), '--y:' + Math.floor(index / 3));
    if (resolved === 'comet') {
      style.push('--cx:' + cometPoints[index % cometPoints.length][0] + '%');
      style.push('--cy:' + cometPoints[index % cometPoints.length][1] + '%');
    }
    parts.push(html`<span key=${index} class="sand-spinner-part" style=${style.join(';')}></span>`);
  }
  const style = [
    '--spinner-size:' + spinnerSizeValue(size) + 'px',
    '--spinner-duration:' + spinnerDurationValue(speed) + 's',
    '--spinner-direction:' + (reverse ? 'reverse' : 'normal'),
    color ? 'color:' + color : null
  ].filter(Boolean).join(';');
  return html`
    <span
      class=${classNames('sand-spinner', 'sand-spinner--' + resolved, cls)}
      data-pattern=${resolved}
      style=${style}
      role=${label ? 'status' : null}
      aria-label=${label || null}
      aria-hidden=${label ? null : 'true'}
    >
      <span class="sand-spinner-stage" aria-hidden="true">${parts}</span>
      ${label ? html`<span class="sr-only">${label}</span>` : null}
    </span>
  `;
}

export function CodeBlock({ code, id, filename, language = 'text', download = true, wrap = true }) {
  const text = String(code == null ? '' : code);
  const copy = () => {
    const ok = window.safeCopy ? window.safeCopy(text) : false;
    if (window.showToast) {
      window.showToast(ok ? 'Copied code block' : 'Copy failed. Select the text and copy manually.', ok ? 'mint' : 'magenta');
    }
  };
  const downloadCode = () => {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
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
      if (window.showToast) window.showToast('Download failed in this browser', 'magenta');
    }
  };
  return html`
    <div class="sand-code-block">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-[13px] font-mono text-sand-muted">${filename || id || language}</span>
          <span class="text-[13px] uppercase tracking-wide text-sand-muted">${language}</span>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" onClick=${copy} class="sand-code-action"><${Icon} name="copy" class="w-3.5 h-3.5" />Copy</button>
          ${download ? html`<button type="button" onClick=${downloadCode} class="sand-code-action"><${Icon} name="download" class="w-3.5 h-3.5" />Download</button>` : null}
        </div>
      </div>
      <pre tabindex="0" class=${classNames('font-mono text-[13px] text-sand-secondary leading-relaxed', wrap ? 'whitespace-pre-wrap' : 'overflow-x-auto')}>${text}</pre>
    </div>
  `;
}

export function routeLink(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const href = event.currentTarget.getAttribute('href');
  if (!href || /^(https?:)?\/\//.test(href)) return;
  if (window.sandNavigate) {
    event.preventDefault();
    window.sandNavigate(href);
  }
}

function stripTrailingArrow(value) {
  if (typeof value === 'string') return value.replace(/(?:\s*(?:→|&(?:rarr|RightArrow);))\s*$/i, '');
  if (Array.isArray(value)) return value.map(stripTrailingArrow);
  return value;
}

export function Link({ to, children, class: cls = 'theme-text-primary hover:underline', ariaLabel, title, external = false, arrow = true }) {
  const isExternal = external || /^(https?:)?\/\//.test(String(to || ''));
  return html`
    <a
      href=${to}
      aria-label=${ariaLabel}
      title=${title}
      onClick=${isExternal ? null : routeLink}
      target=${isExternal ? '_blank' : null}
      rel=${isExternal ? 'noopener noreferrer' : null}
      class=${cls}
    >${stripTrailingArrow(children)}${arrow ? html`<span aria-hidden="true" class="inline-block ml-0.5">→</span>` : null}</a>
  `;
}

export function EmptyState({ title, description, icon = 'inbox', action }) {
  return html`
    <div class="py-10 text-center space-y-2">
      <div class="sand-icon-box lavender w-10 h-10 rounded-xl flex items-center justify-center mx-auto"><${Icon} name=${icon} class="w-5 h-5" /></div>
      <div class="text-sm font-semibold text-white">${title}</div>
      <p class="text-[13px] text-sand-secondary">${description}</p>
      ${action || null}
    </div>
  `;
}

export function Tooltip({ content, children, label = 'More information' }) {
  return html`
    <span class="sand-tooltip">
      ${children}
      <span role="tooltip" class="sand-tooltip-content">${content}</span>
      <span class="sr-only">${label}</span>
    </span>
  `;
}

export function Tabs({ items, value, onChange, label = 'Tabs', class: cls = '' }) {
  const uid = useId('sand-tabs');
  const list = Array.isArray(items) ? items : [];
  const select = index => {
    const item = list[(index + list.length) % list.length];
    if (item && onChange) onChange(item.value != null ? item.value : item.label);
  };
  const handleKey = event => {
    const current = event.currentTarget.getAttribute('data-tab-index');
    const index = Number(current || 0);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); select(index + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); select(index - 1); }
    if (event.key === 'Home') { event.preventDefault(); select(0); }
    if (event.key === 'End') { event.preventDefault(); select(list.length - 1); }
  };
  return html`
    <div role="tablist" aria-label=${label} class=${classNames('sand-tabs', cls)}>
      ${list.map((item, index) => {
        const itemValue = item.value != null ? item.value : item.label;
        const active = value === itemValue;
        return html`
          <button
            key=${itemValue + index}
            type="button"
            role="tab"
            id=${item.id || (uid + '-' + index)}
            aria-selected=${active ? 'true' : 'false'}
            aria-controls=${item.panelId || (uid + '-panel-' + index)}
            tabindex=${active ? '0' : '-1'}
            data-tab-index=${index}
            onKeyDown=${handleKey}
            onClick=${() => select(index)}
            class=${classNames('sand-tab', active ? 'active' : '')}
          >${item.label}</button>
        `;
      })}
    </div>
  `;
}

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  const backdropRef = useRef(null);
  const uid = useId('sand-modal');
  useDialogFocus(open, backdropRef, onClose);

  if (!open) return null;
  return html`
    <div ref=${backdropRef} class="sand-modal-backdrop" onMouseDown=${event => { if (event.target === event.currentTarget) onClose && onClose(); }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby=${uid + '-title'}
        aria-describedby=${description ? uid + '-description' : null}
        tabindex="-1"
        class=${'sand-card sand-modal sand-modal--' + size}
      >
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1">
            <h2 id=${uid + '-title'} class="text-lg font-bold text-white">${title}</h2>
            ${description ? html`<p id=${uid + '-description'} class="text-[13px] text-sand-secondary">${description}</p>` : null}
          </div>
          <button type="button" class="sand-chip-remove" aria-label="Close dialog" onClick=${onClose}>x</button>
        </div>
        <div class="pt-2">${children}</div>
        ${footer ? html`<div class="flex justify-end gap-2 pt-2">${footer}</div>` : null}
      </div>
    </div>
  `;
}

export function RadioGroup({ label = 'Choice', options = ['One', 'Two', 'Three'], value, onChange, name }) {
  const uid = useId('sand-radio');
  const group = name || uid;
  const selected = value != null ? value : options[0];
  return html`
    <fieldset class="sand-radio-group" aria-label=${label}>
      <legend class="sand-field-label">${label}</legend>
      ${options.map(option => html`
        <label key=${option} class="sand-radio-row">
          <input
            type="radio"
            name=${group}
            value=${option}
            checked=${selected === option}
            onChange=${() => onChange && onChange(option)}
            class="sand-check"
          />
          <span>${option}</span>
        </label>
      `)}
    </fieldset>
  `;
}

export function SegmentedControl({ label = 'View', items = ['Day', 'Week', 'Month'], value, onChange }) {
  const selected = value != null ? value : items[0];
  const select = index => {
    const next = items[(index + items.length) % items.length];
    if (next != null && onChange) onChange(next);
  };
  const onKeyDown = event => {
    const index = items.indexOf(selected);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); select(index + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); select(index - 1); }
    if (event.key === 'Home') { event.preventDefault(); select(0); }
    if (event.key === 'End') { event.preventDefault(); select(items.length - 1); }
  };
  return html`
    <div class="sand-segmented" role="group" aria-label=${label} onKeyDown=${onKeyDown}>
      ${items.map(item => html`
        <button
          key=${item}
          type="button"
          class=${'sand-segmented-item' + (selected === item ? ' active' : '')}
          aria-pressed=${selected === item ? 'true' : 'false'}
          tabindex=${selected === item ? '0' : '-1'}
          onClick=${() => onChange && onChange(item)}
        >${item}</button>
      `)}
    </div>
  `;
}

export function Carousel({ label = 'Carousel', slides = ['One', 'Two', 'Three', 'Four'], index: initial = 0, onChange }) {
  const [index, setIndex] = useState(initial);
  const dragStart = useRef(null);
  const list = Array.isArray(slides) && slides.length ? slides : ['One'];
  const current = Math.max(0, Math.min(list.length - 1, index));
  const go = next => {
    const safe = (next + list.length) % list.length;
    setIndex(safe);
    if (onChange) onChange(safe);
  };
  const onKeyDown = event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(current + 1); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(list.length - 1); }
  };
  return html`
    <div
      class="sand-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label=${label}
      tabindex="0"
      onKeyDown=${onKeyDown}
      onPointerDown=${event => { dragStart.current = event.clientX; }}
      onPointerUp=${event => {
        if (dragStart.current == null) return;
        const delta = event.clientX - dragStart.current;
        dragStart.current = null;
        if (Math.abs(delta) > 32) go(current + (delta < 0 ? 1 : -1));
      }}
    >
      <div class="sand-carousel-viewport" aria-live="polite">
        <div class="sand-carousel-slide theme-card-gradient">
          <span class="text-[13px] text-white/80">${list[current]}</span>
        </div>
      </div>
      <div class="sand-carousel-controls">
        <div class="sand-carousel-dots">
          ${list.map((slide, dot) => html`
            <button
              key=${dot}
              type="button"
              class=${'sand-carousel-dot' + (dot === current ? ' active' : '')}
              aria-label=${'Go to slide ' + (dot + 1)}
              aria-current=${dot === current ? 'true' : null}
              onClick=${() => go(dot)}
            ></button>
          `)}
        </div>
        <div class="flex gap-1">
          <button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Previous slide" onClick=${() => go(current - 1)}><${Icon} name="chevron-left" class="w-3.5 h-3.5" /></button>
          <button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Next slide" onClick=${() => go(current + 1)}><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button>
        </div>
      </div>
      <p class="sr-only" aria-live="polite">Slide ${current + 1} of ${list.length}: ${list[current]}</p>
    </div>
  `;
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function isoDate(year, month, day) {
  return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function parseMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value || ''));
  const now = new Date();
  if (!match) return { year: now.getUTCFullYear(), month: now.getUTCMonth() };
  return { year: Number(match[1]), month: Number(match[2]) - 1 };
}

export function Calendar({ label = 'Calendar', month = '2026-11', selected = '2026-11-17', onSelect }) {
  const initial = parseMonth(month);
  const [view, setView] = useState(initial);
  const [active, setActive] = useState(selected);
  const first = new Date(Date.UTC(view.year, view.month, 1));
  const start = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  const cells = [];
  for (let index = 0; index < start; index += 1) cells.push(null);
  for (let day = 1; day <= days; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  const move = (delta, nextActive) => {
    const date = new Date(Date.UTC(view.year, view.month, nextActive || 1));
    date.setUTCDate(date.getUTCDate() + delta);
    setView({ year: date.getUTCFullYear(), month: date.getUTCMonth() });
    setActive(isoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  };
  const select = day => {
    const next = isoDate(view.year, view.month, day);
    setActive(next);
    if (onSelect) onSelect(next);
  };
  const onKeyDown = event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'PageUp') return move(-28, Number(active.slice(-2)));
    if (event.key === 'PageDown') return move(28, Number(active.slice(-2)));
    if (event.key === 'Home') return move(-Number(active.slice(-2)) + 1, 1);
    if (event.key === 'End') return move(days - Number(active.slice(-2)), days);
    const delta = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' ? -7 : 7;
    move(delta, Number(active.slice(-2)));
  };
  return html`
    <div class="sand-calendar" role="group" aria-label=${label}>
      <div class="sand-calendar-head">
        <button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Previous month" onClick=${() => setView({ year: view.month === 0 ? view.year - 1 : view.year, month: (view.month + 11) % 12 })}><${Icon} name="chevron-left" class="w-3.5 h-3.5" /></button>
        <span class="text-[13px] font-semibold text-white" aria-live="polite">${MONTH_NAMES[view.month]} ${view.year}</span>
        <button type="button" class="sand-btn sand-btn-sm p-1.5" aria-label="Next month" onClick=${() => setView({ year: view.month === 11 ? view.year + 1 : view.year, month: (view.month + 1) % 12 })}><${Icon} name="chevron-right" class="w-3.5 h-3.5" /></button>
      </div>
      <div class="sand-calendar-week" aria-hidden="true">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => html`<span key=${'w' + index}>${day}</span>`)}</div>
      <div class="sand-calendar-grid" role="grid" aria-label=${MONTH_NAMES[view.month] + ' ' + view.year} onKeyDown=${onKeyDown}>
        ${cells.map((day, index) => day == null ? html`<span key=${'empty' + index} class="sand-calendar-day is-empty"></span>` : (() => {
          const date = isoDate(view.year, view.month, day);
          const isActive = date === active;
          return html`
            <button
              key=${date}
              type="button"
              class=${'sand-calendar-day' + (isActive ? ' is-selected' : '')}
              aria-label=${MONTH_NAMES[view.month] + ' ' + day + ', ' + view.year}
              aria-pressed=${isActive ? 'true' : 'false'}
              tabindex=${isActive ? '0' : '-1'}
              onClick=${() => select(day)}
            >${day}</button>
          `;
        })())}
      </div>
    </div>
  `;
}

export function ContextMenu({ label = 'Actions', items = ['Rename', 'Copy link', 'Delete'], onSelect }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const focusItem = (index = 0) => {
    const buttons = menuRef.current ? menuRef.current.querySelectorAll('button') : [];
    const target = buttons[((index % buttons.length) + buttons.length) % buttons.length];
    if (target) target.focus();
  };
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = event => { if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false); };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);
  const onKeyDown = event => {
    if (event.key === 'Escape') { event.preventDefault(); setOpen(false); return; }
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpen(true); }
      return;
    }
    const buttons = Array.prototype.slice.call(menuRef.current ? menuRef.current.querySelectorAll('button') : []);
    const current = buttons.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') { event.preventDefault(); focusItem(current + 1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); focusItem(current - 1); }
    if (event.key === 'Home') { event.preventDefault(); focusItem(0); }
    if (event.key === 'End') { event.preventDefault(); focusItem(buttons.length - 1); }
  };
  return html`
    <div class="sand-context-menu" ref=${rootRef} tabindex="0" role="group" aria-label=${label} onKeyDown=${onKeyDown} onContextMenu=${event => { event.preventDefault(); setOpen(true); }}>
      <button type="button" class="sand-btn" aria-haspopup="menu" aria-expanded=${open ? 'true' : 'false'} onClick=${() => setOpen(!open)}>${label}<${Icon} name="chevron-down" class="w-3.5 h-3.5" /></button>
      ${open ? html`
        <div class="sand-context-menu-panel" role="menu" aria-label=${label} ref=${menuRef}>
          ${items.map((item, index) => html`
            <button key=${item} type="button" role="menuitem" class="sand-context-menu-item" tabindex=${index === 0 ? '0' : '-1'} onClick=${() => { setOpen(false); if (onSelect) onSelect(item); }}>${item}</button>
          `)}
        </div>
      ` : null}
    </div>
  `;
}

export function Drawer({ label = 'Open drawer', title = 'Drawer', side = 'left', children }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = event => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); } };
    document.addEventListener('keydown', onKeyDown);
    if (panelRef.current) panelRef.current.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);
  return html`
    <div class="sand-drawer-host">
      <button type="button" class="sand-btn" aria-haspopup="dialog" aria-expanded=${open ? 'true' : 'false'} onClick=${() => setOpen(true)}>${label}</button>
      ${open ? html`
        <div class=${'sand-drawer-backdrop sand-drawer-backdrop--' + side} onMouseDown=${event => { if (event.target === event.currentTarget) setOpen(false); }}>
          <aside class=${'sand-drawer sand-drawer--' + side} role="dialog" aria-modal="true" aria-label=${title} tabindex="-1" ref=${panelRef}>
            <div class="flex items-center justify-between gap-3">
              <h2 class="text-sm font-bold text-white">${title}</h2>
              <button type="button" class="sand-chip-remove" aria-label="Close drawer" onClick=${() => setOpen(false)}>x</button>
            </div>
            <div class="pt-3 text-[13px] text-sand-secondary">${children || 'Drawer content stays inside the page shell.'}</div>
          </aside>
        </div>
      ` : null}
    </div>
  `;
}
