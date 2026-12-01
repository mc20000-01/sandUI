/* Live specimens for every Studio catalog entry. Built only from shared and
   ui-kit primitives so no preview can reference a component that does not
   exist. Each specimen stays declarative and theme aware. */
import {
  html, Icon, Button, Card, PillButton, Switch, Progress, StatusBadge,
  StatTile, Spinner, EmptyState, Tooltip
} from './shared.js';
import {
  Avatar, LikeButton, ReactionPicker, FollowButton, MessageItem,
  MessageComposer, TypingIndicator, FileUploader, SplitPanels
} from './ui-kit.js';
import { resolveMarkup, sanitizeMarkup } from '../studio-guidelines.js';

const asText = value => String(value == null ? '' : value);
const lines = value => (Array.isArray(value) ? value : asText(value).split(/\r?\n/))
  .map(item => asText(item && item.label ? item.label : item).trim()).filter(Boolean);
const amount = (value, fallback, min, max) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, Math.round(number)));
};
const tone = (value, fallback) => /^(primary|success|warning|error|info)$/.test(value) ? value : fallback;

function Frame({ children, wide = false }) {
  return html`<div class=${'sand-specimen-frame' + (wide ? ' sand-specimen-frame--wide' : '')}>${children}</div>`;
}

function MediaThumb({ icon = 'play', label = 'Media preview' }) {
  return html`
    <div class="sand-specimen-media" role="img" aria-label=${label}>
      <${Icon} name=${icon} class="w-5 h-5 theme-text-primary" />
      <span>${label}</span>
    </div>
  `;
}

function Meter({ value, label }) {
  const safe = amount(value, 0, 0, 100);
  return html`
    <div class="sand-specimen-meter" role="meter" aria-label=${label} aria-valuenow=${safe} aria-valuemin="0" aria-valuemax="100">
      <div class="theme-bg-primary h-full" style=${'width:' + safe + '%'}></div>
    </div>
  `;
}

function Spark({ values }) {
  const data = lines(values).map(Number).filter(Number.isFinite).slice(0, 14);
  const source = data.length ? data : [12, 15, 18, 22, 19];
  const max = Math.max.apply(null, source.concat([1]));
  return html`<div class="sand-specimen-spark" aria-hidden="true">${source.map((value, index) => html`<span key=${index} style=${'height:' + Math.max(8, Math.round(value / max * 100)) + '%'} />`)}</div>`;
}

function CodeLines({ value, label }) {
  return html`<pre class="sand-specimen-code" aria-label=${label}>${asText(value)}</pre>`;
}

function actionSpecimen(id, props, onProp) {
  switch (id) {
    case 'button':
      return html`<${Button} variant=${props.variant} size=${props.size} icon=${props.icon || null} iconPosition=${props.iconPosition} fullWidth=${Boolean(props.fullWidth)} disabled=${Boolean(props.disabled)} loading=${Boolean(props.loading)} onClick=${() => window.showToast && window.showToast(asText(props.label) + ' pressed', 'mint')}>${asText(props.label)}</${Button}>`;
    case 'pill':
      return html`<${PillButton} active=${Boolean(props.active)} disabled=${Boolean(props.disabled)} onClick=${() => onProp('active', !props.active)}>${asText(props.label)}</${PillButton}>`;
    case 'badge':
      return html`<${StatusBadge} status=${props.status} tone=${props.tone} />`;
    case 'tooltip':
      return html`<${Tooltip} content=${asText(props.content)} label=${asText(props.content)}><${Button} size=${props.size || 'md'} variant="outline"><${Icon} name="info" class="w-3.5 h-3.5" />Info</${Button}><//>`;
    case 'toast':
      return html`<${Button} accent=${true} onClick=${() => window.showToast && window.showToast(asText(props.message), props.accent || 'mint')}><${Icon} name="bell" class="w-3.5 h-3.5" />Show ${asText(props.accent)} toast</${Button}>`;
    default:
      return null;
  }
}

