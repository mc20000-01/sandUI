/* Standalone page for idea __IDEA_ID__. Keep this idea inside the page until
   the user approves applying it to shared components and styles. */
import {
  html, Icon, Card, Link, PageHead, useIcons
} from './shared.js';

export function __COMPONENT_NAME__() {
  useIcons(['__IDEA_ID__']);
  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow=${'Idea __IDEA_ID__'}
        title=${__IDEA_TITLE__}
        description="Standalone demo page for this idea. Shared UI stays unchanged until approval."
        icon="lightbulb"
        breadcrumb=${[{ label: 'Overview', to: '/' }, { label: 'Ideas', to: '/demo/ideas' }, { label: 'Idea __IDEA_ID__' }]}
      />

      <${Card} class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="sand-icon-box lavender w-9 h-9 rounded-xl flex items-center justify-center"><${Icon} name="sparkles" class="w-4 h-4" /></span>
            <div><div class="text-sm font-bold text-white">Demo sketch</div><div class="text-[11px] text-sand-muted">__IDEA_ID__</div></div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-sand-pill border border-sand-border text-[10px] font-mono text-sand-secondary">page only</span>
        </div>
        <p class="text-xs leading-relaxed text-sand-secondary">Build the idea here first. Do not edit shared components, navigation or global styles until the user approves it.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-sand-border bg-black p-4"><div class="text-[11px] text-sand-muted">Prototype</div><div class="text-xs text-sand-secondary">Add the idea markup here</div></div>
          <div class="rounded-xl border border-sand-border bg-black p-4"><div class="text-[11px] text-sand-muted">Theme</div><div class="text-xs text-sand-secondary">Use sandUI tokens only</div></div>
        </div>
      <//>

      <${Card} class="flex flex-wrap gap-4 text-xs">
        <${Link} to="/demo/ideas">All ideas &rarr;</${Link}>
        <${Link} to=${'/ideas/id__IDEA_ID__'} class="text-sand-secondary hover:text-white">Permalink &rarr;</${Link}>
        <${Link} to="/" class="text-sand-secondary hover:text-white">Overview &rarr;</${Link}>
      <//>
    </div>
  `;
}
