/* Guideline checks and local storage for Studio custom elements.
   Pure helpers live here so they can be tested in Node; storage access is
   injected and guarded so the module also works in embedded browsers. */
import { CATEGORIES } from './studio-generators.js';
import { sanitizeNode } from './element-sanitizer.js';

export const CUSTOM_STORAGE_KEY = 'sandui:studio:custom-elements';
export const CUSTOM_PREFIX = 'custom-';

const ALLOWED_SPACING = new Set([0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96]);
const ALLOWED_RADIUS = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 24, 999]);
const TAILWIND_SPACING = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 9: 36, 10: 40, 11: 44, 12: 48, 14: 56, 16: 64, 18: 72, 20: 80, 24: 96 };
const TAILWIND_RADIUS = { DEFAULT: 4, sm: 2, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, full: 999 };
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

const text = value => String(value == null ? '' : value).trim();
const lower = value => text(value).toLowerCase();

export function parseProps(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const props = {};
    Object.keys(value).forEach(key => {
      const clean = key.replace(/[^A-Za-z0-9_-]/g, '');
      if (clean) props[clean] = value[key];
    });
    return props;
  }
  const source = Array.isArray(value) ? value.join('\n') : text(value);
  if (!source) return {};
  const props = {};
  source.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const separator = trimmed.indexOf('=');
    if (separator < 1) return;
    const key = trimmed.slice(0, separator).trim().replace(/[^A-Za-z0-9_-]/g, '');
    if (!key) return;
    let raw = trimmed.slice(separator + 1).trim();
    if (raw === 'true') raw = true;
    else if (raw === 'false') raw = false;
    else if (/^-?\d+(?:\.\d+)?$/.test(raw)) raw = Number(raw);
    else if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) raw = raw.slice(1, -1);
    props[key] = raw;
  });
  return props;
}

export function formatProps(props) {
  return Object.keys(props || {}).map(key => key + '=' + String(props[key])).join('\n');
}

export function parseIdeas(value) {
  const source = Array.isArray(value) ? value : [];
  return source.map(item => ({
    id: text(item && item.id),
    text: text(item && item.text).slice(0, 2000),
    status: text(item && item.status) || 'submitted'
  })).filter(item => /^[A-Za-z0-9_-]{6,80}$/.test(item.id));
}