function formSpecimen(id, props, onProp) {
  const disabled = Boolean(props.disabled);
  switch (id) {
    case 'input':
      return html`
        <label class="sand-field w-full max-w-sm">
          <span class="sand-field-label">${asText(props.label)}</span>
          <input class=${'sand-input' + (props.invalid ? ' is-invalid' : '')} value=${asText(props.value)} placeholder=${asText(props.placeholder)} disabled=${disabled} onInput=${event => onProp('value', event.currentTarget.value)} />
        </label>
      `;
    case 'textarea':
      return html`
        <label class="sand-field w-full max-w-sm">
          <span class="sand-field-label">${asText(props.label)}</span>
          <textarea class=${'sand-textarea' + (props.invalid ? ' is-invalid' : '')} rows=${amount(props.rows, 3, 1, 20)} disabled=${disabled} onInput=${event => onProp('value', event.currentTarget.value)}>${asText(props.value)}</textarea>
        </label>
      `;
    case 'select': {
      const options = lines(props.options);
      return html`
        <label class="sand-field w-full max-w-sm">
          <span class="sand-field-label">${asText(props.label)}</span>
          <select class="sand-select" value=${asText(props.value)} onChange=${event => onProp('value', event.currentTarget.value)}>
            ${options.map(option => html`<option key=${option} value=${option}>${option}</option>`)}
          </select>
        </label>
      `;
    }
    case 'checkbox':
      return html`<label class="sand-check-row"><input type="checkbox" checked=${Boolean(props.checked)} disabled=${disabled} onChange=${event => onProp('checked', event.currentTarget.checked)} /><span>${asText(props.label)}</span></label>`;
    case 'radio': {
      const options = lines(props.options);
      return html`
        <fieldset class="sand-specimen-fieldset" disabled=${disabled}>
          <legend class="text-[13px] text-sand-muted">${asText(props.label)}</legend>
          ${options.map((option, index) => html`<label key=${option + index} class="sand-check-row"><input type="radio" name="studio-radio" value=${option} checked=${asText(props.value) === option} onChange=${() => onProp('value', option)} /><span>${option}</span></label>`)}
        </fieldset>
      `;
    }
    case 'switch':
      return html`<${Switch} checked=${Boolean(props.checked)} label=${asText(props.label)} showLabel=${Boolean(props.showLabel)} disabled=${disabled} onChange=${value => onProp('checked', value)} />`;
    case 'combobox': {
      const options = lines(props.options).map(value => ({ value, label: value }));
      return html`<div class="w-full max-w-sm"><${Combobox} label=${asText(props.label)} placeholder=${asText(props.placeholder)} options=${options} value=${asText(props.value)} onChange=${value => onProp('value', value)} /></div>`;
    }
    default:
      return null;
  }
}

function feedbackSpecimen(id, props) {
  switch (id) {
    case 'progress':
      return html`<div class="w-full max-w-md"><${Progress} value=${amount(props.value, 0, 0, 100)} label=${asText(props.label)} variant=${props.variant} size=${props.size} showValue=${Boolean(props.showValue)} /></div>`;
    case 'spinner':
      return html`<div class="sand-specimen-column"><${Spinner} pattern=${props.pattern} size=${props.size} speed=${Number(props.speed) || 1} reverse=${Boolean(props.reverse)} color=${props.color} label=${asText(props.label)} /><span class="text-[13px] font-mono text-sand-muted">${props.pattern} / ${props.size}</span></div>`;
    case 'alert':
      return html`
        <div class=${'sand-card sand-specimen-alert sand-alert-' + tone(props.tone, 'info')}>
          <${Icon} name="info" class="w-4 h-4" />
          <div class="space-y-1"><strong class="block text-sm text-white">${asText(props.title)}</strong><p class="text-[13px] text-sand-secondary">${asText(props.body)}</p></div>
        </div>
      `;
    default:
      return null;
  }
}

function dataSpecimen(id, props, onProp) {
  switch (id) {
    case 'stat-tile':
      return html`<${StatTile} label=${asText(props.label)} value=${asText(props.value)} icon=${props.icon} accent=${props.accent} hint=${asText(props.trend)} />`;
    case 'progress-bar':
      return html`<div class="w-full max-w-md space-y-2"><${Meter} value=${props.value} label=${asText(props.label)} />${props.showValue ? html`<span class="text-[13px] font-mono text-sand-muted">${amount(props.value, 0, 0, 100)}%</span>` : null}</div>`;
    case 'empty-state':
      return html`<${EmptyState} title=${asText(props.title)} description=${asText(props.description)} action=${props.action ? html`<${Button} size="sm">${asText(props.action)}</${Button}>` : null} />`;
    case 'avatar':
      return html`<span class="sand-avatar sand-avatar-md sand-specimen-avatar" style=${'background:' + (props.color || '#be97c6')}>${asText(props.initials)}</span>`;
    case 'chip':
      return html`<button type="button" aria-pressed=${Boolean(props.selected) ? 'true' : 'false'} class=${'sand-chip' + (props.selected ? ' sand-chip--active theme-chip' : '')} onClick=${() => onProp('selected', !props.selected)}>${asText(props.label)}</button>`;
    case 'avatar-group':
    case 'avatar-stack':
      return html`<div class="sand-specimen-avatars">${lines(props.avatars).slice(0, 6).map((item, index) => html`<${Avatar} key=${index} initials=${item.slice(0, 2).toUpperCase()} presence=${/online|away/.test(item) ? (item.includes('away') ? 'away' : 'online') : 'offline'} size="md" />`)}</div>`;
    default:
      return null;
  }
}

