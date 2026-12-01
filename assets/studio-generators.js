/* Pure, dependency-free generators used by Component Studio.
   Kept separate from the Preact page so every generated snippet can be parsed
   by Node in tests without importing browser modules. */

export const CATEGORIES = [
  'All', 'Actions', 'Forms', 'Feedback', 'Data', 'Layout', 'Media',
  'Social', 'Chat', 'Editor', 'Developer', 'Infra', 'Monitoring',
  'Email', 'Search', 'File', 'Pattern'
];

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
  /* ==== Actions ==== */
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
    id: 'pill', label: 'Pill button', category: 'Actions', icon: 'circle-dot',
    defaults: { label: 'Selected view', active: true, disabled: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'active', label: 'Active', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' }
    ]
  },
  {
    id: 'badge', label: 'Status badge', category: 'Actions', icon: 'badge-check',
    defaults: { status: 'implemented', tone: 'primary' },
    fields: [
      { key: 'status', label: 'Status', type: 'select', options: ['submitted', 'demo', 'implemented', 'draft'] },
      { key: 'tone', label: 'Tone', type: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error', 'info'] }
    ]
  },
  {
    id: 'tooltip', label: 'Tooltip', category: 'Actions', icon: 'help-circle',
    defaults: { content: 'More information', position: 'top' },
    fields: [
      { key: 'content', label: 'Content', type: 'text' },
      { key: 'position', label: 'Position', type: 'select', options: ['top', 'bottom', 'left', 'right'] }
    ]
  },

  /* ==== Forms ==== */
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
    id: 'textarea', label: 'Text area', category: 'Forms', icon: 'text-cursor-input',
    defaults: { label: 'Notes', value: '', rows: 3, invalid: false, disabled: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial value', type: 'textarea' },
      { key: 'rows', label: 'Rows', type: 'number', min: 1, max: 20 },
      { key: 'invalid', label: 'Invalid', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' }
    ]
  },
  {
    id: 'select', label: 'Select', category: 'Forms', icon: 'layout-grid',
    defaults: { label: 'Choose', value: 'option-1', options: ['option-1', 'option-2', 'option-3'] },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial value', type: 'select', options: ['option-1', 'option-2', 'option-3'] },
      { key: 'options', label: 'Options', type: 'multitext', options: ['option-1', 'option-2', 'option-3', 'option-4', 'option-5'] }
    ]
  },
  {
    id: 'checkbox', label: 'Checkbox', category: 'Forms', icon: 'check',
    defaults: { label: 'Option', checked: false, disabled: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'checked', label: 'Checked', type: 'boolean' },
      { key: 'disabled', label: 'Disabled', type: 'boolean' }
    ]
  },
  {
    id: 'radio', label: 'Radio group', category: 'Forms', icon: 'ellipsis',
    defaults: { label: 'Choice', value: 'option-1', options: ['option-1', 'option-2', 'option-3'] },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Initial value', type: 'select', options: ['option-1', 'option-2', 'option-3'] },
      { key: 'options', label: 'Options', type: 'multitext', options: ['option-1', 'option-2', 'option-3', 'option-4', 'option-5'] }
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

  /* ==== Feedback ==== */
  {
    id: 'progress', label: 'Progress bar', category: 'Feedback', icon: 'chart-no-axes-column-increasing',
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
      { key: 'pattern', label: 'Pattern', type: 'select', options: ['ring', 'orbit', 'comet', 'dots', 'bars', 'wave', 'grid', 'pulse', 'spiral', 'flip'] },
      { key: 'size', label: 'Size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
      { key: 'speed', label: 'Speed', type: 'select', options: [0.55, 1, 1.8] },
      { key: 'reverse', label: 'Reverse', type: 'boolean' },
      { key: 'color', label: 'Accent', type: 'color' }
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
    id: 'toast', label: 'Toast', category: 'Feedback', icon: 'alert-circle',
    defaults: { message: 'Action completed', accent: 'mint' },
    fields: [
      { key: 'message', label: 'Message', type: 'text' },
      { key: 'accent', label: 'Accent', type: 'select', options: ['mint', 'butter', 'lavender', 'sky'] }
    ]
  },

  /* ==== Data ==== */
  {
    id: 'stat-tile', label: 'Stat tile', category: 'Data', icon: 'grid-3x3',
    defaults: { label: 'Visitors', value: '1,234', icon: 'users', accent: 'petal', trend: '+12%' },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
      { key: 'icon', label: 'Icon', type: 'text' },
      { key: 'accent', label: 'Accent', type: 'select', options: ['petal', 'mint', 'sky', 'butter'] },
      { key: 'trend', label: 'Trend', type: 'text' }
    ]
  },
  {
    id: 'progress-bar', label: 'Inline progress', category: 'Data', icon: 'minimize-2',
    defaults: { value: 75, showValue: true },
    fields: [
      { key: 'value', label: 'Progress', type: 'number', min: 0, max: 100 },
      { key: 'showValue', label: 'Show value', type: 'boolean' }
    ]
  },
  {
    id: 'empty-state', label: 'Empty state', category: 'Data', icon: 'inbox',
    defaults: { title: 'No items', description: 'Nothing to show yet', action: null },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'action', label: 'Action', type: 'text' }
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
    id: 'chip', label: 'Chip', category: 'Data', icon: 'dot',
    defaults: { label: 'Petal', selected: false },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'selected', label: 'Selected', type: 'boolean' }
    ]
  },
  {
    id: 'avatar-group', label: 'Avatar group', category: 'Data', icon: 'users',
    defaults: { avatars: [{ initials: 'SU', presence: 'online' }] },
    fields: [
      { key: 'avatars', label: 'Avatars', type: 'textarea', rows: 3 }
    ]
  },

  /* ==== Layout ==== */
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
    id: 'divider', label: 'Divider', category: 'Layout', icon: 'split',
    defaults: { orientation: 'horizontal' },
    fields: [
      { key: 'orientation', label: 'Orientation', type: 'select', options: ['horizontal', 'vertical'] }
    ]
  },
  {
    id: 'avatar-stack', label: 'Avatar stack', category: 'Layout', icon: 'users',
    defaults: { avatars: [{ initials: 'SU', presence: 'online' }] },
    fields: [
      { key: 'avatars', label: 'Avatars', type: 'textarea', rows: 3 }
    ]
  },

  /* ==== Media ==== */
  {
    id: 'video-player', label: 'Video player', category: 'Media', icon: 'video',
    defaults: { src: '', autoplay: false, muted: false, controls: true, poster: '' },
    fields: [
      { key: 'src', label: 'Source', type: 'url' },
      { key: 'autoplay', label: 'Autoplay', type: 'boolean' },
      { key: 'muted', label: 'Muted', type: 'boolean' },
      { key: 'controls', label: 'Controls', type: 'boolean' },
      { key: 'poster', label: 'Poster', type: 'url' }
    ]
  },
  {
    id: 'audio-player', label: 'Audio player', category: 'Media', icon: 'music',
    defaults: { src: '', autoplay: false, controls: true },
    fields: [
      { key: 'src', label: 'Source', type: 'url' },
      { key: 'autoplay', label: 'Autoplay', type: 'boolean' },
      { key: 'controls', label: 'Controls', type: 'boolean' }
    ]
  },
  {
    id: 'video-thumbnail', label: 'Video thumbnail', category: 'Media', icon: 'image',
    defaults: { src: '', alt: 'Video preview' },
    fields: [
      { key: 'src', label: 'Source', type: 'url' },
      { key: 'alt', label: 'Alt text', type: 'text' }
    ]
  },
  {
    id: 'video-card', label: 'Video card', category: 'Media', icon: 'square',
    defaults: { title: 'Video title', src: '', views: '1,234' },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'src', label: 'Source', type: 'url' },
      { key: 'views', label: 'Views', type: 'text' }
    ]
  },
  {
    id: 'audio-card', label: 'Audio card', category: 'Media', icon: 'audio-waveform',
    defaults: { title: 'Audio title', src: '', duration: '3:45' },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'src', label: 'Source', type: 'url' },
      { key: 'duration', label: 'Duration', type: 'text' }
    ]
  },
  {
    id: 'media-grid', label: 'Media grid', category: 'Media', icon: 'layout-grid',
    defaults: { items: 6 },
    fields: [
      { key: 'items', label: 'Item count', type: 'number', min: 1, max: 20 }
    ]
  },

  /* ==== Social ==== */
  {
    id: 'social-feed', label: 'Social feed', category: 'Social', icon: 'message-circle',
    defaults: { posts: 10, showActions: true },
    fields: [
      { key: 'posts', label: 'Post count', type: 'number', min: 1, max: 50 },
      { key: 'showActions', label: 'Show actions', type: 'boolean' }
    ]
  },
  {
    id: 'post-card', label: 'Post card', category: 'Social', icon: 'square',
    defaults: { author: 'User', time: '2h', likes: 15, replies: 3 },
    fields: [
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'time', label: 'Time', type: 'text' },
      { key: 'likes', label: 'Likes', type: 'number' },
      { key: 'replies', label: 'Replies', type: 'number' }
    ]
  },
  {
    id: 'post-composer', label: 'Post composer', category: 'Social', icon: 'plus',
    defaults: { text: 'What do you think?' },
    fields: [
      { key: 'text', label: 'Text', type: 'textarea', rows: 3 }
    ]
  },
  {
    id: 'like-button', label: 'Like button', category: 'Social', icon: 'heart',
    defaults: { liked: true, count: 15 },
    fields: [
      { key: 'liked', label: 'Liked', type: 'boolean' },
      { key: 'count', label: 'Count', type: 'number' }
    ]
  },
  {
    id: 'reaction-bar', label: 'Reaction bar', category: 'Social', icon: 'smile',
    defaults: { reactions: 8 },
    fields: [
      { key: 'reactions', label: 'Reaction count', type: 'number' }
    ]
  },
  {
    id: 'follow-button', label: 'Follow button', category: 'Social', icon: 'user-plus',
    defaults: { following: true },
    fields: [
      { key: 'following', label: 'Following', type: 'boolean' }
    ]
  },
  {
    id: 'mention', label: 'Mention', category: 'Social', icon: 'at-sign',
    defaults: { text: '@username' },
    fields: [
      { key: 'text', label: 'Mention', type: 'text' }
    ]
  },

  /* ==== Chat ==== */
  {
    id: 'chat-layout', label: 'Chat layout', category: 'Chat', icon: 'message-square',
    defaults: { sidebar: true },
    fields: [
      { key: 'sidebar', label: 'Show sidebar', type: 'boolean' }
    ]
  },
  {
    id: 'message-list', label: 'Message list', category: 'Chat', icon: 'message-square',
    defaults: { messages: 5 },
    fields: [
      { key: 'messages', label: 'Message count', type: 'number' }
    ]
  },
  {
    id: 'message-item', label: 'Message item', category: 'Chat', icon: 'message-square',
    defaults: { author: 'User', time: '2m', content: 'Hello' },
    fields: [
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'time', label: 'Time', type: 'text' },
      { key: 'content', label: 'Content', type: 'textarea', rows: 1 }
    ]
  },
  {
    id: 'message-composer', label: 'Message composer', category: 'Chat', icon: 'plus',
    defaults: { placeholder: 'Type a message...' },
    fields: [
      { key: 'placeholder', label: 'Placeholder', type: 'text' }
    ]
  },
  {
    id: 'typing-indicator', label: 'Typing indicator', category: 'Chat', icon: 'loader-circle',
    defaults: { active: false },
    fields: [
      { key: 'active', label: 'Active', type: 'boolean' }
    ]
  },
  {
    id: 'reaction-picker', label: 'Reaction picker', category: 'Chat', icon: 'smile',
    defaults: { reactions: ['like', 'heart'] },
    fields: [
      { key: 'reactions', label: 'Reactions', type: 'multitext', options: ['like', 'heart', 'laugh', 'wow', 'sad', 'angry'] }
    ]
  },

  /* ==== Editor ==== */
  {
    id: 'markdown-editor', label: 'Markdown editor', category: 'Editor', icon: 'pilcrow',
    defaults: { value: '# Hello\n\nThis is markdown', language: 'markdown' },
    fields: [
      { key: 'value', label: 'Value', type: 'textarea', rows: 10 }
    ]
  },
  {
    id: 'code-editor', label: 'Code editor', category: 'Editor', icon: 'code',
    defaults: { value: 'const x = 1;', language: 'javascript' },
    fields: [
      { key: 'value', label: 'Value', type: 'textarea', rows: 10 }
    ]
  },
  {
    id: 'rich-text-editor', label: 'Rich text editor', category: 'Editor', icon: 'text-cursor-input',
    defaults: { value: 'Bold text here', language: 'html' },
    fields: [
      { key: 'value', label: 'Value', type: 'textarea', rows: 10 }
    ]
  },
  {
    id: 'todo-list', label: 'Todo list', category: 'Editor', icon: 'square-check',
    defaults: { items: ['Buy milk', 'Walk dog'] },
    fields: [
      { key: 'items', label: 'Items', type: 'textarea', rows: 5 }
    ]
  },

  /* ==== Developer ==== */
  {
    id: 'code-diff', label: 'Code diff', category: 'Developer', icon: 'diff',
    defaults: { left: 'function a() { return 1; }', right: 'function a() { return 2; }' },
    fields: [
      { key: 'left', label: 'Left side', type: 'textarea', rows: 10 },
      { key: 'right', label: 'Right side', type: 'textarea', rows: 10 }
    ]
  },
  {
    id: 'commit-graph', label: 'Commit graph', category: 'Developer', icon: 'git-branch',
    defaults: { commits: 12 },
    fields: [
      { key: 'commits', label: 'Commit count', type: 'number', min: 1, max: 100 }
    ]
  },
  {
    id: 'terminal', label: 'Terminal', category: 'Developer', icon: 'terminal',
    defaults: { commands: 3 },
    fields: [
      { key: 'commands', label: 'Command count', type: 'number', min: 1, max: 50 }
    ]
  },
  {
    id: 'pull-request', label: 'Pull request', category: 'Developer', icon: 'git-pull-request',
    defaults: { title: 'Fix bug', author: 'User', reviews: 2 },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'reviews', label: 'Reviews', type: 'number' }
    ]
  },

  /* ==== Infra ==== */
  {
    id: 'dashboard', label: 'Dashboard', category: 'Infra', icon: 'layout-dashboard',
    defaults: { widgets: 4 },
    fields: [
      { key: 'widgets', label: 'Widget count', type: 'number', min: 1, max: 12 }
    ]
  },
  {
    id: 'chart-line', label: 'Line chart', category: 'Infra', icon: 'chart-line',
    defaults: { series: 1, data: [1, 2, 3, 4, 5] },
    fields: [
      { key: 'series', label: 'Series count', type: 'number', min: 1, max: 5 },
      { key: 'data', label: 'Data points', type: 'textarea', rows: 3 }
    ]
  },
  {
    id: 'gauge', label: 'Gauge', category: 'Infra', icon: 'radar',
    defaults: { value: 68, min: 0, max: 100 },
    fields: [
      { key: 'value', label: 'Value', type: 'number', min: 0, max: 100 },
      { key: 'min', label: 'Minimum', type: 'number', min: 0, max: 50 },
      { key: 'max', label: 'Maximum', type: 'number', min: 50, max: 200 }
    ]
  },
  {
    id: 'alert-list', label: 'Alert list', category: 'Infra', icon: 'alert-circle',
    defaults: { alerts: 3 },
    fields: [
      { key: 'alerts', label: 'Alert count', type: 'number', min: 1, max: 50 }
    ]
  },

  /* ==== Monitoring ==== */
  {
    id: 'metric-card', label: 'Metric card', category: 'Monitoring', icon: 'trending-up',
    defaults: { label: 'Responses', value: '1,234', sparkline: [12, 15, 18, 22, 19] },
    fields: [
      { key: 'label', label: 'Label', type: 'text' },
      { key: 'value', label: 'Value', type: 'text' },
      { key: 'sparkline', label: 'Sparkline', type: 'textarea', rows: 3 }
    ]
  },
  {
    id: 'log-viewer', label: 'Log viewer', category: 'Monitoring', icon: 'terminal',
    defaults: { lines: 20 },
    fields: [
      { key: 'lines', label: 'Lines', type: 'number', min: 1, max: 100 }
    ]
  },

  /* ==== Email ==== */
  {
    id: 'mail-composer', label: 'Mail composer', category: 'Email', icon: 'mail',
    defaults: { to: '', subject: '', body: '' },
    fields: [
      { key: 'to', label: 'To', type: 'text' },
      { key: 'subject', label: 'Subject', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea', rows: 5 }
    ]
  },
  {
    id: 'email-folder', label: 'Email folder', category: 'Email', icon: 'folder',
    defaults: { folder: 'inbox', count: 42 },
    fields: [
      { key: 'folder', label: 'Folder', type: 'select', options: ['inbox', 'sent', 'draft', 'archive', 'trash'] },
      { key: 'count', label: 'Message count', type: 'number' }
    ]
  },

  /* ==== Search ==== */
  {
    id: 'search-bar', label: 'Search bar', category: 'Search', icon: 'search',
    defaults: { placeholder: 'Search...', results: 0 },
    fields: [
      { key: 'placeholder', label: 'Placeholder', type: 'text' },
      { key: 'results', label: 'Result count', type: 'number' }
    ]
  },
  {
    id: 'autocomplete', label: 'Autocomplete', category: 'Search', icon: 'text-cursor',
    defaults: { items: ['option-1', 'option-2'] },
    fields: [
      { key: 'items', label: 'Suggestions', type: 'textarea', rows: 5 }
    ]
  },

  /* ==== File ==== */
  {
    id: 'file-uploader', label: 'File uploader', category: 'File', icon: 'upload',
    defaults: { maxSize: 10, accepted: ['image/*'] },
    fields: [
      { key: 'maxSize', label: 'Max size (MB)', type: 'number', min: 1, max: 100 },
      { key: 'accepted', label: 'Accepted types', type: 'textarea', rows: 3 }
    ]
  },
  {
    id: 'file-grid', label: 'File grid', category: 'File', icon: 'layout-grid',
    defaults: { items: 8 },
    fields: [
      { key: 'items', label: 'Item count', type: 'number', min: 1, max: 50 }
    ]
  },

  /* ==== Pattern ==== */
  {
    id: 'responsive-grid', label: 'Responsive grid', category: 'Pattern', icon: 'grid-3x3',
    defaults: { columns: 12 },
    fields: [
      { key: 'columns', label: 'Column count', type: 'number', min: 2, max: 24 }
    ]
  },
  {
    id: 'split-view', label: 'Split view', category: 'Pattern', icon: 'split',
    defaults: { direction: 'horizontal', size: 50 },
    fields: [
      { key: 'direction', label: 'Direction', type: 'select', options: ['horizontal', 'vertical'] },
      { key: 'size', label: 'Split size', type: 'number', min: 0, max: 100 }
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
  const valueText = String(value == null ? '' : value).trim();
  if (/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(valueText)) return valueText.toLowerCase();
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(valueText)) return valueText.toLowerCase();
  return fallback;
};

const text = value => String(value == null ? '' : value);
const cap = value => text(value).charAt(0).toUpperCase() + text(value).slice(1);
const token = (value, allowed, fallback) => allowed.indexOf(value) >= 0 ? value : fallback;
const count = (value, fallback, max) => Math.round(num(value, fallback, 1, max));
const percent = (value, fallback) => Math.round(num(value, fallback, 0, 100));
const unique = values => Array.from(new Set(values));
const SPACING_SCALE = [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96];
const scalePx = value => SPACING_SCALE.reduce((best, item) =>
  Math.abs(item - value) < Math.abs(best - value) ? item : best, SPACING_SCALE[0]);

export function escapeHtml(value) {
  return text(value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function componentKey(name) {
  return text(name || 'Example').replace(/[^a-z0-9]+/gi, '').replace(/^./, char => char.toUpperCase()) + 'Example';
}

export function labClasses(lab) {
  return STATE_LABS.filter(item => lab && lab[item.key]).map(item => 'is-' + item.key);
}

const labDisabled = lab => bool(lab && lab.disabled);

function rawList(value, limit) {
  let raw = value;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.charAt(0) === '[') {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) raw = parsed;
      } catch (error) {
        raw = trimmed;
      }
    }
    if (typeof raw === 'string') raw = trimmed.split(/[\r\n,]+/);
  }
  if (!Array.isArray(raw)) raw = [raw];
  return raw.slice(0, limit);
}

