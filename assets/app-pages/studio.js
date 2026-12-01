/* Studio: a component browser, inspector, state lab, code generator and a
   builder for custom elements linked to submitted ideas. */
import { useState, useEffect, useMemo } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Button, Card, PageHead, SectionTitle, PillButton, Switch,
  StatusBadge, Link, EmptyState, useIcons
} from './shared.js';
import {
  CATEGORIES, PRESETS, LANGUAGES, STATE_LABS, CATALOG,
  escapeHtml, componentKey, generateJsx, generateHtml, generateCss, generateText,
  formatCode, validateGenerated, labClasses
} from '../studio-generators.js';
import {
  CUSTOM_PREFIX, validateCustomElement, loadCustomElements, saveCustomElements,
  customCatalogEntry, formatProps, parseIdeas, resolveMarkup, sanitizeMarkup
} from '../studio-guidelines.js';
import { StudioSpecimen } from './studio-specimens.js';

function highlightCode(source) {
  const code = String(source || '');
  const pattern = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b(?:import|from|export|default|function|const|let|return|new|true|false|null|undefined)\b)|(\b(?:useState|useEffect|html|Button|Card|PillButton|Switch|Progress|Spinner|StatusBadge)\b)/g;
  let output = '';
  let last = 0;
  let match;
  while ((match = pattern.exec(code)) !== null) {
    output += escapeHtml(code.slice(last, match.index));
    const cls = match[1] ? 'tok-comment' : match[2] ? 'tok-string' : match[3] ? 'tok-keyword' : 'tok-component';
    output += '<span class="' + cls + '">' + escapeHtml(match[0]) + '</span>';
    last = match.index + match[0].length;
  }
  return output + escapeHtml(code.slice(last));
}

function readUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('component');
    const category = CATEGORIES.includes(params.get('category')) ? params.get('category') : 'All';
    const loaded = CATALOG.find(entry => entry.id === requested);
    const isCustomRequest = Boolean(requested && requested.startsWith(CUSTOM_PREFIX));
    const component = requested && (loaded || isCustomRequest) ? requested : CATALOG[0].id;
    const validCategory = category === 'All' || (loaded && loaded.category === category) || isCustomRequest ? category : 'All';
    return { component, category: validCategory, q: params.get('q') || '' };
  } catch (err) {
    return { component: CATALOG[0].id, category: 'All', q: '' };
  }
}

function writeUrlState(state, replace) {
  try {
    const url = new URL(window.location.href);
    Object.entries(state).forEach(([key, value]) => {
      if (!value || (key === 'category' && value === 'All')) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    });
    const next = url.pathname + url.search + url.hash;
    const current = window.location.pathname + window.location.search + window.location.hash;
    if (next === current) return;
    if (replace) window.history.replaceState(window.history.state || {}, '', next);
    else window.history.pushState({}, '', next);
  } catch (err) { /* History is unavailable in some embedded contexts. */ }
}

function emptyLabs() {
  const next = {};
  STATE_LABS.forEach(item => { next[item.key] = false; });
  return next;
}

function initialProps(catalog) {
  const result = {};
  catalog.forEach(entry => { result[entry.id] = Object.assign({}, entry.defaults); });
  return result;
}

function initialLabs(catalog) {
  const result = {};
  catalog.forEach(entry => { result[entry.id] = emptyLabs(); });
  return result;
}

function asLines(value) {
  return Array.isArray(value) ? value.map(String).join('\n') : String(value == null ? '' : value);
}