function layoutSpecimen(id, props) {
  if (id === 'card') {
    return html`
      <${Card} variant=${props.variant === 'default' ? 'default' : props.variant} interactive=${Boolean(props.interactive)} class="sand-specimen-card">
        <h3 class="text-sm font-bold text-white">${asText(props.title)}</h3>
        <p class="text-[13px] leading-relaxed text-sand-secondary">${asText(props.body)}</p>
      <//>
    `;
  }
  if (id === 'divider') {
    return props.orientation === 'vertical'
      ? html`<div class="sand-divider sand-divider--vertical h-24" role="separator" aria-orientation="vertical"></div>`
      : html`<div class="w-full max-w-md"><${Divider} /></div>`;
  }
  return null;
}

function Divider() {
  return html`<hr class="sand-divider" />`;
}

function mediaSpecimen(id, props) {
  switch (id) {
    case 'video-player':
      return html`<div class="w-full max-w-lg"><${MediaThumb} icon="video" label=${asText(props.src) || 'Video preview'} />${props.controls ? html`<div class="sand-specimen-controls"><${Icon} name="play" class="w-3.5 h-3.5" /><span>Playback controls</span></div>` : null}</div>`;
    case 'audio-player':
      return html`<div class="w-full max-w-md space-y-3"><div class="flex items-center gap-3"><span class="sand-icon-box petal"><${Icon} name="music" class="w-4 h-4" /></span><span class="text-[13px] text-sand-secondary">${asText(props.src) || 'Audio track'}</span></div><${Meter} value=${42} label="Playback position" /></div>`;
    case 'video-thumbnail':
      return html`<${MediaThumb} icon="play" label=${asText(props.alt) || 'Video preview'} />`;
    case 'video-card':
    case 'audio-card':
      return html`
        <${Card} class="sand-specimen-card space-y-3">
          <${MediaThumb} icon=${id === 'video-card' ? 'video' : 'music'} label=${asText(props.title)} />
          <div><h3 class="text-sm font-bold text-white">${asText(props.title)}</h3><p class="text-[13px] text-sand-muted">${id === 'video-card' ? asText(props.views) + ' views' : asText(props.duration)}</p></div>
        <//>
      `;
    case 'media-grid': {
      const count = amount(props.items, 6, 1, 12);
      return html`<div class="sand-specimen-grid">${Array.from({ length: count }, (_, index) => html`<${MediaThumb} key=${index} icon="image" label=${'Item ' + (index + 1)} />`)}</div>`;
    }
    default:
      return null;
  }
}

function socialSpecimen(id, props, onProp) {
  switch (id) {
    case 'social-feed': {
      const count = amount(props.posts, 3, 1, 4);
      return html`<div class="sand-specimen-stack">${Array.from({ length: count }, (_, index) => html`<${PostCard} key=${index} author=${'Member ' + (index + 1)} time=${(index + 1) + 'h'} likes=${12 + index * 3} replies=${2 + index} showActions=${Boolean(props.showActions)} />`)}</div>`;
    }
    case 'post-card':
      return html`<${PostCard} author=${asText(props.author)} time=${asText(props.time)} likes=${amount(props.likes, 0, 0, 999)} replies=${amount(props.replies, 0, 0, 999)} showActions=${true} />`;
    case 'post-composer':
      return html`<div class="w-full max-w-md"><textarea class="sand-textarea" rows="3" placeholder=${asText(props.text)} onInput=${event => onProp('text', event.currentTarget.value)}>${asText(props.text)}</textarea></div>`;
    case 'like-button':
      return html`<${LikeButton} liked=${Boolean(props.liked)} count=${amount(props.count, 0, 0, 999)} />`;
    case 'reaction-bar':
    case 'reaction-picker': {
      const reactions = (Array.isArray(props.reactions) ? props.reactions : ['like', 'heart']).slice(0, 6);
      return html`<${ReactionPicker} reactions=${reactions.length ? reactions : ['like', 'heart']} />`;
    }
    case 'follow-button':
      return html`<${FollowButton} following=${Boolean(props.following)} />`;
    case 'mention':
      return html`<a class="sand-mention" href="#mention">${asText(props.text)}</a>`;
    default:
      return null;
  }
}

