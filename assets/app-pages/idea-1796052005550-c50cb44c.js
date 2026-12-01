/* Idea 1796052005550-c50cb44c: page-local Color Math & Rule Checker.
   The palette recipe mirrors generateSandPalette / rgbToHsl / hslToRgb in
   demo.html. Everything (including the case-file checker) lives in this file;
   shared Studio, checker, navigation and styles are untouched. */
import { useState, useMemo } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Link, Button, Card, PageHead, SectionTitle, PillButton,
  Switch, useIcons
} from './shared.js';

const IDEA_ID = '1796052005550-c50cb44c';
const PAGE_ROUTE = '/ideas/id' + IDEA_ID;
const DEFAULT_BASE = '#38BDF8';
const FAILURE_SAMPLE = '#FF3366';

const SCHEMES = [
  {
    id: 'sand',
    label: 'Sand demo',
    hint: 'Exact demo.html recipe: primary H+0 / S56 / L82, secondary H+18 / S38 / L68, deep H+0 / S36 / L24, vivid H+0 / S68 / L54.',
    steps: [
      { key: 'primary', label: 'Primary', dh: 0, s: 56, l: 82 },
      { key: 'secondary', label: 'Secondary', dh: 18, s: 38, l: 68 },
      { key: 'deep', label: 'Deep', dh: 0, s: 36, l: 24 },
      { key: 'vivid', label: 'Vivid', dh: 0, s: 68, l: 54 }
    ]
  },
  {
    id: 'analogous',
    label: 'Analogous',
    hint: 'Neighbouring hues: primary H+0, secondary H+28, deep H-12, vivid H+14, using the same pastel and deep lightness bands.',
    steps: [
      { key: 'primary', label: 'Primary', dh: 0, s: 58, l: 82 },
      { key: 'secondary', label: 'Secondary', dh: 28, s: 40, l: 68 },
      { key: 'deep', label: 'Deep', dh: -12, s: 34, l: 24 },
      { key: 'vivid', label: 'Vivid', dh: 14, s: 70, l: 54 }
    ]
  },
  {
    id: 'split',
    label: 'Split complement',
    hint: 'Contrast accents: secondary H+150, deep H+180, vivid H+210 while keeping the sand lightness bands.',
    steps: [
      { key: 'primary', label: 'Primary', dh: 0, s: 56, l: 82 },
      { key: 'secondary', label: 'Secondary', dh: 150, s: 38, l: 68 },
      { key: 'deep', label: 'Deep', dh: 180, s: 34, l: 24 },
      { key: 'vivid', label: 'Vivid', dh: 210, s: 66, l: 54 }
    ]
  },
  {
    id: 'mono',
    label: 'Monochrome',
    hint: 'One hue only: saturation and lightness carry the whole four-token hierarchy.',
    steps: [
      { key: 'primary', label: 'Primary', dh: 0, s: 34, l: 84 },
      { key: 'secondary', label: 'Secondary', dh: 0, s: 24, l: 70 },
      { key: 'deep', label: 'Deep', dh: 0, s: 22, l: 23 },
      { key: 'vivid', label: 'Vivid', dh: 0, s: 58, l: 50 }
    ]
  }
];

const SEEDS = [
  { label: 'Petal', hex: '#EFBCD5' },
  { label: 'Mint', hex: '#BCEFD5' },
  { label: 'Sky', hex: '#BCD5EF' },
  { label: 'Butter', hex: '#EFDFBC' },
  { label: 'Magenta', hex: '#C22887' }
];

function normalizeHex(raw) {
  let clean = String(raw == null ? '' : raw).trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) clean = clean.split('').map(char => char + char).join('');
  return /^[0-9a-fA-F]{6}$/.test(clean) ? '#' + clean.toUpperCase() : null;
}

function hexToRgb(hex) {
  const value = normalizeHex(hex) || DEFAULT_BASE;
  const number = parseInt(value.slice(1), 16);
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
}