const itemText = item => item && typeof item === 'object'
  ? text(item.initials || item.label || item.name || item.title || item.value || '')
  : text(item);

function normalizedList(value, limit) {
  return rawList(value, limit).map(item => itemText(item).trim()).filter(Boolean);
}

function numberList(value, fallback, limit) {
  const items = normalizedList(value, limit).map(item => num(item, 0, -999, 999));
  return items.length ? items : fallback.slice(0, limit);
}

function avatarItems(value) {
  const items = rawList(value, 6);
  if (!items.length) return [{ initials: 'SU', presence: 'online' }];
  return items.map(item => {
    let initials = itemText(item);
    let presence = 'online';
    if (item && typeof item === 'object') {
      presence = token(item.presence, ['online', 'away', 'offline'], 'online');
    } else if (text(item).trim().charAt(0) === '{') {
      try {
        const parsed = JSON.parse(text(item).trim());
        initials = text(parsed.initials || 'SU');
        presence = token(parsed.presence, ['online', 'away', 'offline'], 'online');
      } catch (error) {
        initials = text(item);
      }
    }
    return { initials: initials.trim().slice(0, 3) || 'SU', presence };
  });
}

function safeUrl(value) {
  const source = text(value).trim();
  if (!source || /\s/.test(source) || /^(?:javascript|data|vbscript):/i.test(source)) return '';
  return /^(?:https?:\/\/|\/|\.\/|\.\.\/)/.test(source) ? source : '';
}