function PostCard({ author, time, likes, replies, showActions }) {
  return html`
    <${Card} class="sand-specimen-post space-y-2">
      <div class="flex items-center gap-3"><${Avatar} initials=${asText(author).slice(0, 2).toUpperCase()} size="sm" /><div><div class="text-[13px] font-bold text-white">${author}</div><div class="text-[13px] text-sand-muted">${time}</div></div></div>
      <p class="text-[13px] leading-relaxed text-sand-secondary">Sharing a small update with the sandUI community.</p>
      ${showActions ? html`<div class="flex items-center gap-2"><${LikeButton} liked=${false} count=${likes} /><span class="text-[13px] text-sand-muted">${replies} replies</span></div>` : null}
    <//>
  `;
}

function chatSpecimen(id, props) {
  switch (id) {
    case 'chat-layout':
      return html`
        <div class="sand-specimen-chat">
          <div class="sand-specimen-chat-side"><${Icon} name="message-square" class="w-4 h-4 theme-text-primary" /><span>Rooms</span></div>
          <div class="sand-specimen-chat-main"><div class="text-[13px] font-bold text-white">General</div><p class="text-[13px] text-sand-secondary">Messages appear here.</p><${MessageComposer} placeholder="Write a message" /></div>
        </div>
      `;
    case 'message-list': {
      const count = amount(props.messages, 3, 1, 5);
      return html`<div class="sand-specimen-stack">${Array.from({ length: count }, (_, index) => html`<${MessageItem} key=${index} author=${'Member ' + (index + 1)} time=${(index + 1) + 'm'} content=${'Message ' + (index + 1)} />`)}</div>`;
    }
    case 'message-item':
      return html`<${MessageItem} author=${asText(props.author)} time=${asText(props.time)} content=${asText(props.content)} />`;
    case 'message-composer':
      return html`<div class="w-full max-w-md"><${MessageComposer} placeholder=${asText(props.placeholder)} /></div>`;
    case 'typing-indicator':
      return html`<${TypingIndicator} active=${Boolean(props.active)} />`;
    default:
      return null;
  }
}

function editorSpecimen(id, props) {
  if (id === 'todo-list') {
    const items = lines(props.items);
    return html`<div class="w-full max-w-sm space-y-2">${(items.length ? items : ['Buy milk', 'Walk dog']).map((item, index) => html`<label key=${index} class="sand-check-row"><input type="checkbox" defaultChecked=${index === 0} /><span>${item}</span></label>`)}</div>`;
  }
  return html`<div class="w-full max-w-lg"><label class="sand-field"><span class="sand-field-label">${id === 'code-editor' ? 'Code' : id === 'rich-text-editor' ? 'Rich text' : 'Markdown'}</span><textarea class="sand-textarea" rows="6" spellcheck="false">${asText(props.value)}</textarea></label></div>`;
}

function developerSpecimen(id, props) {
  switch (id) {
    case 'code-diff':
      return html`<div class="sand-specimen-diff"><${CodeLines} value=${props.left} label="Before" /><${CodeLines} value=${props.right} label="After" /></div>`;
    case 'commit-graph': {
      const count = amount(props.commits, 4, 1, 6);
      return html`<div class="sand-specimen-stack">${Array.from({ length: count }, (_, index) => html`<div key=${index} class="sand-specimen-commit"><span class="theme-text-primary font-mono">${'7f3a' + index}0c</span><span>${'Update component ' + (index + 1)}</span></div>`)}</div>`;
    }
    case 'terminal': {
      const count = amount(props.commands, 3, 1, 6);
      return html`<div class="sand-specimen-terminal">${Array.from({ length: count }, (_, index) => html`<div key=${index}><span class="theme-text-primary">$</span> ${['node --version', 'npm test', 'git status', 'sandui doctor', 'ls assets', 'echo done'][index % 6]}</div>`)}</div>`;
    }
    case 'pull-request':
      return html`
        <${Card} class="sand-specimen-card space-y-2">
          <div class="flex items-center gap-2"><${StatusBadge} status="demo" /><span class="text-[13px] font-bold text-white">${asText(props.title)}</span></div>
          <p class="text-[13px] text-sand-secondary">Opened by ${asText(props.author)} with ${amount(props.reviews, 0, 0, 99)} reviews.</p>
        <//>
      `;
    default:
      return null;
  }
}