function rgbToHex(r, g, b) {
  const clamp = value => Math.max(0, Math.min(255, Math.round(Number(value) || 0)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToHsl(r, g, b) {
  const rn = Math.max(0, Math.min(255, Number(r) || 0)) / 255;
  const gn = Math.max(0, Math.min(255, Number(g) || 0)) / 255;
  const bn = Math.max(0, Math.min(255, Number(b) || 0)) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const delta = max - min;
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === rn) h = (gn - bn) / delta + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  const hue = ((Number(h) || 0) % 360 + 360) % 360;
  const sat = Math.max(0, Math.min(100, Number(s) || 0)) / 100;
  const light = Math.max(0, Math.min(100, Number(l) || 0)) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) { r = c; g = x; }
  else if (hue < 120) { r = x; g = c; }
  else if (hue < 180) { g = c; b = x; }
  else if (hue < 240) { g = x; b = c; }
  else if (hue < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = value => {
    const normalized = value / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  const high = Math.max(a, b);
  const low = Math.min(a, b);
  return (high + 0.05) / (low + 0.05);
}

function hueDistance(a, b) {
  const distance = Math.abs((Number(a) || 0) - (Number(b) || 0)) % 360;
  return distance > 180 ? 360 - distance : distance;
}

function formatRatio(value) {
  return Number.isFinite(value) ? value.toFixed(2) + ':1' : '-';
}

function buildPalette(hex, schemeId) {
  const base = normalizeHex(hex) || DEFAULT_BASE;
  const scheme = SCHEMES.find(item => item.id === schemeId) || SCHEMES[0];
  const baseRgb = hexToRgb(base);
  const { h } = rgbToHsl(baseRgb.r, baseRgb.g, baseRgb.b);
  return scheme.steps.map(step => {
    const tuned = hslToRgb(h + step.dh, step.s, step.l);
    const color = rgbToHex(tuned.r, tuned.g, tuned.b);
    const hsl = rgbToHsl(tuned.r, tuned.g, tuned.b);
    const black = contrast(color, '#000000');
    const white = contrast(color, '#FFFFFF');
    const best = black >= white ? { label: 'black', ratio: black } : { label: 'white', ratio: white };
    return {
      key: step.key,
      label: step.label,
      hex: color,
      hsl,
      hslText: 'H ' + Math.round(hsl.h) + ' S ' + Math.round(hsl.s) + ' L ' + Math.round(hsl.l),
      contrast: { black, white },
      best
    };
  });
}

function makeCaseText(palette, includeFailure) {
  const lines = palette.map(item => '--theme-' + item.key + ': ' + item.hex + ';');
  if (includeFailure) lines.push('--theme-outsider: ' + FAILURE_SAMPLE + ';');
  return lines.join('\n');
}

function parseCase(text) {
  const entries = [];
  String(text || '').split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || /^(\/\/|\/\*|#)/.test(trimmed)) return;
    const declaration = trimmed.match(/^(--[\w-]+|[A-Za-z][\w-]*)\s*:\s*(.+?)\s*;?$/);
    const id = 'case-line-' + index;
    if (!declaration) {
      entries.push({ id, name: 'line ' + (index + 1), raw: trimmed.slice(0, 48), hex: '', status: 'skip', reason: 'Not a color declaration' });
      return;
    }
    const rawValue = declaration[2].trim().replace(/;$/, '');
    const hex = normalizeHex(rawValue);
    if (!hex) {
      entries.push({ id, name: declaration[1], raw: rawValue, hex: '', status: 'skip', reason: 'Invalid hex value' });
      return;
    }
    entries.push({ id, name: declaration[1], raw: rawValue, hex, status: 'parsed', reason: '' });
  });
  return entries;
}

function checkFamily(hex, palette) {
  const normalized = normalizeHex(hex);
  if (!normalized) return { ok: false, reason: 'Invalid hex value' };
  const { r, g, b } = hexToRgb(normalized);
  const hsl = rgbToHsl(r, g, b);
  const exact = palette.find(item => item.hex.toUpperCase() === normalized.toUpperCase());
  if (exact) return { ok: true, reason: 'exact ' + exact.label + ' output from the demo math' };

  let nearest = null;
  palette.forEach(item => {
    const dh = hueDistance(hsl.h, item.hsl.h);
    const ds = Math.abs(hsl.s - item.hsl.s);
    const dl = Math.abs(hsl.l - item.hsl.l);
    const score = dh / 10 + ds / 8 + dl / 8;
    if (!nearest || score < nearest.score) nearest = { item, dh, ds, dl, score };
  });
  if (!nearest) return { ok: false, reason: 'No generated palette to compare against' };
  const summary = 'dH ' + Math.round(nearest.dh) + '°, dS ' + Math.round(nearest.ds) + '%, dL ' + Math.round(nearest.dl) + '% vs ' + nearest.item.label;
  if (nearest.dh <= 10 && nearest.ds <= 8 && nearest.dl <= 8) {
    return { ok: true, reason: 'within ' + nearest.item.label + ' tolerance (' + summary + ')' };
  }
  return { ok: false, reason: 'outside computed family (' + summary + ')' };
}

function evaluateCase(entries, palette, enabled) {
  return entries.map(entry => {
    if (entry.status === 'skip') return Object.assign({}, entry, { status: 'skip' });
    if (!enabled) return Object.assign({}, entry, { status: 'unchecked', reason: 'Family checker is off' });
    const verdict = checkFamily(entry.hex, palette);
    return Object.assign({}, entry, { status: verdict.ok ? 'pass' : 'fail', reason: verdict.reason });
  });
}

function VerdictBadge({ status }) {
  const presets = {
    pass: { label: 'PASS', icon: 'check', cls: 'bg-[#bcefd5]/15 text-[#bcefd5]' },
    fail: { label: 'FAIL', icon: 'x', cls: 'bg-[#efbcd5]/15 text-[#efbcd5]' },
    skip: { label: 'SKIP', icon: 'triangle-alert', cls: 'bg-[#efdfbc]/15 text-[#efdfbc]' },
    unchecked: { label: 'OFF', icon: 'info', cls: 'bg-sand-pill border border-sand-border text-sand-secondary' }
  };
  const preset = presets[status] || presets.unchecked;
  return html`
    <span class=${'inline-flex flex-shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[13px] font-semibold ' + preset.cls}>
      <${Icon} name=${preset.icon} class="w-3 h-3" />${preset.label}
    </span>
  `;
}

export function Idea1796052005550Page() {
  const [baseText, setBaseText] = useState(DEFAULT_BASE.slice(1));
  const [baseHex, setBaseHex] = useState(DEFAULT_BASE);
  const [pickerValue, setPickerValue] = useState(DEFAULT_BASE.toLowerCase());
  const [scheme, setScheme] = useState(SCHEMES[0].id);
  const [caseText, setCaseText] = useState(() => makeCaseText(buildPalette(DEFAULT_BASE, SCHEMES[0].id), true));
  const [checkerEnabled, setCheckerEnabled] = useState(true);
  const [inputError, setInputError] = useState('');
  const [copyState, setCopyState] = useState('');

  const palette = useMemo(() => buildPalette(baseHex, scheme), [baseHex, scheme]);
  const checked = useMemo(() => evaluateCase(parseCase(caseText), palette, checkerEnabled), [caseText, palette, checkerEnabled]);
  const counts = useMemo(() => ({
    pass: checked.filter(item => item.status === 'pass').length,
    fail: checked.filter(item => item.status === 'fail').length,
    skip: checked.filter(item => item.status === 'skip').length
  }), [checked]);
  const cssText = useMemo(() => ':root {\n' + palette.map(item => '  --theme-' + item.key + ': ' + item.hex.toLowerCase() + ';').join('\n') + '\n}', [palette]);
  const schemeInfo = SCHEMES.find(item => item.id === scheme) || SCHEMES[0];

  useIcons([baseText, baseHex, pickerValue, scheme, caseText, checkerEnabled, inputError, copyState, palette, checked, counts]);

  const setBase = value => {
    const raw = String(value == null ? '' : value);
    const normalized = normalizeHex(raw);
    setBaseText(raw);
    setCopyState('');
    if (normalized) {
      setBaseHex(normalized);
      setPickerValue(normalized.toLowerCase());
      setInputError('');
    } else {
      setInputError('Use 3 or 6 hex digits (with or without #). The last valid color stays active.');
    }
  };

  const applyBase = value => {
    const normalized = normalizeHex(value) || DEFAULT_BASE;
    setBaseText(normalized.slice(1));
    setBaseHex(normalized);
    setPickerValue(normalized.toLowerCase());
    setInputError('');
    setCopyState('');
  };

  const changeScheme = id => {
    setScheme(id);
    setCopyState('');
  };

  const copyCss = () => {
    try {
      const ok = typeof window.safeCopy === 'function' ? window.safeCopy(cssText) : false;
      setCopyState(ok ? 'Copied CSS variables' : 'Copy unavailable - select the CSS manually');
      if (typeof window.showToast === 'function') {
        window.showToast(ok ? 'Copied page-local color variables' : 'Copy failed. Select the CSS manually.', ok ? 'mint' : 'magenta');
      }
    } catch (err) {
      setCopyState('Copy failed - select the CSS manually');
    }
  };

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Idea 1796052005550-c50cb44c / page only"
        title="Color Math & Rule Checker"
        description="A local sandUI palette lab: enter a base hex, pick a scheme, read contrast ratios, and check case-file color declarations against the computed family."
        icon="palette"
        breadcrumb=${[{ label: 'Ideas', to: '/demo/ideas' }, { label: 'Color Math & Rule Checker' }]}
      />

      <${Card} class="space-y-3 border border-sand-border bg-sand-surface">
        <div class="flex items-start gap-3">
          <span class="sand-icon-box lavender w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"><${Icon} name="info" class="w-4 h-4" /></span>
          <div class="min-w-0 space-y-2">
            <div class="text-sm font-bold text-white">Page-only demo</div>
            <p class="text-[13px] leading-relaxed text-sand-secondary">Color Math & Rule Checker is implemented only in this file. Shared Studio/checker code, navigation and global styles are unchanged.</p>
            <code class="block break-all font-mono text-[13px] text-sand-muted">${PAGE_ROUTE}</code>
          </div>
        </div>
      <//>

      <${Card} class="space-y-5">
        <${SectionTitle} title="Base color & scheme" hint="HSL recipe copied from demo.html generateSandPalette; presets shift the same four-token set." icon="sliders-horizontal" />
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <label class="sand-field" htmlFor="idea-base-hex">
            <span class="sand-field-label">Base hex</span>
            <input id="idea-base-hex" class="sand-input font-mono uppercase" value=${baseText} maxlength="7" placeholder="38BDF8" onInput=${event => setBase(event.currentTarget.value)} />
          </label>
          <label class="sand-field" htmlFor="idea-base-picker">
            <span class="sand-field-label">Color picker</span>
            <input id="idea-base-picker" type="color" class="w-full h-10 rounded-lg bg-transparent border border-sand-border cursor-pointer" value=${pickerValue} onInput=${event => applyBase(event.currentTarget.value)} />
          </label>
        </div>
        <div class=${'flex items-start gap-2 text-[13px] ' + (inputError ? 'text-[#efbcd5]' : 'text-sand-muted')}>
          <${Icon} name=${inputError ? 'triangle-alert' : 'check'} class="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>${inputError || ('Using ' + baseHex + '. 3- or 6-digit hex accepted.')}</span>
        </div>
        <div class="space-y-2">
          <div class="text-[13px] font-semibold text-white">Scheme presets</div>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Scheme presets">
            ${SCHEMES.map(item => html`<${PillButton} key=${item.id} active=${scheme === item.id} onClick=${() => changeScheme(item.id)}>${item.label}<//>`)}
          </div>
          <p class="text-[13px] leading-relaxed text-sand-secondary">${schemeInfo.hint}</p>
        </div>
        <div class="space-y-2 pt-3 border-t border-sand-border">
          <div class="text-[13px] font-semibold text-white">Quick seeds from the demo</div>
          <div class="flex flex-wrap gap-2">
            ${SEEDS.map(item => html`
              <${PillButton} key=${item.hex} active=${baseHex === item.hex} onClick=${() => applyBase(item.hex)}>
                <span class="inline-flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full border border-sand-border" style=${{ backgroundColor: item.hex.toLowerCase() }}></span>
                  ${item.label}
                </span>
              <//>
            `)}
          </div>
        </div>
      <//>

      <${Card} class="space-y-4">
        <${SectionTitle} title="Generated sand palette" hint="Four tokens with WCAG contrast on black and white." icon="palette" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${palette.map(item => html`
            <div key=${item.key} class="rounded-xl border border-sand-border bg-black p-3 space-y-3">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-9 h-9 rounded-lg border border-sand-border flex-shrink-0" style=${{ backgroundColor: item.hex }} aria-hidden="true"></span>
                  <div class="min-w-0">
                    <div class="text-[13px] font-bold text-white">${item.label}</div>
                    <div class="font-mono text-[13px] text-sand-muted break-all">${item.hex}</div>
                  </div>
                </div>
                <span class="text-[13px] font-mono text-sand-secondary text-right">${item.hslText}</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="rounded-lg border border-sand-border bg-sand-surface p-2">
                  <div class="text-[13px] text-sand-muted">on #000000</div>
                  <div class="font-mono text-[13px] text-white">${formatRatio(item.contrast.black)}</div>
                </div>
                <div class="rounded-lg border border-sand-border bg-sand-surface p-2">
                  <div class="text-[13px] text-sand-muted">on #ffffff</div>
                  <div class="font-mono text-[13px] text-white">${formatRatio(item.contrast.white)}</div>
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span class="text-sand-secondary">Readable text: <span class="font-mono text-white">${item.best.label}</span></span>
                <span class=${item.best.ratio >= 4.5 ? 'text-[#bcefd5]' : 'text-[#efdfbc]'}>
                  ${item.best.ratio >= 4.5 ? 'AA ' : 'low '}${formatRatio(item.best.ratio)}
                </span>
              </div>
            </div>
          `)}
        </div>
      <//>

      <${Card} class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <${SectionTitle} title="Case file & rule check" hint="Declarations are checked against the four generated outputs above." icon="shield-check" />
          <div class="flex items-center gap-2">
            <span class="text-[13px] text-sand-secondary">Family checker</span>
            <${Switch} id="idea-checker-toggle" checked=${checkerEnabled} label="Family checker" onChange=${value => setCheckerEnabled(Boolean(value))} />
          </div>
        </div>
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div class="space-y-3">
            <label class="sand-field" htmlFor="idea-case-file">
              <span class="sand-field-label">case.css (one color declaration per line)</span>
              <textarea id="idea-case-file" class="sand-textarea font-mono text-[13px]" rows="11" value=${caseText} onInput=${event => setCaseText(event.currentTarget.value)} spellcheck="false"></textarea>
            </label>
            <div class="flex flex-wrap gap-2">
              <${Button} size="sm" variant="outline" onClick=${() => setCaseText(makeCaseText(palette, false))}>Sync from palette<//>
              <${Button} size="sm" variant="outline" onClick=${() => setCaseText(makeCaseText(palette, true))}>Load failing sample<//>
            </div>
            <div class="rounded-xl border border-sand-border bg-black p-3 space-y-2 text-[13px] leading-relaxed text-sand-secondary">
              <div class="font-semibold text-white">Rules used by this page-only checker</div>
              <div>Exact match to a generated token passes.</div>
              <div>Otherwise: hue within 10 degrees, saturation within 8% and lightness within 8% of the nearest token passes.</div>
              <div>Everything else is flagged as outside the computed family.</div>
            </div>
          </div>
          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="sand-chip text-[13px]"><span class="text-[#bcefd5]">${counts.pass} pass</span></span>
              <span class="sand-chip text-[13px]"><span class="text-[#efbcd5]">${counts.fail} fail</span></span>
              <span class="sand-chip text-[13px]"><span class="text-[#efdfbc]">${counts.skip} skipped</span></span>
              ${checkerEnabled ? null : html`<span class="sand-chip text-[13px] text-sand-secondary">checker off</span>`}
            </div>
            <div class="space-y-2">
              ${checked.length ? checked.map(item => html`
                <div key=${item.id} class="rounded-xl border border-sand-border bg-black p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono text-[13px] text-white break-all">${item.name}</span>
                      <span class="font-mono text-[13px] text-sand-secondary">${item.raw || '(empty)'}</span>
                    </div>
                    ${item.hex ? html`
                      <div class="flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full border border-sand-border" style=${{ backgroundColor: item.hex.toLowerCase() }}></span>
                        <span class="font-mono text-[13px] text-sand-muted">${item.hex}</span>
                      </div>
                    ` : null}
                    <div class="text-[13px] text-sand-secondary break-words">${item.reason}</div>
                  </div>
                  <${VerdictBadge} status=${item.status} />
                </div>
              `) : html`<p class="rounded-xl border border-dashed border-sand-border p-6 text-center text-[13px] text-sand-muted">Add a declaration like --theme-primary: #B7DBEB; to check it.</p>`}
            </div>
          </div>
        </div>
      <//>

      <${Card} class="space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <${SectionTitle} title="CSS output" hint="Copy the generated theme variables, then paste them into a checked case file." icon="file-code-2" />
          <${Button} size="sm" onClick=${copyCss}><${Icon} name="copy" class="w-3.5 h-3.5" />Copy CSS<//>
        </div>
        <div class="sand-code-block">
          <pre tabindex="0" class="font-mono text-[13px] text-sand-secondary leading-relaxed whitespace-pre-wrap">${cssText}</pre>
        </div>
        ${copyState ? html`
          <div class="flex items-center gap-2 text-[13px] text-sand-secondary">
            <${Icon} name=${copyState.indexOf('Copied') === 0 ? 'check' : 'triangle-alert'} class="w-3.5 h-3.5" />${copyState}
          </div>
        ` : null}
      <//>

      <${Card} class="flex flex-wrap items-center justify-between gap-3">
        <div class="text-[13px] text-sand-secondary">Only registered at <code class="font-mono text-white">${PAGE_ROUTE}</code>. No shared files were changed.</div>
        <div class="flex flex-wrap gap-3 text-[13px]">
          <${Link} to="/demo/ideas">All ideas<//>
          <${Link} to="/demo/studio" class="text-sand-secondary hover:text-white">Component Studio<//>
        </div>
      <//>
    </div>
  `;
}