const ICONS = [
  'activity', 'alert-circle', 'arrow-right', 'at-sign', 'bell', 'bold', 'calendar', 'check',
  'check-check', 'circle', 'clock', 'code', 'copy', 'download', 'eye', 'file', 'file-text',
  'filter', 'folder', 'git-branch', 'grid', 'heart', 'image', 'inbox', 'italic', 'link',
  'list', 'loader-circle', 'mail', 'message', 'message-circle', 'music', 'paperclip', 'play',
  'plus', 'git-pull-request', 'search', 'send', 'settings', 'square', 'terminal', 'thumbs-up',
  'trending-up', 'upload', 'user', 'user-plus', 'users', 'video', 'audio-waveform', 'x'
];
const iconName = (value, fallback) => {
  const name = text(value).trim();
  return ICONS.indexOf(name) >= 0 ? name : fallback;
};

const isExpr = value => Boolean(value) && typeof value === 'object' && value.kind === 'expr';
const A = (name, value, flags) => Object.assign({ name: name, value: value }, flags || {});
const AB = (name, value) => A(name, value, { boolean: true });
const AX = (name, code, html) => A(name, X(code, html));
const AXB = (name, code, htmlBool) => A(name, X(code, htmlBool ? 'true' : 'false'), { boolean: true });
const AH = (name, code) => A(name, X(code, ''), { jsxOnly: true });
const E = (tag, attrs, children) => ({
  kind: 'el', tag: tag, attrs: attrs || [], children: children || []
});
const T = value => ({ kind: 'text', value: text(value) });
const X = (code, html) => ({ kind: 'expr', code: code, html: text(html) });
const C = value => A('class', value);
const I = (name, size) => E('i', [A('data-lucide', iconName(name, 'circle')), C(size || 'w-4 h-4')]);

function component(name, componentAttrs, componentChildren, tag, plainAttrs, plainChildren) {
  return {
    kind: 'el', tag: tag, attrs: plainAttrs, children: plainChildren || componentChildren,
    component: name, componentAttrs: componentAttrs, componentChildren: componentChildren
  };
}

const cls = value => C(value);
const caption = value => E('p', [C('text-xs text-sand-secondary')], [T(value)]);
const heading = value => E('h2', [C('text-sm font-semibold theme-text-primary')], [T(value)]);
const muted = value => E('span', [C('text-xs text-sand-secondary')], [T(value)]);
const pill = value => E('span', [C('sand-pill')], [T(value)]);
const row = children => E('div', [C('flex flex-wrap items-center gap-2')], children);
const column = children => E('div', [C('flex flex-col gap-2 w-full')], children);
const field = (labelText, control) => E('label', [C('sand-field w-full')], [
  E('span', [C('sand-field-label')], [T(labelText)]), control
]);
const card = (children, extra) => E('div', [C('sand-card' + (extra ? ' ' + extra : ''))], children);
const gridNode = (children, cols) => E('div', [C('sand-demo-grid w-full sand-demo-cols-' + cols)], children);
const mediaFrame = (label, name) => E('div', [C('sand-media-frame flex flex-col items-center justify-center gap-2 w-full')], [
  I(name, 'w-8 h-8'), muted(label)
]);
const avatarNode = (item, size) => E('span', [C('sand-avatar sand-avatar-' + (size || 'md'))], [
  T(item.initials),
  E('span', [C('sand-presence ' + item.presence), A('aria-hidden', 'true')])
]);

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

function renderJsxAttrs(attrs) {
  return attrs.filter(attr => !attr.htmlOnly).map(attr => {
    const value = attr.value;
    if (isExpr(value)) return attr.name + '=${' + value.code + '}';
    if (typeof value === 'number' || typeof value === 'boolean') return attr.name + '=${' + value + '}';
    return attr.name + '=${' + q(value) + '}';
  }).join(' ');
}

function renderJsxNodes(nodes, indent, mode) {
  const lines = [];
  nodes.forEach(node => {
    if (node.jsxOnly === false) return;
    if (node.kind === 'text') {
      lines.push(' '.repeat(indent) + '${' + q(node.value) + '}');
      return;
    }
    if (node.kind === 'expr') {
      lines.push(' '.repeat(indent) + '${' + node.code + '}');
      return;
    }
    const useComponent = mode === 'project' && Boolean(node.component);
    const tag = useComponent ? '${' + node.component + '}' : node.tag;
    const attrs = useComponent && node.componentAttrs ? node.componentAttrs : node.attrs;
    const children = useComponent && node.componentChildren ? node.componentChildren : node.children;
    const attrText = renderJsxAttrs(attrs);
    const open = '<' + tag + (attrText ? ' ' + attrText : '');
    if ((!useComponent && VOID_TAGS.has(node.tag)) || !children.length) {
      lines.push(' '.repeat(indent) + open + ' />');
      return;
    }
    lines.push(' '.repeat(indent) + open + '>');
    lines.push.apply(lines, renderJsxNodes(children, indent + 2, mode));
    lines.push(' '.repeat(indent) + '</' + tag + '>');
  });
  return lines;
}