function infraSpecimen(id, props) {
  switch (id) {
    case 'dashboard': {
      const count = amount(props.widgets, 4, 1, 4);
      return html`<div class="sand-specimen-grid">${Array.from({ length: count }, (_, index) => html`<${StatTile} key=${index} label=${'Metric ' + (index + 1)} value=${String(100 + index * 24)} icon="chart-no-axes-column-increasing" accent=${['petal', 'mint', 'sky', 'butter'][index % 4]} />`)}</div>`;
    }
    case 'chart-line':
      return html`<div class="sand-specimen-chart" role="img" aria-label="Line chart specimen">${[38, 52, 44, 68, 60, 84, 74].map((height, index) => html`<span key=${index} style=${'height:' + height + '%'}></span>`)}</div>`;
    case 'gauge': {
      const value = amount(props.value, 0, amount(props.min, 0, 0, 50), amount(props.max, 100, 50, 200));
      return html`<div class="sand-specimen-gauge" role="meter" aria-valuenow=${value} aria-valuemin=${props.min} aria-valuemax=${props.max} style=${'--gauge:' + value + '%'}><span>${value}%</span></div>`;
    }
    case 'alert-list': {
      const count = amount(props.alerts, 3, 1, 5);
      return html`<div class="sand-specimen-stack">${Array.from({ length: count }, (_, index) => html`<div key=${index} class="sand-specimen-alert sand-alert-info"><${Icon} name="info" class="w-3.5 h-3.5" /><span class="text-[13px] text-sand-secondary">Event ${index + 1} needs review.</span></div>`)}</div>`;
    }
    default:
      return null;
  }
}

function monitoringSpecimen(id, props) {
  if (id === 'metric-card') {
    return html`
      <${Card} class="sand-specimen-card space-y-3">
        <div class="text-[13px] text-sand-muted">${asText(props.label)}</div>
        <div class="text-2xl font-bold font-mono text-white">${asText(props.value)}</div>
        <${Spark} values=${props.sparkline} />
      <//>
    `;
  }
  const count = amount(props.lines, 6, 1, 10);
  return html`<div class="sand-specimen-terminal">${Array.from({ length: count }, (_, index) => html`<div key=${index}><span class="text-sand-muted">${String(index + 1).padStart(2, '0')}</span> service ${index % 2 ? 'sync' : 'api'} ${index % 3 ? 'ok' : 'retry'}</div>`)}</div>`;
}

function emailSpecimen(id, props) {
  if (id === 'mail-composer') {
    return html`
      <div class="w-full max-w-md space-y-3">
        <label class="sand-field"><span class="sand-field-label">To</span><input class="sand-input" value=${asText(props.to)} placeholder="recipient@example.com" /></label>
        <label class="sand-field"><span class="sand-field-label">Subject</span><input class="sand-input" value=${asText(props.subject)} placeholder="Subject" /></label>
        <label class="sand-field"><span class="sand-field-label">Body</span><textarea class="sand-textarea" rows="4">${asText(props.body)}</textarea></label>
      </div>
    `;
  }
  return html`
    <${Card} class="sand-specimen-card space-y-2">
      <div class="flex items-center gap-2"><${Icon} name="folder" class="w-4 h-4 theme-text-primary" /><strong class="text-sm text-white">${asText(props.folder)}</strong></div>
      <p class="text-[13px] text-sand-secondary">${amount(props.count, 0, 0, 9999)} messages</p>
    <//>
  `;
}

function searchSpecimen(id, props) {
  return html`
    <div class="w-full max-w-md space-y-3">
      <label class="sand-search-field"><${Icon} name="search" class="w-4 h-4 text-sand-muted" /><input class="sand-input" type="search" placeholder=${asText(props.placeholder)} aria-label=${asText(props.placeholder)} /></label>
      <p class="text-[13px] text-sand-muted">${amount(props.results, 0, 0, 999)} results</p>
    </div>
  `;
}