function splitLines(value) {
  return String(value || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
}

function InspectorField({ field, value, onChange }) {
  const id = 'inspector-' + field.key;
  if (field.type === 'boolean') {
    return html`
      <div class="sand-studio-field-row">
        <label class="text-[13px] text-sand-secondary" htmlFor=${id}>${field.label}</label>
        <${Switch} id=${id} checked=${Boolean(value)} label=${field.label} onChange=${onChange} />
      </div>
    `;
  }
  if (field.type === 'select') {
    return html`
      <label class="sand-field" htmlFor=${id}>
        <span class="sand-field-label">${field.label}</span>
        <select id=${id} class="sand-select" value=${String(value)} onChange=${event => {
          const option = field.options.find(item => String(item) === event.currentTarget.value);
          onChange(option === undefined ? value : option);
        }}>
          ${field.options.map(option => html`<option key=${String(option)} value=${String(option)}>${String(option)}</option>`)}
        </select>
      </label>
    `;
  }
  if (field.type === 'textarea' || field.type === 'multitext' || Array.isArray(value)) {
    return html`
      <label class="sand-field" htmlFor=${id}>
        <span class="sand-field-label">${field.label}${field.type === 'multitext' || Array.isArray(value) ? ' (one per line)' : ''}</span>
        <textarea id=${id} class="sand-textarea" rows=${field.rows || 3} value=${asLines(value)} onInput=${event => onChange(field.type === 'multitext' || Array.isArray(value) ? splitLines(event.currentTarget.value) : event.currentTarget.value)}></textarea>
      </label>
    `;
  }
  const inputType = field.type === 'color' ? 'color' : field.type === 'number' ? 'number' : field.type === 'url' ? 'text' : 'text';
  return html`
    <label class="sand-field" htmlFor=${id}>
      <span class="sand-field-label">${field.label}</span>
      <input
        id=${id}
        type=${inputType}
        class="sand-input"
        value=${String(value == null ? '' : value)}
        min=${field.min}
        max=${field.max}
        onInput=${event => {
          if (inputType === 'number') {
            const next = event.currentTarget.value === '' ? 0 : Number(event.currentTarget.value);
            onChange(Math.max(field.min == null ? 0 : field.min, Math.min(field.max == null ? 100 : field.max, next)));
          } else onChange(event.currentTarget.value);
        }}
      />
    </label>
  `;
}

function CodePanel({ code, filename, onFilename, language, onLanguage, wrap, onWrap, onFormat, onCopy, onDownload, error, onValidate, onClearError }) {
  return html`
    <${Card} class="sand-studio-code-card space-y-4">
      <div class="flex flex-col gap-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-2 min-w-0">
            <span class="sand-icon-box petal w-8 h-8 rounded-lg flex items-center justify-center"><${Icon} name="file-code-2" class="w-4 h-4" /></span>
            <div class="min-w-0">
              <div class="text-[13px] text-sand-muted">Generated output</div>
              <input value=${filename} onInput=${event => onFilename(event.currentTarget.value)} aria-label="Generated filename" class="sand-input !w-auto max-w-[260px] font-mono text-[13px]" />
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <${Button} size="sm" variant="outline" onClick=${onFormat}><${Icon} name="align-left" class="w-3.5 h-3.5" />Format</${Button}>
            <${Button} size="sm" variant="outline" onClick=${onWrap}><${Icon} name="wrap-text" class="w-3.5 h-3.5" />${wrap ? 'Unwrap' : 'Wrap'}</${Button}>
            <${Button} size="sm" variant="outline" onClick=${onCopy}><${Icon} name="copy" class="w-3.5 h-3.5" />Copy</${Button}>
            <${Button} size="sm" onClick=${onDownload}><${Icon} name="download" class="w-3.5 h-3.5" />Download</${Button}>
          </div>
        </div>
        <div class="sand-studio-tabs" role="tablist" aria-label="Code language">
          ${LANGUAGES.map(item => html`
            <button key=${item.value} type="button" role="tab" aria-selected=${language === item.value ? 'true' : 'false'} class=${'sand-studio-tab' + (language === item.value ? ' active' : '')} onClick=${() => onLanguage(item.value)}>${item.label}</button>
          `)}
        </div>
      </div>

      ${error ? html`
        <div class="sand-studio-alert sand-alert-error" role="alert">
          <${Icon} name="circle-x" class="w-4 h-4 flex-shrink-0" />
          <span class="text-[13px] leading-relaxed">${error}</span>
          <button type="button" class="ml-auto" aria-label="Clear error" onClick=${onClearError}><${Icon} name="x" class="w-3.5 h-3.5" /></button>
        </div>
      ` : null}

      <div class="sand-studio-code">
        <pre tabindex="0" class=${'font-mono text-[13px] leading-relaxed ' + (wrap ? 'whitespace-pre-wrap' : 'whitespace-pre overflow-x-auto')} dangerouslySetInnerHTML=${{ __html: highlightCode(code) }}></pre>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 text-[13px] text-sand-secondary">
        <span class="font-mono">${code.split('\n').length} lines / ${code.length} characters</span>
        <${Button} size="sm" onClick=${onValidate}><${Icon} name="shield-check" class="w-3.5 h-3.5" />Validate output</${Button}>
      </div>
    <//>
  `;
}

function Builder({ ideas, initial, onSave, onClose }) {
  const [form, setForm] = useState(() => Object.assign({
    id: '', label: '', category: 'Pattern', description: '', markup: '', propText: '', ideaId: '', ideaText: ''
  }, initial || {}));
  const result = useMemo(() => validateCustomElement(form), [form]);
  const set = (key, value) => setForm(current => Object.assign({}, current, { [key]: value }));

  const linkIdea = id => {
    const idea = ideas.find(item => item.id === id);
    setForm(current => Object.assign({}, current, { ideaId: id || '', ideaText: idea ? idea.text : (id ? current.ideaText : '') }));
  };

  return html`
    <${Card} class="sand-studio-builder space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div class="flex items-start gap-3">
          <span class="sand-icon-box lavender w-10 h-10 rounded-xl flex items-center justify-center"><${Icon} name="sparkles" class="w-5 h-5" /></span>
          <div class="space-y-1">
            <h2 class="text-lg font-bold text-white">${initial ? 'Edit custom element' : 'Create a custom element'}</h2>
            <p class="text-[13px] leading-relaxed text-sand-secondary">Define a new sandUI element from allowlisted markup, link it to an idea, and check it against the project guidelines before saving.</p>
          </div>
        </div>
        <${Button} size="sm" variant="outline" onClick=${onClose}><${Icon} name="x" class="w-3.5 h-3.5" />Close</${Button}>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="sand-field"><span class="sand-field-label">Element id</span><input class="sand-input" value=${form.id} placeholder="sand-timeline" onInput=${event => set('id', event.currentTarget.value)} /></label>
            <label class="sand-field"><span class="sand-field-label">Label</span><input class="sand-input" value=${form.label} placeholder="Timeline" onInput=${event => set('label', event.currentTarget.value)} /></label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="sand-field"><span class="sand-field-label">Category</span><select class="sand-select" value=${form.category} onChange=${event => set('category', event.currentTarget.value)}>${CATEGORIES.filter(item => item !== 'All').map(item => html`<option key=${item} value=${item}>${item}</option>`)}</select></label>
            <label class="sand-field"><span class="sand-field-label">Linked idea</span><select class="sand-select" value=${form.ideaId} onChange=${event => linkIdea(event.currentTarget.value)}><option value="">No idea linked</option>${ideas.map(idea => html`<option key=${idea.id} value=${idea.id}>${idea.text.slice(0, 64)}</option>`)}</select></label>
          </div>
          <label class="sand-field"><span class="sand-field-label">Short description</span><input class="sand-input" value=${form.description} placeholder="What this element is for" onInput=${event => set('description', event.currentTarget.value)} /></label>
          <label class="sand-field"><span class="sand-field-label">Idea id (paste manually)</span><input class="sand-input font-mono text-[13px]" value=${form.ideaId} placeholder="1795994180991-7r54os" onInput=${event => set('ideaId', event.currentTarget.value)} /></label>
          <label class="sand-field"><span class="sand-field-label">Props (key=value, one per line)</span><textarea class="sand-textarea font-mono text-[13px]" rows="5" value=${form.propText} placeholder=${'label=Upcoming\ncount=3'} onInput=${event => set('propText', event.currentTarget.value)}></textarea></label>
        </div>

        <div class="space-y-4">
          <label class="sand-field"><span class="sand-field-label">Markup (use {'{{prop}}'} placeholders)</span><textarea class="sand-textarea font-mono text-[13px]" rows="12" value=${form.markup} placeholder=${'<div class="sand-card space-y-2"><strong>{{label}}</strong></div>'} onInput=${event => set('markup', event.currentTarget.value)}></textarea></label>
          <div class="sand-studio-checks">
            <div class="flex items-center justify-between gap-3">
              <strong class="text-[13px] text-white">Guideline check</strong>
              <span class=${'text-[13px] font-mono ' + (result.ok ? 'text-[#bcefd5]' : 'text-[#efbcd5]')}>${result.errors.length} errors / ${result.warnings.length} warnings</span>
            </div>
            ${result.ok && result.warnings.length === 0 ? html`<p class="text-[13px] text-[#bcefd5]">Ready to save. Markup is safe, theme aware and on the spacing scale.</p>` : null}
            ${result.errors.length ? html`<ul class="sand-studio-check-list" role="alert">${result.errors.map((issue, index) => html`<li key=${'e' + index} class="text-[#efbcd5]"><${Icon} name="circle-x" class="w-3 h-3 flex-shrink-0" />${issue}</li>`)}</ul>` : null}
            ${result.warnings.length ? html`<ul class="sand-studio-check-list">${result.warnings.map((issue, index) => html`<li key=${'w' + index} class="text-[#efdfbc]"><${Icon} name="triangle-alert" class="w-3 h-3 flex-shrink-0" />${issue}</li>`)}</ul>` : null}
          </div>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-sand-border">
        <p class="text-[13px] text-sand-muted">Saved elements live in this browser and stay linked to the chosen idea.</p>
        <div class="flex gap-2">
          <${Button} variant="outline" onClick=${onClose}>Cancel</${Button}>
          <${Button} disabled=${!result.ok} onClick=${() => onSave(result.element)}><${Icon} name="check" class="w-3.5 h-3.5" />${initial ? 'Save changes' : 'Add to Studio'}</${Button}>
        </div>
      </div>
    <//>
  `;
}

function customCode(entry, props, lab, language) {
  const classes = labClasses(lab).join(' ');
  const markup = sanitizeMarkup(resolveMarkup(entry.markup, props));
  const name = componentKey(entry.label);
  if (language === 'html') {
    return '<div class="sand-studio-example' + (classes ? ' ' + classes : '') + '">\n  ' + markup + '\n</div>\n';
  }
  if (language === 'css') return generateCss(entry, props, lab);
  if (language === 'text') {
    return generateText(entry, props, lab) + 'Markup:\n' + entry.markup + '\nLinked idea: ' + (entry.ideaId || 'none') + '\n';
  }
  const imports = language === 'jsx-standalone'
    ? 'import { h } from "https://esm.sh/preact@10.26.4";\nimport htm from "https://esm.sh/htm@3.1.1";\n\nconst html = htm.bind(h);\n'
    : 'import { html } from "./shared.js";\n';
  const propLines = Object.keys(entry.defaults).map(key => '  ' + key + ': ' + JSON.stringify(props[key])).join(',\n');
  return imports + '\nexport default function ' + name + '() {\n  const previewState = ' + JSON.stringify(classes) + ';\n  const props = {\n' + propLines + '\n  };\n  const markup = ' + JSON.stringify(markup) + ';\n\n  return html`\n    <div class=${"sand-studio-example " + previewState} dangerouslySetInnerHTML=${{ __html: markup }}></div>\n  `;\n}\n';
}

export function StudioPage() {
  const [initial] = useState(readUrlState);
  const [customs, setCustoms] = useState(() => loadCustomElements());
  const catalog = useMemo(() => CATALOG.concat(customs.map(customCatalogEntry)), [customs]);
  const [selectedId, setSelectedId] = useState(initial.component);
  const [category, setCategory] = useState(initial.category);
  const [search, setSearch] = useState(initial.q);
  const [propsByComponent, setPropsByComponent] = useState(() => initialProps(CATALOG.concat(customs.map(customCatalogEntry))));
  const [labByComponent, setLabByComponent] = useState(() => initialLabs(CATALOG.concat(customs.map(customCatalogEntry))));
  const [preset, setPreset] = useState('Desktop');
  const [customWidth, setCustomWidth] = useState(1120);
  const [language, setLanguage] = useState('jsx');
  const [filename, setFilename] = useState('ButtonExample.jsx');
  const [wrap, setWrap] = useState(true);
  const [codeOverride, setCodeOverride] = useState(null);
  const [error, setError] = useState('');
  const [builder, setBuilder] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [pendingDelete, setPendingDelete] = useState(false);

  const active = catalog.find(entry => entry.id === selectedId) || catalog[0];
  const props = propsByComponent[active.id] || active.defaults;
  const lab = labByComponent[active.id] || emptyLabs();
  const query = search.trim().toLowerCase();
  const visible = catalog.filter(entry => {
    if (category !== 'All' && entry.category !== category) return false;
    return !query || (entry.label + ' ' + entry.id + ' ' + entry.category).toLowerCase().includes(query);
  });

  useIcons([selectedId, category, search, language, preset, customs.length, builder, props, lab]);

  useEffect(() => {
    const apply = () => {
      const next = readUrlState();
      setSelectedId(next.component);
      setCategory(next.category);
      setSearch(next.q);
    };
    window.addEventListener('popstate', apply);
    window.addEventListener('sandui:navigate', apply);
    return () => {
      window.removeEventListener('popstate', apply);
      window.removeEventListener('sandui:navigate', apply);
    };
  }, []);

  useEffect(() => {
    let live = true;
    fetch('/api/ideas', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then(response => response.json())
      .then(data => { if (live && data && data.ok) setIdeas(parseIdeas(data.ideas)); })
      .catch(() => { if (live) setIdeas([]); });
    return () => { live = false; };
  }, []);

  const generated = useMemo(() => {
    try {
      if (active.custom) return { code: customCode(active, props, lab, language), error: '' };
      if (language === 'jsx' || language === 'jsx-standalone') return { code: generateJsx(active, props, lab, { language }), error: '' };
      if (language === 'html') return { code: generateHtml(active, props, lab), error: '' };
      if (language === 'css') return { code: generateCss(active, props, lab), error: '' };
      return { code: generateText(active, props, lab), error: '' };
    } catch (err) {
      return { code: '', error: 'Code generation failed: ' + err.message };
    }
  }, [active, props, lab, language]);
  const code = codeOverride === null ? generated.code : codeOverride;
  const validationError = generated.error || error;

  useEffect(() => {
    const suffix = componentKey(active.label);
    const ext = language === 'html' ? 'html' : language === 'css' ? 'css' : language === 'text' ? 'txt' : 'jsx';
    setFilename(suffix + '.' + ext);
    setCodeOverride(null);
    setError('');
    setPendingDelete(false);
  }, [active.id, language]);

  const updateProp = (key, value) => {
    setPropsByComponent(current => Object.assign({}, current, { [active.id]: Object.assign({}, current[active.id], { [key]: value }) }));
    setCodeOverride(null);
  };

  const updateLab = (key, value) => {
    setLabByComponent(current => Object.assign({}, current, { [active.id]: Object.assign({}, current[active.id], { [key]: value }) }));
    setCodeOverride(null);
  };

  const selectComponent = id => {
    setSelectedId(id);
    writeUrlState({ component: id, category, q: search }, false);
  };

  const selectCategory = next => {
    const matches = catalog.filter(entry => (next === 'All' || entry.category === next) && (!query || (entry.label + ' ' + entry.id + ' ' + entry.category).toLowerCase().includes(query)));
    const nextId = matches.some(entry => entry.id === active.id) ? active.id : (matches[0] || active).id;
    setCategory(next);
    setSelectedId(nextId);
    writeUrlState({ component: nextId, category: next, q: search }, false);
  };

  const updateSearch = value => {
    setSearch(value);
    writeUrlState({ component: selectedId, category, q: value }, true);
  };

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
      if (window.showToast) window.showToast('Downloaded ' + filename, 'mint');
    } catch (err) {
      setError('Download failed: ' + err.message);
    }
  };

  const validate = () => {
    const issues = validateGenerated(code, language);
    if (issues.length) {
      setError('Validation failed: ' + issues.join('; '));
      return;
    }
    setError('');
    if (window.showToast) window.showToast('Generated output passed structural validation', 'mint');
  };

  const saveCustom = element => {
    const definition = Object.assign({}, element, { propText: formatProps(element.props) });
    const next = builder && builder.editing
      ? customs.map(item => item.id === definition.id ? definition : item)
      : customs.concat([definition]);
    if (!saveCustomElements(next)) {
      if (window.showToast) window.showToast('Browser storage is unavailable. Export the code instead.', 'magenta');
      return;
    }
    setCustoms(next);
    const entry = customCatalogEntry(definition);
    setPropsByComponent(current => Object.assign({}, current, { [entry.id]: Object.assign({}, entry.defaults) }));
    setLabByComponent(current => Object.assign({}, current, { [entry.id]: emptyLabs() }));
    setSelectedId(entry.id);
    setCategory(entry.category);
    writeUrlState({ component: entry.id, category: entry.category, q: search }, false);
    setBuilder(null);
    if (window.showToast) window.showToast(builder.editing ? 'Custom element updated' : 'Custom element added to Studio', 'mint');
  };

  const deleteCustom = () => {
    if (!active.custom) return;
    if (!pendingDelete) {
      setPendingDelete(true);
      if (window.showToast) window.showToast('Select delete again to confirm', 'butter');
      return;
    }
    const next = customs.filter(item => item.id !== active.customId);
    saveCustomElements(next);
    setCustoms(next);
    setPendingDelete(false);
    selectComponent(CATALOG[0].id);
    if (window.showToast) window.showToast('Custom element removed', 'sky');
  };

  const openBuilder = edit => {
    if (edit) {
      setBuilder({
        editing: edit.customId,
        id: edit.customId,
        label: edit.label,
        category: edit.category,
        description: edit.description || '',
        markup: edit.markup,
        propText: formatProps(edit.defaults),
        ideaId: edit.ideaId || '',
        ideaText: edit.ideaText || ''
      });
    } else {
      setBuilder({ editing: null, id: '', label: '', category: 'Pattern', description: '', markup: '', propText: '', ideaId: '', ideaText: '' });
    }
    setPendingDelete(false);
  };

  const customWidthValue = Math.max(280, Math.min(1400, Number(customWidth) || 375));
  const previewWidth = preset === 'Custom' ? customWidthValue : (PRESETS.find(item => item.label === preset) || {}).width || 100;
  const frameWidth = previewWidth === 100 ? '100%' : Math.min(previewWidth, 1120) + 'px';
  const stateClasses = labClasses(lab);
  const activeStates = stateClasses.length;
  const idea = ideas.find(item => item.id === active.ideaId);

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Interactive workbench"
        title="Component Studio"
        description="Browse the shared library, create custom elements from ideas, tune props, test states at responsive widths, and export runnable code."
        icon="wand-sparkles"
        breadcrumb=${[{ label: 'Overview', to: '/' }, { label: 'Build', to: '/demo/components' }, { label: 'Studio' }]}
      />

      ${builder ? html`<${Builder} ideas=${ideas} initial=${builder.editing ? builder : null} onSave=${saveCustom} onClose=${() => setBuilder(null)} />` : null}

      <${Card} class="sand-studio-toolbar">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2" role="group" aria-label="Component categories">
            ${CATEGORIES.map(item => html`<${PillButton} key=${item} active=${category === item} onClick=${() => selectCategory(item)}>${item}</${PillButton}>`)}
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <label class="sand-studio-search" htmlFor="studio-search">
              <${Icon} name="search" class="w-4 h-4 text-sand-muted" />
              <input id="studio-search" type="search" class="sand-input" value=${search} placeholder="Search components" onInput=${event => updateSearch(event.currentTarget.value)} />
            </label>
            <${Button} onClick=${() => openBuilder(null)}><${Icon} name="plus" class="w-3.5 h-3.5" />New custom element</${Button}>
          </div>
        </div>
      <//>

      <div class="sand-studio-shell">
        <${Card} class="sand-studio-side space-y-3">
          <div class="flex items-center justify-between gap-2">
            <${SectionTitle} title="Components" hint=${visible.length + ' available'} icon="blocks" />
          </div>
          <div class="sand-studio-catalog" role="listbox" aria-label="Components">
            ${visible.length === 0 ? html`<${EmptyState} title="No components" description="Choose another category or clear the search." />` : null}
            ${visible.map(entry => html`
              <button
                key=${entry.id}
                type="button"
                role="option"
                aria-selected=${entry.id === selectedId ? 'true' : 'false'}
                class=${'sand-studio-item' + (entry.id === selectedId ? ' active' : '')}
                onClick=${() => selectComponent(entry.id)}
              >
                <span class="sand-studio-item-icon"><${Icon} name=${entry.icon} class="w-4 h-4" /></span>
                <span class="flex-1 min-w-0 text-left">
                  <span class="block truncate text-[13px] font-semibold">${entry.label}</span>
                  <span class="block text-[13px] text-sand-muted">${entry.custom ? 'Custom element' : entry.category}</span>
                </span>
                ${entry.custom ? html`<span class="sand-studio-dot theme-bg-primary" aria-hidden="true"></span>` : null}
              </button>
            `)}
          </div>
          <div class="pt-3 border-t border-sand-border text-[13px] text-sand-secondary">
            <${Link} to="/demo/components" class="theme-text-primary hover:underline">Full component reference</${Link}>
            <span class="block pt-1"><${Link} to="/demo/ideas" class="hover:text-white">Ideas behind custom elements</${Link}></span>
          </div>
        <//>

        <div class="min-w-0 space-y-6">
          <${Card} class="sand-studio-preview-card space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <span class="sand-icon-box theme-icon-active w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"><${Icon} name=${active.icon} class="w-4 h-4" /></span>
                <div class="min-w-0">
                  <h2 class="text-base font-bold text-white truncate">${active.label} preview</h2>
                  <p class="text-[13px] text-sand-muted">${active.custom ? 'Custom element' : 'Catalog component'} / ${active.category}</p>
                </div>
                ${active.custom ? html`<${StatusBadge} status="demo" />` : null}
              </div>
              <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Preview width presets">
                ${PRESETS.map(item => html`<${PillButton} key=${item.label} active=${preset === item.label} onClick=${() => setPreset(item.label)}>${item.label}</${PillButton}>`)}
                <${PillButton} active=${preset === 'Custom'} onClick=${() => setPreset('Custom')}>Custom</${PillButton}>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3 text-[13px] text-sand-secondary">
              <label class="flex items-center gap-2" htmlFor="studio-width">Width
                <input id="studio-width" type="number" min="280" max="1400" value=${customWidthValue} onInput=${event => { setCustomWidth(Math.max(280, Math.min(1400, Number(event.currentTarget.value) || 375))); setPreset('Custom'); }} class="sand-input !w-24" />
              </label>
              <span class="font-mono text-white">${previewWidth === 100 ? '100%' : previewWidth + 'px'}</span>
              <span class="sand-studio-meta">Height 340px</span>
              ${activeStates ? html`<span class="sand-studio-state-count">${activeStates} state${activeStates === 1 ? '' : 's'}</span>` : null}
            </div>

            <div class="sand-preview-frame" style=${{ width: frameWidth, height: '340px' }}>
              <div class="sand-preview-chrome" aria-hidden="true">
                <span></span><span></span><span></span>
                <div class="sand-preview-address">studio.sandui / ${active.id}</div>
              </div>
              <div class="sand-preview-stage">
                <div key=${active.id} class=${'sand-specimen ' + stateClasses.join(' ')}>
                  <${StudioSpecimen} entry=${active} props=${props} onProp=${updateProp} />
                  <div class="sand-specimen-caption">${stateClasses.join(' ') || 'default state'}</div>
                </div>
              </div>
            </div>
          <//>

          <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <${Card} class="sand-studio-inspector space-y-3">
              <${SectionTitle} title="Properties" hint="Every control updates the preview and generated code." icon="sliders-horizontal" />
              ${active.fields.length ? active.fields.map(field => html`<${InspectorField} key=${active.id + '-' + field.key} field=${field} value=${props[field.key]} onChange=${value => updateProp(field.key, value)} />`) : html`<p class="text-[13px] text-sand-secondary">This element has no editable props.</p>`}
              <div class="flex flex-wrap gap-2 pt-2">
                <${Button} size="sm" variant="outline" onClick=${() => setPropsByComponent(current => Object.assign({}, current, { [active.id]: Object.assign({}, active.defaults) }))}>Reset properties</${Button}>
                ${active.custom ? html`
                  <${Button} size="sm" variant="outline" onClick=${() => openBuilder(active)}><${Icon} name="pencil" class="w-3.5 h-3.5" />Edit element</${Button}>
                  <${Button} size="sm" variant="danger" onClick=${deleteCustom}>${pendingDelete ? 'Confirm delete' : 'Delete element'}</${Button}>
                ` : null}
              </div>
              ${active.custom && active.guidelineIssues && active.guidelineIssues.length ? html`
                <div class="sand-studio-alert" role="status">
                  <${Icon} name="triangle-alert" class="w-4 h-4 flex-shrink-0" />
                  <span class="text-[13px] leading-relaxed">Guideline review found ${active.guidelineIssues.length} issue${active.guidelineIssues.length === 1 ? '' : 's'}: ${active.guidelineIssues.slice(0, 2).join(' ')}</span>
                  <button type="button" aria-label="Edit element to fix guidelines" onClick=${() => openBuilder(active)}><${Icon} name="pencil" class="w-3.5 h-3.5" /></button>
                </div>
              ` : null}
              ${active.custom ? html`
                <div class="sand-studio-idea">
                  <${Icon} name="lightbulb" class="w-4 h-4 theme-text-primary" />
                  <div class="min-w-0 flex-1">
                    <div class="text-[13px] font-semibold text-white">${idea ? 'Linked idea' : 'Idea reference'}</div>
                    <p class="text-[13px] text-sand-secondary break-words">${idea ? idea.text : (active.ideaText || (active.ideaId ? active.ideaId : 'No idea linked yet'))}</p>
                  </div>
                  ${active.ideaId ? html`<${Link} to="/demo/ideas" class="text-[13px] theme-text-primary hover:underline">Open</${Link}>` : null}
                </div>
              ` : null}
            <//>

            <${Card} class="sand-studio-inspector space-y-3">
              <${SectionTitle} title="State laboratory" hint="Toggle interaction and status states on the specimen." icon="flask-conical" />
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                ${STATE_LABS.map(item => html`
                  <button
                    key=${item.key}
                    type="button"
                    aria-pressed=${lab[item.key] ? 'true' : 'false'}
                    class=${'sand-pill-button sand-studio-state' + (lab[item.key] ? ' active' : '')}
                    onClick=${() => updateLab(item.key, !lab[item.key])}
                  ><${Icon} name=${item.icon} class="w-3.5 h-3.5" />${item.label}</button>
                `)}
              </div>
              <div class="pt-2 border-t border-sand-border space-y-2 text-[13px] text-sand-secondary">
                <div><span class="font-mono text-white">${activeStates}</span> states active</div>
                <${Button} size="sm" onClick=${() => setLabByComponent(current => Object.assign({}, current, { [active.id]: emptyLabs() }))}>Reset states</${Button}>
              </div>
            <//>
          </div>
        </div>
      </div>

      <${CodePanel}
        code=${code}
        filename=${filename}
        onFilename=${setFilename}
        language=${language}
        onLanguage=${value => { setLanguage(value); setCodeOverride(null); setError(''); }}
        wrap=${wrap}
        onWrap=${() => setWrap(value => !value)}
        onFormat=${() => setCodeOverride(formatCode(code))}
        onCopy=${copyCode}
        onDownload=${downloadCode}
        error=${validationError}
        onValidate=${validate}
        onClearError=${() => setError('')}
      />

      <${Card} class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><div class="text-sm font-bold text-white">From idea to element</div><p class="text-[13px] text-sand-secondary">Custom elements stay local to this browser and keep a link to the idea they came from.</p></div>
        <div class="flex flex-wrap gap-3 text-[13px]"><${Link} to="/demo/ideas">User ideas</${Link}><${Link} to="/demo/web-elements" class="text-sand-secondary hover:text-white">HTML elements</${Link}><${Link} to="/demo/everything" class="text-sand-secondary hover:text-white">Everything</${Link}></div>
      <//>
    </div>
  `;
}