function renderHtmlAttrs(attrs) {
  return attrs.map(attr => {
    if (attr.jsxOnly) return '';
    const value = attr.value;
    const fallback = isExpr(value) ? value.html
      : typeof value === 'boolean' ? (value ? 'true' : 'false') : text(value);
    if (attr.boolean) return fallback === 'false' || fallback === '' ? '' : ' ' + attr.name;
    if (!fallback) return '';
    return ' ' + attr.name + '="' + escapeHtml(fallback) + '"';
  }).join('');
}

function renderHtmlNode(node) {
  if (node.kind === 'text') return escapeHtml(node.value);
  if (node.kind === 'expr') return escapeHtml(node.html);
  const open = '<' + node.tag + renderHtmlAttrs(node.attrs);
  if (VOID_TAGS.has(node.tag) || !node.children.length) return open + ' />';
  return open + '>' + renderHtmlNodeChildren(node.children) + '</' + node.tag + '>';
}

function renderHtmlNodeChildren(nodes) {
  return nodes.filter(node => !node.jsxOnly).map(renderHtmlNode).join('');
}

const recipe = (build, setup) => ({ build: build, setup: setup || (() => ({})) });
const stateOf = (name, initial) => ({ name: name, initial: initial });
const toggleOf = name => 'const toggle' + cap(name) + ' = () => set' + cap(name) + '(value => !value);';
const inputHandler = 'const handleInput = event => setValue(event.currentTarget.value);';
const selectHandler = 'const handleSelect = event => setValue(event.currentTarget.value);';

function literalCode(value) {
  if (isExpr(value)) return value.code;
  if (Array.isArray(value)) return JSON.stringify(value);
  if (typeof value === 'string') return q(value);
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  return q(text(value));
}

function buildSetup(config) {
  const lines = [];
  (config.state || []).forEach(item => {
    lines.push('  const [' + item.name + ', set' + cap(item.name) + '] = useState(' + literalCode(item.initial) + ');');
  });
  (config.lines || []).forEach(line => lines.push('  ' + line));
  return {
    lines: lines,
    shared: unique(config.shared || []),
    kit: unique(config.kit || [])
  };
}