export function normalizeCustomElement(input) {
  const source = input || {};
  const rawId = text(source.id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const id = rawId.startsWith(CUSTOM_PREFIX) ? rawId.slice(CUSTOM_PREFIX.length) : rawId;
  const category = CATEGORIES.includes(source.category) ? source.category : 'Pattern';
  const ideaId = text(source.ideaId);
  return {
    id,
    label: text(source.label).slice(0, 60),
    description: text(source.description).slice(0, 240),
    category,
    markup: String(source.markup == null ? '' : source.markup).slice(0, 4000),
    props: parseProps(source.props || source.propText || {}),
    ideaId: /^[A-Za-z0-9_-]{6,80}$/.test(ideaId) ? ideaId : '',
    ideaText: text(source.ideaText).slice(0, 2000),
    createdAt: text(source.createdAt) || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function validateMarkup(markup, issues) {
  if (!markup) {
    issues.errors.push('Add markup for the element.');
    return;
  }
  if (/<(?:script|iframe|object|embed|link|meta|base|form|svg)\b/i.test(markup)) issues.errors.push('Use only the sandUI markup allowlist. Scripts, frames, forms, metadata and inline SVG are not allowed.');
  if (/<[^>]*\son[a-z]+\s*=/i.test(markup)) issues.errors.push('Event handler attributes are not allowed. Keep the element declarative.');
  if (/<[^>]*\sstyle\s*=/i.test(markup)) issues.errors.push('Inline style attributes are not allowed. Use sandUI classes or theme variables.');
  if (/javascript\s*:/i.test(markup)) issues.errors.push('javascript: URLs are not allowed.');
  if (/\b(?:alert|confirm|prompt)\s*\(/i.test(markup)) issues.errors.push('Use showToast from assets/core.js instead of alert, confirm or prompt.');
  if (/<img\b(?![^>]*\balt\s*=)/i.test(markup)) issues.errors.push('Every image needs an alt attribute.');
  if (/<button\b(?![^>]*>(?:[^<]|\{\{[^}]+\}\})+<\/button>)/i.test(markup) && !/<button\b[^>]*aria-label\s*=/.test(markup)) issues.warnings.push('Give icon-only buttons an aria-label.');
  if (/<a\b(?![^>]*\bhref\s*=)/i.test(markup)) issues.errors.push('Links need an href attribute.');
  if (/<input\b(?![^>]*aria-label\s*=)/i.test(markup) && !/<label\b/i.test(markup)) issues.warnings.push('Label inputs with a label element or aria-label.');

  const spacing = new Set();
  let match;
  const tailwindPattern = /\b(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|inset|top|right|bottom|left)-(\d+)\b/g;
  while ((match = tailwindPattern.exec(markup)) !== null) spacing.add(Number(match[1]));
  const cssPattern = /\b(?:padding|margin|gap|top|right|bottom|left)(?:-[a-z]+)?\s*:\s*(-?\d+)px/gi;
  while ((match = cssPattern.exec(markup)) !== null) spacing.add(Math.abs(Number(match[1])));
  spacing.forEach(value => {
    const pixels = Number.isInteger(value) && value >= 0 && value <= 24 ? (TAILWIND_SPACING[value] == null ? -1 : TAILWIND_SPACING[value]) : value;
    if (!ALLOWED_SPACING.has(pixels)) issues.errors.push('Spacing value ' + value + ' is off the sandUI scale.');
  });

  const radius = new Set();
  const radiusPattern = /\b(?:rounded(?:-(?:sm|md|lg|xl|2xl|3xl|full))?|border-radius\s*:\s*(\d+)px)/gi;
  while ((match = radiusPattern.exec(markup)) !== null) {
    if (match[1] != null) radius.add(Number(match[1]));
    else radius.add(TAILWIND_RADIUS[(match[0].split('-')[1] || 'DEFAULT').toLowerCase()] == null ? -1 : TAILWIND_RADIUS[(match[0].split('-')[1] || 'DEFAULT').toLowerCase()]);
  }
  radius.forEach(value => {
    if (!ALLOWED_RADIUS.has(value)) issues.errors.push('Radius value ' + value + ' is off the sandUI scale.');
  });

  if (/-(?:\[#[0-9a-f]{3,8}\]|\[rgb\()/i.test(markup)) issues.warnings.push('Use a theme token instead of a hard-coded color class so palette switching works.');
  if (/--theme-primary|\btheme-bg-primary\b|\btheme-text-primary\b/.test(markup) === false && /active|selected|primary/i.test(markup)) issues.warnings.push('Active states should use theme classes such as theme-bg-primary.');
}

export function validateCustomElement(input) {
  const def = normalizeCustomElement(input);
  const issues = { errors: [], warnings: [], ok: true };
  if (def.id.length < 3) issues.errors.push('Give the element an id with at least three letters.');
  else if (!def.id.startsWith('sand-')) issues.warnings.push('Prefix the element id with sand- to match sandUI utility names.');
  if (!def.label) issues.errors.push('Give the element a short label.');
  else if (EMOJI_RE.test(def.label + def.description + def.markup)) issues.errors.push('Use plain words instead of emoji in names, copy and markup.');
  if (def.ideaId && !/^[A-Za-z0-9_-]{6,80}$/.test(def.ideaId)) issues.errors.push('Linked idea id is not valid.');
  validateMarkup(def.markup, issues);

  const placeholders = new Set();
  const placeholderPattern = /\{\{\s*([A-Za-z][A-Za-z0-9_-]*)\s*\}\}/g;
  let match;
  while ((match = placeholderPattern.exec(def.markup)) !== null) placeholders.add(match[1]);
  Object.keys(def.props).forEach(key => {
    if (!placeholders.has(key)) issues.warnings.push('Prop ' + key + ' is not used in the markup.');
  });
  placeholders.forEach(key => {
    if (!Object.prototype.hasOwnProperty.call(def.props, key)) issues.errors.push('Prop ' + key + ' is used in the markup but has no default.');
  });
  Object.keys(def.props).forEach(key => {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(key)) issues.errors.push('Prop name ' + key + ' is not valid.');
  });
  issues.ok = issues.errors.length === 0;
  return { element: def, ...issues };
}

export function storageFor(storage) {
  if (storage) return storage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch (err) { /* Storage can be blocked by privacy settings. */ }
  return null;
}

export function loadCustomElements(storage) {
  const store = storageFor(storage);
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(CUSTOM_STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 100).map(item => normalizeCustomElement(item)).filter(item => item.id && item.label && item.markup);
  } catch (err) {
    return [];
  }
}

export function saveCustomElements(list, storage) {
  const store = storageFor(storage);
  if (!store) return false;
  try {
    store.setItem(CUSTOM_STORAGE_KEY, JSON.stringify((list || []).slice(0, 100).map(normalizeCustomElement)));
    return true;
  } catch (err) {
    return false;
  }
}

function propType(value) {
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  return 'text';
}

export function customCatalogEntry(definition) {
  const element = normalizeCustomElement(definition);
  const props = element.props;
  const report = validateCustomElement(element);
  const guidelineIssues = report.errors.concat(report.warnings);
  return {
    id: CUSTOM_PREFIX + element.id,
    label: element.label,
    category: element.category,
    icon: 'sparkles',
    defaults: props,
    fields: Object.keys(props).map(key => ({ key, label: key.replace(/[-_]/g, ' '), type: propType(props[key]), min: 0, max: 100 })),
    custom: true,
    customId: element.id,
    markup: element.markup,
    description: element.description,
    ideaId: element.ideaId,
    ideaText: element.ideaText,
    guidelineOk: report.ok,
    guidelineIssues
  };
}

export function resolveMarkup(markup, props) {
  return String(markup || '').replace(/\{\{\s*([A-Za-z][A-Za-z0-9_-]*)\s*\}\}/g, (whole, key) => {
    const value = props && Object.prototype.hasOwnProperty.call(props, key) ? props[key] : '';
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  });
}

export function sanitizeMarkup(markup) {
  if (typeof document === 'undefined') return '';
  const doc = new DOMParser().parseFromString(String(markup || ''), 'text/html');
  const fragment = document.createDocumentFragment();
  const state = { count: 0 };
  Array.from(doc.body.childNodes).forEach(node => {
    const clean = sanitizeNode(node, document, 0, state);
    if (clean) fragment.appendChild(clean);
  });
  const holder = document.createElement('div');
  holder.appendChild(fragment);
  return holder.innerHTML;
}