function fileSpecimen(id, props) {
  if (id === 'file-uploader') {
    return html`<div class="w-full max-w-md"><${FileUploader} multiple=${true} accept=${lines(props.accepted).join(',')} label=${'Drop files here or click to browse'} onFiles=${() => { }} /></div>`;
  }
  const count = amount(props.items, 4, 1, 8);
  return html`<div class="sand-specimen-grid">${Array.from({ length: count }, (_, index) => html`<div key=${index} class="sand-specimen-file"><${Icon} name="file" class="w-4 h-4 theme-text-primary" /><span>file-${index + 1}.txt</span></div>`)}</div>`;
}

function patternSpecimen(id, props) {
  if (id === 'responsive-grid') {
    const count = amount(props.columns, 6, 2, 12);
    return html`<div class="sand-specimen-grid">${Array.from({ length: Math.min(count, 12) }, (_, index) => html`<div key=${index} class="sand-specimen-cell">${index + 1}</div>`)}</div>`;
  }
  return html`
    <div class="w-full max-w-lg">
      <${SplitPanels} direction=${props.direction === 'vertical' ? 'vertical' : 'horizontal'} initial=${amount(props.size, 50, 20, 80)} height={200} start=${html`<div class="sand-specimen-cell">Start</div>`} end=${html`<div class="sand-specimen-cell">End</div>`} />
    </div>
  `;
}

export function StudioSpecimen({ entry, props, onProp }) {
  const id = entry.id;
  let content = null;
  if (entry.custom) {
    const safe = sanitizeMarkup(resolveMarkup(entry.markup, props));
    content = html`<div class="sand-studio-custom" dangerouslySetInnerHTML=${{ __html: safe }}></div>`;
  } else if (['button', 'pill', 'badge', 'tooltip', 'toast'].includes(id)) content = actionSpecimen(id, props, onProp);
  else if (['input', 'textarea', 'select', 'checkbox', 'radio', 'switch', 'combobox'].includes(id)) content = formSpecimen(id, props, onProp);
  else if (['progress', 'spinner', 'alert'].includes(id)) content = feedbackSpecimen(id, props);
  else if (['stat-tile', 'progress-bar', 'empty-state', 'avatar', 'chip', 'avatar-group', 'avatar-stack'].includes(id)) content = dataSpecimen(id, props, onProp);
  else if (['card', 'divider'].includes(id)) content = layoutSpecimen(id, props);
  else if (['video-player', 'audio-player', 'video-thumbnail', 'video-card', 'audio-card', 'media-grid'].includes(id)) content = mediaSpecimen(id, props);
  else if (['social-feed', 'post-card', 'post-composer', 'like-button', 'reaction-bar', 'follow-button', 'mention', 'reaction-picker'].includes(id)) content = socialSpecimen(id, props, onProp);
  else if (['chat-layout', 'message-list', 'message-item', 'message-composer', 'typing-indicator'].includes(id)) content = chatSpecimen(id, props);
  else if (['markdown-editor', 'code-editor', 'rich-text-editor', 'todo-list'].includes(id)) content = editorSpecimen(id, props);
  else if (['code-diff', 'commit-graph', 'terminal', 'pull-request'].includes(id)) content = developerSpecimen(id, props);
  else if (['dashboard', 'chart-line', 'gauge', 'alert-list'].includes(id)) content = infraSpecimen(id, props);
  else if (['metric-card', 'log-viewer'].includes(id)) content = monitoringSpecimen(id, props);
  else if (['mail-composer', 'email-folder'].includes(id)) content = emailSpecimen(id, props);
  else if (['search-bar', 'autocomplete'].includes(id)) content = searchSpecimen(id, props);
  else if (['file-uploader', 'file-grid'].includes(id)) content = fileSpecimen(id, props);
  else if (['responsive-grid', 'split-view'].includes(id)) content = patternSpecimen(id, props);
  else content = html`<${EmptyState} title="Preview unavailable" description="Choose another component in the catalog." />`;

  return html`<${Frame} wide=${['dashboard', 'social-feed', 'chat-layout', 'media-grid', 'message-list'].includes(id)}>${content}<//>`;
}