const RECIPES = {
  /* ==== Actions ==== */
  button: recipe((p, lab) => {
    const label = text(p.label || 'Continue');
    const variant = token(p.variant, ['primary', 'secondary', 'outline', 'ghost', 'danger', 'success'], 'primary');
    const size = token(p.size, ['xs', 'sm', 'md', 'lg', 'xl'], 'md');
    const name = iconName(p.icon, 'arrow-right');
    const disabled = labDisabled(lab) || bool(p.disabled);
    const plain = E('button', [
      A('type', 'button'),
      C('sand-btn sand-btn--' + variant + ' sand-btn--' + size + (bool(p.fullWidth) ? ' w-full' : '') + (bool(p.loading) ? ' is-loading' : '')),
      AB('disabled', disabled), AH('onClick', 'notify')
    ], [I(name), T(label)]);
    return [component('Button', [
      A('variant', variant), A('size', size), A('icon', name),
      A('iconPosition', token(p.iconPosition, ['left', 'right'], 'left')),
      A('fullWidth', bool(p.fullWidth)), AB('disabled', disabled),
      A('loading', bool(p.loading)), AH('onClick', 'notify')
    ], [T(label)], 'button', plain.attrs, plain.children)];
  }, p => ({
    shared: ['Button'],
    lines: ['const notify = () => window.showToast && window.showToast(' + q(text(p.label || 'Continue') + ' pressed') + ', "mint");']
  })),

  pill: recipe((p, lab) => {
    const label = text(p.label || 'Selected view');
    const disabled = labDisabled(lab) || bool(p.disabled);
    const plain = E('button', [
      A('type', 'button'), C('sand-pill-button'),
      AX('aria-pressed', 'active ? "true" : "false"', bool(p.active) ? 'true' : 'false'),
      AB('disabled', disabled), AH('onClick', 'toggleActive')
    ], [T(label)]);
    return [component('PillButton', [
      AX('active', 'active', bool(p.active)), AB('disabled', disabled), AH('onClick', 'toggleActive')
    ], [T(label)], 'button', plain.attrs, plain.children)];
  }, p => ({
    shared: ['PillButton'],
    state: [stateOf('active', bool(p.active))],
    lines: [toggleOf('active')]
  })),

  badge: recipe(p => [component('StatusBadge', [
    A('status', text(p.status || 'implemented')),
    A('tone', token(p.tone, ['neutral', 'primary', 'success', 'warning', 'error', 'info'], 'primary'))
  ], [], 'span', [
    C('sand-chip sand-chip--' + token(p.tone, ['neutral', 'primary', 'success', 'warning', 'error', 'info'], 'primary'))
  ], [T(text(p.status || 'implemented'))])], p => ({ shared: ['StatusBadge'] })),

  tooltip: recipe(p => {
    const content = text(p.content || 'More information');
    const position = token(p.position, ['top', 'bottom', 'left', 'right'], 'top');
    return [component('Tooltip', [A('content', content)], [T('Hover me')], 'span', [
      C('sand-tooltip sand-tooltip--' + position), A('tabindex', '0'), A('aria-label', content)
    ], [T('Hover me'), E('span', [C('sand-tooltip-content')], [T(content)])])];
  }, p => ({ shared: ['Tooltip'] })),

  /* ==== Forms ==== */
  input: recipe((p, lab) => [field(text(p.label || 'Display name'), E('input', [
    C('sand-input' + (bool(p.invalid) ? ' is-invalid' : '')), A('type', 'text'),
    AX('value', 'value', text(p.value)), A('placeholder', text(p.placeholder)),
    AB('disabled', labDisabled(lab) || bool(p.disabled)), AH('onInput', 'handleInput')
  ]))], p => ({ state: [stateOf('value', text(p.value))], lines: [inputHandler] })),

  textarea: recipe((p, lab) => [field(text(p.label || 'Notes'), E('textarea', [
    C('sand-textarea' + (bool(p.invalid) ? ' is-invalid' : '')), A('rows', clampRows(p.rows)),
    A('placeholder', text(p.value || 'Write a note')),
    AB('disabled', labDisabled(lab) || bool(p.disabled)), AH('onInput', 'handleInput')
  ], [X('value', text(p.value))]))], p => ({ state: [stateOf('value', text(p.value))], lines: [inputHandler] })),

  select: recipe((p, lab) => {
    const options = normalizedList(p.options, 8).length ? normalizedList(p.options, 8) : ['option-1', 'option-2', 'option-3'];
    return [field(text(p.label || 'Choose'), E('select', [
      C('sand-select'), AX('value', 'value', text(p.value)),
      AB('disabled', labDisabled(lab)), AH('onChange', 'handleSelect')
    ], options.map(option => E('option', [
      A('value', option),
      A('selected', X('value === ' + q(option), option === text(p.value) ? 'true' : 'false'), { htmlOnly: true, boolean: true })
    ], [T(option)]))))];
  }, p => ({ state: [stateOf('value', text(p.value))], lines: [selectHandler] })),

  checkbox: recipe((p, lab) => [E('label', [C('sand-field flex items-center gap-2')], [
    E('input', [C('sand-check'), A('type', 'checkbox'), AXB('checked', 'checked', bool(p.checked)),
      AB('disabled', labDisabled(lab) || bool(p.disabled)), AH('onChange', 'toggleChecked')]),
    T(text(p.label || 'Option'))
  ])], p => ({ state: [stateOf('checked', bool(p.checked))], lines: [toggleOf('checked')] })),

  radio: recipe((p, lab) => {
    const options = normalizedList(p.options, 8).length ? normalizedList(p.options, 8) : ['option-1', 'option-2', 'option-3'];
    return [E('fieldset', [C('flex flex-col gap-2 w-full')], [
      E('legend', [C('sand-field-label')], [T(text(p.label || 'Choice'))]),
      ...options.map(option => E('label', [C('flex items-center gap-2 text-xs text-sand-secondary')], [
        E('input', [C('sand-check'), A('type', 'radio'), A('name', 'studio-radio'), A('value', option),
          AXB('checked', 'value === ' + q(option), option === text(p.value)),
          AB('disabled', labDisabled(lab)), AH('onChange', 'handleSelect')]),
        T(option)
      ]))
    ])];
  }, p => ({ state: [stateOf('value', text(p.value))], lines: [selectHandler] })),

  switch: recipe((p, lab) => [E('div', [C('flex items-center gap-3')], [
    component('Switch', [
      AX('checked', 'enabled', bool(p.checked)), A('label', text(p.label || 'Auto sync')),
      A('showLabel', bool(p.showLabel)), AB('disabled', labDisabled(lab) || bool(p.disabled)),
      AH('onChange', 'toggleEnabled')
    ], [], 'button', [
      C('sand-switch has-thumb' + (bool(p.checked) ? ' on' : '')), A('type', 'button'),
      A('role', 'switch'), AX('aria-checked', 'enabled ? "true" : "false"', bool(p.checked) ? 'true' : 'false'),
      A('aria-label', text(p.label || 'Auto sync')),
      AB('disabled', labDisabled(lab) || bool(p.disabled)), AH('onClick', 'toggleEnabled')
    ], [E('span', [C('sand-switch-thumb'), A('aria-hidden', 'true')])]),
    bool(p.showLabel) ? muted(text(p.label || 'Auto sync')) : null
  ].filter(Boolean))], p => ({
    shared: ['Switch'], state: [stateOf('enabled', bool(p.checked))], lines: [toggleOf('enabled')]
  })),

  /* ==== Feedback ==== */
  progress: recipe((p, lab) => {
    const value = percent(p.value, 68);
    return [column([
      component('Progress', [
        A('label', text(p.label || 'Build progress')), AX('value', 'value', String(value)),
        A('variant', token(p.variant, ['primary', 'success', 'warning', 'error'], 'primary')),
        A('size', token(p.size, ['sm', 'md', 'lg'], 'md')), A('showValue', bool(p.showValue))
      ], [], 'div', [C('w-full')], [
        E('div', [C('sand-progress'), A('role', 'progressbar'), A('aria-label', text(p.label || 'Build progress')),
          AX('aria-valuenow', 'value', String(value)), A('aria-valuemin', '0'), A('aria-valuemax', '100')], [
          E('div', [C('theme-bg-primary sand-progress-fill'), AX('style', '"width:" + value + "%"', 'width:' + value + '%')])
        ]),
        bool(p.showValue) ? caption(String(value) + '%') : null,
        E('input', [C('sand-range w-full'), A('type', 'range'), A('min', '0'), A('max', '100'),
          AX('value', 'value', String(value)), A('aria-label', 'Adjust progress'), AH('onInput', 'handleRange')])
      ].filter(Boolean)),
      caption(text(p.label || 'Build progress'))
    ])];
  }, p => ({
    shared: ['Progress'], state: [stateOf('value', percent(p.value, 68))],
    lines: ['const handleRange = event => setValue(Number(event.currentTarget.value));']
  })),

  spinner: recipe(p => {
    const pattern = token(p.pattern, SPINNER_PATTERNS, 'orbit');
    const size = token(p.size, ['xs', 'sm', 'md', 'lg', 'xl'], 'lg');
    const color = safeColor(p.color, '#efbcd5');
    const speed = num(p.speed, 1, 0.25, 4);
    const label = text(p.label || 'Syncing');
    const stage = E('span', [C('sand-spinner-stage')], [0, 1, 2].map(index =>
      E('span', [C('sand-spinner-part'), A('style', '--i:' + index), A('aria-hidden', 'true')])
    ));
    return [component('Spinner', [
      A('pattern', pattern), A('size', size), A('speed', speed), A('reverse', bool(p.reverse)),
      A('color', color), A('label', label)
    ], [], 'div', [C('flex flex-wrap items-center gap-3')], [
      E('span', [
        C('sand-spinner sand-spinner--' + pattern + ' sand-spinner--' + size),
        A('data-pattern', pattern), A('role', 'status'), A('aria-label', label),
        A('style', '--spinner-duration:' + speed + 's;--spinner-direction:' + (bool(p.reverse) ? 'reverse' : 'normal') + ';color:' + color)
      ], [stage]),
      caption(label)
    ])];
  }, p => ({ shared: ['Spinner'] })),

  alert: recipe((p, lab) => {
    const tone = token(p.tone, ['success', 'warning', 'error', 'info'], 'success');
    const dismiss = E('button', [C('sand-code-action'), A('type', 'button'), A('aria-label', 'Dismiss alert'), AH('onClick', 'dismiss')], [T('Dismiss')]);
    dismiss.jsxOnly = true;
    return [E('div', [C('sand-card sand-alert sand-alert-' + tone + ' flex flex-col gap-2 w-full')], [
      row([I(tone === 'success' ? 'check' : tone === 'info' ? 'bell' : 'alert-circle'), heading(text(p.title || 'Alert'))]),
      caption(text(p.body || 'Review this update.')),
      dismiss
    ])];
  }, () => ({
    shared: ['Button'], state: [stateOf('visible', true)],
    lines: ['const dismiss = () => setVisible(false);', 'const restore = () => setVisible(true);']
  })),

  toast: recipe(p => {
    const accent = token(p.accent, ['mint', 'butter', 'lavender', 'sky'], 'mint');
    const tone = accent === 'mint' ? 'success' : accent === 'butter' ? 'warning' : accent === 'sky' ? 'info' : 'success';
    return [E('div', [C('sand-card sand-alert sand-alert-' + tone + ' flex items-center gap-3')], [
      I('bell'), T(text(p.message || 'Action completed')), pill(accent)
    ])];
  }),

  /* ==== Data ==== */
  'stat-tile': recipe(p => {
    const label = text(p.label || 'Visitors');
    return [component('StatTile', [
      A('label', label), A('value', text(p.value || '0')), A('icon', iconName(p.icon, 'users')),
      A('accent', token(p.accent, ['petal', 'mint', 'sky', 'butter'], 'petal')), A('trend', text(p.trend || ''))
    ], [], 'div', [C('sand-stat-tile flex flex-col gap-3')], [
      E('div', [C('sand-icon-box ' + token(p.accent, ['petal', 'mint', 'sky', 'butter'], 'petal'))], [I(iconName(p.icon, 'users'))]),
      caption(label), heading(text(p.value || '0')), muted(text(p.trend || 'No change'))
    ])];
  }, p => ({ shared: ['StatTile'] })),

  'progress-bar': recipe(p => {
    const value = percent(p.value, 75);
    return [column([
      E('div', [C('sand-progress w-full'), A('role', 'progressbar'), A('aria-label', 'Inline progress'),
        AX('aria-valuenow', 'value', String(value)), A('aria-valuemin', '0'), A('aria-valuemax', '100')], [
        E('div', [C('theme-bg-primary sand-progress-fill'), AX('style', '"width:" + value + "%"', 'width:' + value + '%')])
      ]),
      bool(p.showValue) ? caption('Inline progress: ' + value + '%') : caption('Inline progress')
    ])];
  }, p => ({ state: [stateOf('value', percent(p.value, 75))] })),

  'empty-state': recipe(p => [component('EmptyState', [
    A('title', text(p.title || 'No items')), A('description', text(p.description || 'Nothing to show yet')),
    A('icon', 'inbox'), A('action', text(p.action || ''))
  ], [], 'div', [C('sand-card flex flex-col items-center gap-3 w-full')], [
    I('inbox', 'w-8 h-8'), heading(text(p.title || 'No items')), caption(text(p.description || 'Nothing to show yet')),
    text(p.action) ? E('button', [C('sand-btn sand-btn--secondary sand-btn--sm'), A('type', 'button')], [T(text(p.action))]) : null
  ].filter(Boolean))], p => ({ shared: ['EmptyState'] })),

  avatar: recipe(p => {
    const color = safeColor(p.color, '#be97c6');
    return [E('span', [C('sand-avatar sand-avatar--' + token(p.size, ['sm', 'md', 'lg'], 'md')),
      A('style', 'background:' + color + ';color:#14121a'), A('role', 'img'),
      A('aria-label', text(p.initials || 'SU') + ' avatar')], [T(text(p.initials || 'SU'))])];
  }),

  chip: recipe(p => [E('button', [A('type', 'button'), C('sand-chip' + (bool(p.selected) ? ' theme-chip' : '')),
    A('aria-pressed', bool(p.selected) ? 'true' : 'false')], [T(text(p.label || 'Petal'))])]),

  'avatar-group': recipe(p => {
    const items = avatarItems(p.avatars);
    return [column([
      caption('Avatar group'),
      E('div', [C('flex items-center')], items.map(item => E('span', [C('sand-avatar-group-item')], [avatarNode(item, 'md')]))),
      muted(items.map(item => item.initials).join(', '))
    ])];
  }),

  /* ==== Layout ==== */
  card: recipe(p => {
    const variant = token(p.variant, ['default', 'elevated', 'outlined', 'transparent'], 'default');
    return [component('Card', [A('variant', variant), A('interactive', bool(p.interactive))], [
      E('h2', [C('text-sm font-semibold theme-text-primary')], [T(text(p.title || 'Reusable surface'))]),
      caption(text(p.body || 'Shared surface.'))
    ], 'div', [C('sand-card sand-card--' + variant + (bool(p.interactive) ? ' sand-card-interactive' : '') + ' w-full')], [
      heading(text(p.title || 'Reusable surface')), caption(text(p.body || 'Shared surface.'))
    ])];
  }, p => ({ shared: ['Card'] })),

  divider: recipe(p => {
    const orientation = token(p.orientation, ['horizontal', 'vertical'], 'horizontal');
    return orientation === 'vertical'
      ? [E('div', [C('sand-divider h-16'), A('role', 'separator'), A('aria-orientation', 'vertical')]),
        caption('vertical')]
      : [E('hr', [C('sand-divider w-full'), A('role', 'separator'), A('aria-orientation', 'horizontal')]),
        caption('horizontal')];
  }),

  'avatar-stack': recipe(p => {
    const items = avatarItems(p.avatars);
    return [column([
      caption('Avatar stack'),
      E('div', [C('flex items-center -space-x-2')], items.map(item => avatarNode(item, 'md'))),
      muted(items.map(item => item.initials).join(', '))
    ])];
  }),

  /* ==== Media ==== */
  'video-player': recipe(p => {
    const source = safeUrl(p.src);
    return [column([
      mediaFrame('Video player', 'play'),
      source ? E('video', [C('w-full'), A('src', source), AB('controls', bool(p.controls)),
        AB('autoplay', bool(p.autoplay)), AB('muted', bool(p.muted)), A('aria-label', text(p.poster || 'Video player'))]) : null,
      caption(source ? 'Source: ' + source : 'Add a source URL to play this video.')
    ].filter(Boolean))];
  }),

  'audio-player': recipe(p => {
    const source = safeUrl(p.src);
    return [column([
      mediaFrame('Audio player', 'music'),
      source ? E('audio', [C('w-full'), A('src', source), AB('controls', bool(p.controls)), AB('autoplay', bool(p.autoplay))]) : null,
      caption(source ? 'Source: ' + source : 'Add a source URL to play this audio.')
    ].filter(Boolean))];
  }),

  'video-thumbnail': recipe(p => [mediaFrame(text(p.alt || 'Video preview'), 'play')]),

  'video-card': recipe(p => [card([
    mediaFrame(text(p.title || 'Video title'), 'play'),
    heading(text(p.title || 'Video title')),
    row([I('eye'), muted(text(p.views || '0') + ' views')])
  ])]),

  'audio-card': recipe(p => [card([
    mediaFrame(text(p.title || 'Audio title'), 'audio-waveform'),
    heading(text(p.title || 'Audio title')),
    row([I('clock'), muted(text(p.duration || '0:00'))])
  ])]),

  'media-grid': recipe(p => {
    const total = count(p.items, 6, 12);
    return [column([
      caption('Media grid'),
      gridNode(Array.from({ length: total }, (_, index) => mediaFrame('Item ' + (index + 1), 'image')), Math.min(total, 4))
    ])];
  }),

  /* ==== Social ==== */
  'social-feed': recipe(p => {
    const total = count(p.posts, 10, 6);
    return [column([
      caption('Social feed'),
      ...Array.from({ length: total }, (_, index) => card([
        row([I('user'), heading('User'), muted((index + 1) + 'h')]),
        caption('Post ' + (index + 1) + ' from the community.'),
        bool(p.showActions) ? row([I('heart'), muted('15 likes'), I('message-circle'), muted('3 replies')]) : null
      ].filter(Boolean)))
    ])];
  }),

  'post-card': recipe(p => [card([
    row([I('user'), heading(text(p.author || 'User')), muted(text(p.time || '2h'))]),
    caption('Post body shared with the community.'),
    row([I('heart'), muted(num(p.likes, 0, 0, 9999) + ' likes'), I('message-circle'), muted(num(p.replies, 0, 0, 9999) + ' replies')])
  ])]),

  'post-composer': recipe(p => [card([
    field('Post', E('textarea', [C('sand-textarea w-full'), A('rows', '3')], [T(text(p.text || 'What do you think?'))])),
    row([E('button', [C('sand-btn sand-btn--primary sand-btn--sm'), A('type', 'button')], [I('send'), T('Post')])])
  ])]),

  'like-button': recipe((p, lab) => {
    const liked = bool(p.liked);
    const countValue = num(p.count, 0, 0, 9999);
    const plainButton = component('LikeButton', [AX('liked', 'liked', liked), A('count', countValue)], [], 'button', [
      A('type', 'button'), C('sand-btn sand-btn--text sand-btn--sm'), A('aria-pressed', liked ? 'true' : 'false'),
      AB('disabled', labDisabled(lab)), AH('onClick', 'toggleLiked')
    ], [I('heart'), T(String(countValue))]);
    return [column([caption('Like button'), plainButton])];
  }, p => ({ kit: ['LikeButton'], state: [stateOf('liked', bool(p.liked))], lines: [toggleOf('liked')] })),

  'reaction-bar': recipe(p => {
    const total = count(p.reactions, 8, 8);
    const icons = ['heart', 'thumbs-up', 'check', 'eye', 'bell', 'play', 'star', 'circle'];
    return [column([caption('Reaction bar'), row(Array.from({ length: total }, (_, index) =>
      E('button', [C('sand-btn sand-btn--plain sand-btn--xs'), A('type', 'button'), A('aria-label', 'Reaction ' + (index + 1))],
        [I(icons[index % icons.length])])
    ))])];
  }),

  'follow-button': recipe((p, lab) => {
    const following = bool(p.following);
    const plainButton = component('FollowButton', [AX('following', 'following', following)], [], 'button', [
      A('type', 'button'), C('sand-pill-button' + (following ? ' active' : '')),
      A('aria-pressed', following ? 'true' : 'false'), AB('disabled', labDisabled(lab)),
      AH('onClick', 'toggleFollowing')
    ], [T(following ? 'Following' : 'Follow')]);
    return [column([caption('Follow button'), plainButton])];
  }, p => ({ kit: ['FollowButton'], state: [stateOf('following', bool(p.following))], lines: [toggleOf('following')] })),

  mention: recipe(p => [row([I('at-sign'), E('span', [C('theme-text-primary font-medium')], [T(text(p.text || '@username'))])])]),

  /* ==== Chat ==== */
  'chat-layout': recipe(p => [E('div', [C('sand-chat-layout flex gap-3 w-full')], [
    bool(p.sidebar) ? card([
      heading('Chat layout'), caption('Channels'), row([pill('general'), pill('design')])
    ]) : null,
    card([heading('Conversation'), caption('Select a channel to start chatting.')])
  ].filter(Boolean))]),

  'message-list': recipe(p => {
    const total = count(p.messages, 5, 8);
    return [column([caption('Message list'), ...Array.from({ length: total }, (_, index) =>
      card([row([I('user'), heading('User'), muted((index + 1) + 'm')]), caption('Message ' + (index + 1))])
    )])];
  }),

  'message-item': recipe(p => [component('MessageItem', [
    A('author', text(p.author || 'User')), A('time', text(p.time || '2m')), A('content', text(p.content || 'Hello'))
  ], [], 'div', [C('sand-card flex flex-col gap-2 w-full')], [
    row([I('user'), heading(text(p.author || 'User')), muted(text(p.time || '2m'))]),
    caption(text(p.content || 'Hello'))
  ])], p => ({ kit: ['MessageItem'] })),

  'message-composer': recipe(p => [component('MessageComposer', [A('placeholder', text(p.placeholder || 'Type a message...'))],
    [], 'div', [C('sand-field w-full')], [
      E('textarea', [C('sand-textarea w-full'), A('rows', '3'), A('placeholder', text(p.placeholder || 'Type a message...'))], [X('value', '')]),
      E('button', [C('sand-btn sand-btn--primary sand-btn--sm'), A('type', 'button')], [T('Send')])
    ])], p => ({ kit: ['MessageComposer'], state: [stateOf('value', '')], lines: [inputHandler] })),

  'typing-indicator': recipe(p => [component('TypingIndicator', [A('active', bool(p.active)), A('aria-label', 'Typing indicator')], [], 'div', [
    C('flex items-center gap-3')
  ], [
    ...[0, 1, 2].map(index => E('span', [C('theme-dot-primary sand-typing-dot'), A('aria-hidden', 'true'), A('data-dot', String(index))])),
    caption(bool(p.active) ? 'Someone is typing' : 'Typing indicator idle')
  ])], p => ({ kit: ['TypingIndicator'] })),

  'reaction-picker': recipe(p => {
    const allowed = ['like', 'heart', 'laugh', 'wow', 'sad', 'angry'];
    const reactions = normalizedList(p.reactions, 6).filter(item => allowed.indexOf(item) >= 0);
    const items = reactions.length ? reactions : ['like', 'heart'];
    const icons = { like: 'thumbs-up', heart: 'heart', laugh: 'circle', wow: 'eye', sad: 'circle', angry: 'alert-circle' };
    return [component('ReactionPicker', [A('reactions', items), A('aria-label', 'Reaction picker')], [], 'div', [C('flex flex-wrap gap-2')], [
      caption('Reaction picker'),
      ...items.map(item => E('button', [C('sand-btn sand-btn--plain sand-btn--xs'), A('type', 'button'),
        A('data-reaction', item), A('aria-label', cap(item))],
        [I(icons[item] || 'circle')]))
    ])];
  }, p => ({ kit: ['ReactionPicker'] })),

  /* ==== Editor ==== */
  'markdown-editor': recipe(p => [column([
    caption('Markdown editor'),
    E('div', [C('sand-editor-grid grid grid-cols-2 gap-3 w-full')], [
      field('Markdown', E('textarea', [C('sand-textarea w-full'), A('rows', '6')], [T(text(p.value || '# Hello'))])),
      card([heading('Preview'), caption(text(p.value || '# Hello'))])
    ])
  ])]),

  'code-editor': recipe(p => [column([
    caption('Code editor'),
    E('div', [C('sand-code-block w-full')], [
      E('div', [C('flex items-center gap-2')], [pill(text(p.language || 'javascript')), muted('Line 1')]),
      E('pre', [C('text-xs text-sand-secondary')], [T(text(p.value || 'const x = 1;'))])
    ])
  ])]),

  'rich-text-editor': recipe(p => [column([
    caption('Rich text editor'),
    card([
      row([E('button', [C('sand-btn sand-btn--plain sand-btn--xs'), A('type', 'button')], [I('bold'), T('Bold')]),
        E('button', [C('sand-btn sand-btn--plain sand-btn--xs'), A('type', 'button')], [I('italic'), T('Italic')]),
        E('button', [C('sand-btn sand-btn--plain sand-btn--xs'), A('type', 'button')], [I('link'), T('Link')])]),
      E('div', [C('sand-rich-content text-sm theme-text-primary'), A('role', 'textbox'), A('aria-label', 'Rich text')], [T(text(p.value || 'Bold text here'))])
    ])
  ])]),

  'todo-list': recipe(p => {
    const items = normalizedList(p.items, 8).length ? normalizedList(p.items, 8) : ['Buy milk', 'Walk dog'];
    return [card([heading('Todo list'), column(items.map((item, index) =>
      E('label', [C('flex items-center gap-2 text-xs text-sand-secondary')], [
        E('input', [C('sand-check'), A('type', 'checkbox'), AB('checked', index === 0)]), T(item)
      ])
    ))])];
  }),

  /* ==== Developer ==== */
  'code-diff': recipe(p => [E('div', [C('sand-diff-grid grid grid-cols-2 gap-3 w-full')], [
    card([pill('Before'), E('pre', [C('text-xs text-sand-secondary')], [T(text(p.left || ''))])]),
    card([pill('After'), E('pre', [C('text-xs text-sand-secondary')], [T(text(p.right || ''))])])
  ])]),

  'commit-graph': recipe(p => {
    const total = count(p.commits, 12, 10);
    return [column([caption('Commit graph'), ...Array.from({ length: total }, (_, index) =>
      row([E('span', [C('theme-dot-primary'), A('aria-hidden', 'true')]), I('git-branch'),
        muted('Commit ' + (index + 1)), pill(index === 0 ? 'HEAD' : 'merged')])
    )])];
  }),

  terminal: recipe(p => {
    const total = count(p.commands, 3, 8);
    return [card([row([I('terminal'), heading('Terminal')]), ...Array.from({ length: total }, (_, index) =>
      E('p', [C('text-xs text-sand-secondary')], [T('$ sandui status --step ' + (index + 1))])
    )])];
  }),

  'pull-request': recipe(p => [card([
    row([I('git-pull-request'), heading(text(p.title || 'Fix bug'))]),
    caption('Opened by ' + text(p.author || 'User')),
    row([pill(num(p.reviews, 0, 0, 99) + ' reviews'), muted('Ready for review')])
  ])]),

  /* ==== Infra ==== */
  dashboard: recipe(p => {
    const total = count(p.widgets, 4, 8);
    return [column([caption('Dashboard'), gridNode(Array.from({ length: total }, (_, index) =>
      card([row([I('layout-grid'), muted('Widget ' + (index + 1))]), heading(String((index + 1) * 12))])
    ), Math.min(total, 4))])];
  }),

  'chart-line': recipe(p => {
    const values = numberList(p.data, [1, 2, 3, 4, 5], 8);
    const max = Math.max.apply(null, values.concat([1]));
    return [column([caption('Line chart'), E('div', [C('sand-demo-chart flex items-end gap-2 w-full')],
      values.map(value => E('span', [
        C('theme-bg-primary sand-chart-bar'), A('style', 'height:' + scalePx(Math.max(4, Math.round(value / max * 48))) + 'px'),
        A('aria-label', String(value))
      ]))
    )])];
  }),

  gauge: recipe(p => {
    const min = num(p.min, 0, 0, 50);
    const max = Math.max(min + 1, num(p.max, 100, 50, 200));
    const raw = num(p.value, 68, min, max);
    const value = Math.round((raw - min) / (max - min) * 100);
    return [column([caption('Gauge'), E('div', [C('sand-progress w-full'), A('role', 'progressbar'),
      A('aria-label', 'Gauge value'), AX('aria-valuenow', 'value', String(value)), A('aria-valuemin', '0'), A('aria-valuemax', '100')], [
      E('div', [C('theme-bg-primary sand-progress-fill'), AX('style', '"width:" + value + "%"', 'width:' + value + '%')])
    ]), caption(String(raw) + ' / ' + String(max))])];
  }, p => {
    const min = num(p.min, 0, 0, 50);
    const max = Math.max(min + 1, num(p.max, 100, 50, 200));
    const raw = num(p.value, 68, min, max);
    return { state: [stateOf('value', Math.round((raw - min) / (max - min) * 100))] };
  }),

  'alert-list': recipe(p => {
    const total = count(p.alerts, 3, 8);
    return [column([caption('Alert list'), ...Array.from({ length: total }, (_, index) =>
      E('div', [C('sand-alert sand-alert-warning flex items-center gap-3')], [I('alert-circle'), muted('Alert ' + (index + 1))])
    )])];
  }),

  /* ==== Monitoring ==== */
  'metric-card': recipe(p => {
    const points = numberList(p.sparkline, [12, 15, 18, 22, 19], 8);
    const max = Math.max.apply(null, points.concat([1]));
    return [card([
      caption(text(p.label || 'Responses')), heading(text(p.value || '0')),
      E('div', [C('sand-demo-chart flex items-end gap-1')], points.map(point =>
        E('span', [C('theme-bg-primary sand-chart-bar'), A('style', 'height:' + scalePx(Math.max(4, Math.round(point / max * 40))) + 'px'),
          A('aria-hidden', 'true')])
      ))
    ])];
  }),

  'log-viewer': recipe(p => {
    const total = count(p.lines, 20, 10);
    const levels = ['INFO', 'WARN', 'INFO', 'DEBUG'];
    return [card([row([I('terminal'), heading('Log viewer')]), ...Array.from({ length: total }, (_, index) =>
      E('p', [C('text-xs text-sand-secondary')], [pill(levels[index % levels.length]), T(' event ' + (index + 1) + ' completed')])
    )])];
  }),

  /* ==== Email ==== */
  'mail-composer': recipe(p => [card([
    heading('Mail composer'),
    field('To', E('input', [C('sand-input w-full'), A('type', 'text'), A('value', text(p.to)), A('placeholder', 'recipient@example.com')])),
    field('Subject', E('input', [C('sand-input w-full'), A('type', 'text'), A('value', text(p.subject)), A('placeholder', 'Subject')])),
    field('Body', E('textarea', [C('sand-textarea w-full'), A('rows', '5')], [T(text(p.body || 'Write your message'))])),
    row([E('button', [C('sand-btn sand-btn--primary sand-btn--sm'), A('type', 'button')], [I('send'), T('Send')])])
  ])]),

  'email-folder': recipe(p => [E('div', [C('sand-card flex items-center justify-between gap-3 w-full'),
    A('aria-label', text(p.folder || 'inbox'))], [
    row([I('folder'), heading(cap(text(p.folder || 'inbox')))]),
    pill(num(p.count, 0, 0, 9999) + ' messages')
  ])]),

  /* ==== Search ==== */
  'search-bar': recipe(p => [column([
    field('Search', E('input', [C('sand-input w-full'), A('type', 'search'), A('placeholder', text(p.placeholder || 'Search...'))])),
    caption(num(p.results, 0, 0, 9999) + ' results')
  ])]),

  autocomplete: recipe(p => {
    const items = normalizedList(p.items, 6).length ? normalizedList(p.items, 6) : ['option-1', 'option-2'];
    return [column([
      caption('Autocomplete'),
      field('Suggestions', E('input', [C('sand-input w-full'), A('type', 'text'), A('placeholder', 'Start typing')])),
      card(items.map(item => E('div', [C('sand-option-row')], [I('search'), T(item)])))
    ])];
  }),

  /* ==== File ==== */
  'file-uploader': recipe(p => {
    const maxSize = num(p.maxSize, 10, 1, 100);
    const accepted = normalizedList(p.accepted, 4).length ? normalizedList(p.accepted, 4) : ['image/*'];
    return [card([
      I('upload', 'w-8 h-8'), heading('File uploader'),
      caption('Drop files here. Maximum ' + maxSize + ' MB.'),
      row(accepted.map(item => pill(item)))
    ])];
  }),

  'file-grid': recipe(p => {
    const total = count(p.items, 8, 12);
    return [column([caption('File grid'), gridNode(Array.from({ length: total }, (_, index) =>
      E('div', [C('sand-file-tile flex flex-col items-center gap-2')], [I('file'), muted('File ' + (index + 1))])
    ), Math.min(total, 4))])];
  }),

  /* ==== Pattern ==== */
  'responsive-grid': recipe(p => {
    const cols = count(p.columns, 12, 8);
    return [column([caption('Responsive grid'), gridNode(Array.from({ length: Math.min(cols, 12) }, (_, index) =>
      E('div', [C('sand-card flex items-center justify-center')], [T(String(index + 1))])
    ), Math.min(cols, 6))])];
  }),

  'split-view': recipe(p => {
    const direction = token(p.direction, ['horizontal', 'vertical'], 'horizontal');
    const size = percent(p.size, 50);
    return [E('div', [C('sand-split-view ' + (direction === 'vertical' ? 'flex-col' : 'flex-row') + ' flex w-full'),
      A('data-direction', direction)], [
      E('div', [C('sand-split-pane'), A('style', (direction === 'vertical' ? 'height:' : 'width:') + size + '%')], [card([caption('Start pane')])]),
      E('div', [C('sand-split-handle'), A('role', 'separator'), A('aria-orientation', direction), A('aria-valuenow', String(size))]),
      E('div', [C('sand-split-pane flex-1')], [card([caption('End pane')])])
    ])];
  }),

  /* Guard rail: every catalog id has a recipe; this only covers future ids. */
  __fallback: recipe(p => [card([heading(text(p.label || p.title || 'Studio example')), caption('Generated preview')])])
};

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

