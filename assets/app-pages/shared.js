/* Shared Preact building blocks for the sandUI SPA. */
import { h } from 'https://esm.sh/preact@10.26.4';
import { useEffect } from 'https://esm.sh/preact@10.26.4/hooks';
import htm from 'https://esm.sh/htm@3.1.1';

export const html = htm.bind(h);

export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

export function useIcons(deps) {
  useEffect(() => {
    refreshIcons();
  }, deps || []);
}

export function Icon({ name, class: cls = 'w-4 h-4' }) {
  return html`<i data-lucide=${name} class=${cls}></i>`;
}

export function Card({ children, class: cls = '', interactive = false, filter = true }) {
  const base = 'sand-card p-5';
  const extra = interactive ? ' sand-card-interactive' : '';
  return html`<div class=${base + extra + ' ' + cls + (filter ? ' filterable-item' : '')}>${children}</div>`;
}

export function PageHead({ eyebrow, title, description, icon }) {
  return html`
    <div class="space-y-3">
      <div class="flex flex-wrap items-center gap-2 text-[11px] text-sand-muted">
        <a href="/" onClick=${routeLink} class="hover:text-white transition">Overview</a>
        <span>/</span>
        <span class="theme-text-primary">${title}</span>
      </div>
      <div class="flex items-start gap-3">
        ${icon ? html`<div class="sand-icon-box theme-icon-active w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"><${Icon} name=${icon} class="w-5 h-5" /></div>` : null}
        <div class="space-y-1.5 min-w-0">
          ${eyebrow ? html`<div class="text-[10.5px] uppercase tracking-[0.16em] font-mono theme-text-primary">${eyebrow}</div>` : null}
          <h1 class="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">${title}</h1>
          ${description ? html`<p class="text-sand-secondary text-[15px] max-w-3xl leading-relaxed">${description}</p>` : null}
        </div>
      </div>
    </div>
  `;
}

export function SectionTitle({ title, hint, icon }) {
  return html`
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
      <div>
        <h2 class="text-lg font-bold text-white flex items-center gap-2">
          ${icon ? html`<${Icon} name=${icon} class="w-4 h-4 theme-text-primary" />` : null}
          ${title}
        </h2>
        ${hint ? html`<p class="text-xs text-sand-secondary mt-1">${hint}</p>` : null}
      </div>
    </div>
  `;
}

export function StatTile({ label, value, icon, accent = 'petal' }) {
  return html`
    <${Card}>
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1.5 min-w-0">
          <div class="text-[11px] text-sand-muted">${label}</div>
          <div class="text-2xl font-bold font-mono text-white break-words">${value}</div>
        </div>
        ${icon ? html`<div class=${'sand-icon-box ' + accent}><${Icon} name=${icon} class="w-4 h-4" /></div>` : null}
      </div>
    <//>
  `;
}

export function StatusBadge({ status }) {
  const map = {
    submitted: { label: 'Submitted', cls: 'bg-sand-pill border border-sand-border text-sand-secondary' },
    demo: { label: 'Demo made', cls: 'bg-[#bcd5ef]/15 text-[#bcd5ef]' },
    implemented: { label: 'Implemented', cls: 'bg-[#bcefd5]/15 text-[#bcefd5]' }
  };
  const item = map[status] || map.submitted;
  return html`<span class=${'inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ' + item.cls}>${item.label}</span>`;
}

export function Button({ children, onClick, accent = false, class: cls = '', type = 'button', disabled = false, title }) {
  const base = accent
    ? 'theme-bg-primary text-white hover:brightness-105'
    : 'bg-sand-surface border border-sand-border text-sand-secondary hover:text-white hover:border-sand-borderHover';
  return html`
    <button type=${type} title=${title} disabled=${disabled} onClick=${onClick}
      class=${'px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ' + base + ' ' + cls}>
      ${children}
    </button>
  `;
}

export function PillButton({ active, children, onClick }) {
  return html`
    <button onClick=${onClick} class=${'px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ' + (active ? 'bg-sand-pill text-white' : 'bg-sand-surface text-sand-secondary hover:text-white')}>
      ${children}
    </button>
  `;
}

export function Switch({ checked, onChange, label }) {
  return html`
    <button type="button" role="switch" aria-checked=${checked ? 'true' : 'false'} aria-label=${label}
      onClick=${() => onChange(!checked)}
      class=${'sand-switch relative w-11 h-6 rounded-full border transition flex-shrink-0 ' + (checked ? 'on border-transparent theme-bg-primary' : 'bg-black border-sand-border')}>
      <span class=${'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-all ' + (checked ? 'translate-x-5' : 'translate-x-0')}></span>
    </button>
  `;
}

export function Progress({ value, label, color = 'theme-bg-primary' }) {
  return html`
    <div class="space-y-1.5">
      <div class="flex justify-between text-xs">
        <span class="text-sand-secondary">${label}</span>
        <span class="font-mono text-white">${value}%</span>
      </div>
      <div class="w-full h-2 rounded-full bg-black border border-sand-border overflow-hidden">
        <div class=${'h-full rounded-full ' + color} style=${'width:' + value + '%'}></div>
      </div>
    </div>
  `;
}

export function CodeBlock({ code, id }) {
  const copy = () => {
    if (window.safeCopy) window.safeCopy(code);
    if (window.showToast) window.showToast('Copied code block', 'mint');
  };
  return html`
    <div class="bg-black border border-sand-border rounded-xl p-4 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-mono text-sand-muted">${id || 'example'}</span>
        <button onClick=${copy} class="text-xs text-sand-secondary hover:text-white flex items-center gap-1.5 cursor-pointer">
          <${Icon} name="copy" class="w-3.5 h-3.5" /><span>Copy</span>
        </button>
      </div>
      <pre class="font-mono text-[11px] text-sand-secondary overflow-x-auto leading-relaxed whitespace-pre-wrap">${code}</pre>
    </div>
  `;
}

export function routeLink(event) {
  if (window.sandNavigate) {
    event.preventDefault();
    window.sandNavigate(event.currentTarget.getAttribute('href'));
  }
}

export function Link({ to, children, class: cls = 'theme-text-primary hover:underline' }) {
  return html`<a href=${to} onClick=${routeLink} class=${cls}>${children}</a>`;
}

export function EmptyState({ title, description }) {
  return html`
    <div class="py-10 text-center space-y-2">
      <div class="sand-icon-box lavender w-10 h-10 rounded-xl flex items-center justify-center mx-auto"><${Icon} name="inbox" class="w-5 h-5" /></div>
      <div class="text-sm font-semibold text-white">${title}</div>
      <p class="text-xs text-sand-secondary">${description}</p>
    </div>
  `;
}