function tidy(lines) {
  return lines.filter((line, index) => line !== '' || (index > 0 && lines[index - 1] !== ''))
    .join('\n').replace(/\n{3,}/g, '\n\n');
}

export function generateJsx(entry, props, lab, options) {
  const opts = options || {};
  const standalone = opts.standalone === true || opts.language === 'jsx-standalone';
  const source = props || {};
  const state = lab || {};
  const selected = RECIPES[entry.id] || RECIPES.__fallback;
  const setup = buildSetup(selected.setup ? selected.setup(source, state) : {});
  const usesState = setup.lines.some(line => line.indexOf('useState') >= 0);
  const head = importsFor(setup.shared, setup.kit, standalone, usesState);
  const name = componentKey(entry.label || entry.id);
  const body = selected.build(source, state, { mode: standalone ? 'standalone' : 'project' });
  const wrapperPrefix = 'sand-studio-example sand-demo-' + entry.id + ' ';
  const lines = head.concat([
    '',
    'export default function ' + name + '() {',
    '  const previewState = ' + q(labClasses(state).join(' ')) + ';',
    ...setup.lines,
    '',
    '  return html`',
    '    <div class=${' + q(wrapperPrefix) + ' + previewState}>',
    ...renderJsxNodes(body, 6, standalone ? 'standalone' : 'project'),
    '    </div>',
    '  `;',
    '}'
  ]);
  return tidy(lines) + '\n';
}

export function generateHtml(entry, props, lab) {
  const source = props || {};
  const state = lab || {};
  const selected = RECIPES[entry.id] || RECIPES.__fallback;
  const classes = ['sand-studio-example', 'sand-demo-' + entry.id].concat(labClasses(state));
  const nodes = selected.build(source, state, { mode: 'html' });
  const body = nodes.filter(node => !node.jsxOnly).map(node => '  ' + renderHtmlNode(node)).join('\n');
  return '<div class="' + escapeHtml(classes.join(' ')) + '">\n' + body + '\n</div>\n';
}

const GRID_IDS = {
  'media-grid': p => Math.min(count(p.items, 6, 12), 4),
  dashboard: p => Math.min(count(p.widgets, 4, 12), 4),
  'file-grid': p => Math.min(count(p.items, 8, 20), 4),
  'responsive-grid': p => Math.min(count(p.columns, 12, 24), 6)
};
const MEDIA_IDS = new Set(['video-player', 'audio-player', 'video-thumbnail', 'video-card', 'audio-card', 'media-grid']);

function cssFor(entry, props) {
  const lines = [];
  const selector = '.sand-studio-example .sand-demo-' + entry.id;
  if (Object.prototype.hasOwnProperty.call(GRID_IDS, entry.id)) {
    const cols = GRID_IDS[entry.id](props || {});
    lines.push(
      '.sand-studio-example .sand-demo-grid {',
      '  display: grid;',
      '  gap: var(--sand-space-2);',
      '  width: 100%;',
      '}',
      '',
      '.sand-studio-example .sand-demo-cols-' + cols + ' {',
      '  grid-template-columns: repeat(' + cols + ', minmax(0, 1fr));',
      '}'
    );
  }
  if (MEDIA_IDS.has(entry.id)) {
    lines.push('',
      '.sand-studio-example .sand-media-frame {',
      '  min-height: 96px;',
      '  padding: var(--sand-space-4);',
      '  border-radius: var(--sand-radius-md);',
      '  background: var(--sand-surface-hover);',
      '  color: var(--theme-primary);',
      '}'
    );
  }
  if (/chart|sparkline|gauge|progress/.test(entry.id)) {
    lines.push('',
      '.sand-studio-example .sand-progress-fill {',
      '  height: 100%;',
      '  border-radius: var(--sand-radius-sm);',
      '  background: var(--theme-primary);',
      '}',
      '',
      '.sand-studio-example .sand-chart-bar {',
      '  display: block;',
      '  width: var(--sand-space-2);',
      '  border-radius: var(--sand-radius-sm);',
      '  min-height: var(--sand-space-1);',
      '}'
    );
  }
  lines.push('', selector + ' {');
  const declarations = {
    Actions: ['  gap: var(--sand-space-2);'],
    Forms: ['  width: 100%;', '  max-width: 320px;'],
    Feedback: ['  width: 100%;', '  max-width: 360px;'],
    Data: ['  gap: var(--sand-space-3);'],
    Layout: ['  width: 100%;'],
    Media: ['  gap: var(--sand-space-3);', '  width: 100%;'],
    Social: ['  width: 100%;', '  max-width: 480px;'],
    Chat: ['  width: 100%;'],
    Editor: ['  width: 100%;', '  max-width: 560px;'],
    Developer: ['  width: 100%;'],
    Infra: ['  width: 100%;'],
    Monitoring: ['  width: 100%;', '  max-width: 320px;'],
    Email: ['  width: 100%;', '  max-width: 480px;'],
    Search: ['  width: 100%;', '  max-width: 420px;'],
    File: ['  width: 100%;'],
    Pattern: ['  width: 100%;']
  };
  (declarations[entry.category] || ['  width: 100%;']).forEach(line => lines.push(line));
  lines.push('}');
  return lines;
}

export function generateCss(entry, props, lab) {
  const source = props || {};
  const accent = safeColor(source.color || source.value, '#efbcd5');
  const label = text(entry.label).replace(/[^a-zA-Z0-9 -]/g, '').trim() || entry.id;
  const lines = [
    '/* Studio: ' + label + ' */',
    '.sand-studio-example {',
    '  display: flex;',
    '  flex-wrap: wrap;',
    '  align-items: center;',
    '  gap: var(--sand-space-3);',
    '  padding: var(--sand-space-4);',
    '  border: 1px solid var(--sand-border-subtle);',
    '  border-radius: var(--sand-radius-lg);',
    '  background: var(--sand-surface);',
    '  color: var(--sand-text-primary);',
    '  --example-accent: ' + accent + ';',
    '}',
    '',
    '.sand-studio-example > * {',
    '  max-width: 100%;',
    '}'
  ];
  const extras = cssFor(entry, source);
  if (extras.length) lines.push.apply(lines, [''] .concat(extras));
  labClasses(lab).forEach(key => {
    lines.push('', '.sand-studio-example.is-' + key + ' {',
      '  outline: 2px solid var(--theme-primary);',
      '  outline-offset: 2px;',
      '}');
  });
  return lines.join('\n') + '\n';
}

export function generateText(entry, props, lab) {
  const source = props || {};
  const fields = Object.keys(source).map(key => '  ' + key + ': ' + JSON.stringify(source[key])).join('\n');
  const states = labClasses(lab).join(', ') || 'default';
  const strings = Object.keys(source).map(key => source[key]).filter(value => typeof value === 'string' && value.trim());
  const summary = strings.length ? strings[0] : entry.label;
  return entry.label + '\n' +
    'Category: ' + entry.category + '\n' +
    'Component id: ' + entry.id + '\n' +
    'Summary: ' + summary + '\n' +
    'Props:\n' + fields + '\n' +
    'State lab: ' + states + '\n';
}

export function formatCode(source) {
  return text(source).split('\n').map(line => line.replace(/\s+$/, '')).join('\n');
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
  const source = text(code);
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
