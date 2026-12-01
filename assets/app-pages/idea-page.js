/* Generic standalone page for a single submitted idea. Registered idea pages
   replace this scaffold; everything else stays isolated at /ideas/id<id>. */
import { useState, useEffect } from 'https://esm.sh/preact@10.26.4/hooks';
import {
  html, Icon, Card, Link, PageHead, StatusBadge, EmptyState, useIcons
} from './shared.js';

function normalizeRef(ref) {
  return String(ref || '').trim().toLowerCase().replace(/^id/, '');
}

function ideaMatches(idea, ref) {
  const needle = normalizeRef(ref);
  if (!needle) return false;
  const id = String(idea && idea.id || '').toLowerCase();
  const numeric = id.split('-')[0];
  return id === needle || numeric === needle || id.startsWith(needle + '-');
}

async function fetchIdeas(url) {
  try {
    const response = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    const data = await response.json();
    return response.ok && data && data.ok && Array.isArray(data.ideas) ? data.ideas : [];
  } catch (err) {
    return [];
  }
}

async function fetchIdea(ref) {
  try {
    const response = await fetch('/api/ideas/' + encodeURIComponent(ref), {
      credentials: 'same-origin', headers: { Accept: 'application/json' }
    });
    const data = await response.json();
    return response.ok && data && data.ok && data.idea ? data.idea : null;
  } catch (err) {
    return null;
  }
}

export function IdeaShareBar({ ideaRef = '' }) {
  const [copied, setCopied] = useState(false);
  const ref = normalizeRef(ideaRef);
  const path = '/ideas/id' + ref;

  useIcons([copied, ref]);

  const share = async () => {
    const href = window.location.origin + path;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(href);
      setCopied(true);
      if (window.showToast) window.showToast('Idea link copied', 'mint');
    } catch (err) {
      if (window.showToast) window.showToast('Share this link: ' + href, 'magenta');
    }
  };

  return html`
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-border bg-sand-surface px-4 py-3">
      <div class="flex min-w-0 flex-wrap items-center gap-2 text-[13px] text-sand-secondary">
        <${Icon} name="link" class="w-4 h-4 flex-shrink-0" />
        <span>Public idea page</span>
        <code class="break-all font-mono text-[13px] text-sand-muted">${path}</code>
      </div>
      <button type="button" onClick=${share} class="inline-flex items-center gap-2 rounded-lg border border-sand-border bg-black px-3 py-2 text-[13px] font-semibold text-sand-secondary transition hover:border-sand-borderHover hover:text-white cursor-pointer">
        <${Icon} name=${copied ? 'check' : 'copy'} class="w-3.5 h-3.5" />
        ${copied ? 'Copied' : 'Share link'}
      </button>
    </div>
  `;
}

export function IdeaPage({ ideaRef = '' }) {
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const ref = normalizeRef(ideaRef);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setIdea(null);
    (async () => {
      let found = await fetchIdea(ref);
      if (!found) {
        const sources = ['/api/ideas', '/api/admin/ideas'];
        for (const url of sources) {
          const ideas = await fetchIdeas(url);
          found = ideas.find(item => ideaMatches(item, ref)) || null;
          if (found) break;
        }
      }
      if (live) {
        setIdea(found);
        setLoading(false);
      }
    })();
    return () => { live = false; };
  }, [ref]);

  useIcons([ref, idea && idea.status]);

  const title = idea
    ? (idea.text.length > 72 ? idea.text.slice(0, 72).trimEnd() + '...' : idea.text)
    : 'Idea ' + ref;

  return html`
    <div class="spa-page space-y-8">
      <${PageHead}
        eyebrow="Idea page"
        title=${title}
        description="A public standalone page for one idea. It stays out of the shared UI until the user approves it."
        icon="lightbulb"
        breadcrumb=${[{ label: 'Overview', to: '/' }, { label: 'Ideas', to: '/demo/ideas' }, { label: 'Idea page' }]}
      />

      ${loading ? html`
        <${Card} class="space-y-3">
          <div class="text-sm font-bold text-white">Loading idea ${ref}...</div>
          <p class="text-[13px] text-sand-secondary">Looking up this public idea page.</p>
        <//>
      ` : null}

      ${!loading && idea ? html`
        <${Card} class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <span class="sand-icon-box lavender w-9 h-9 rounded-xl flex items-center justify-center"><${Icon} name="lightbulb" class="w-4 h-4" /></span>
              <div><div class="text-sm font-bold text-white">Submitted idea</div><div class="text-[13px] text-sand-muted">${new Date(idea.createdAt).toLocaleString()}</div></div>
            </div>
            <${StatusBadge} status=${idea.status} />
          </div>
          <p class="text-[13px] leading-relaxed text-sand-secondary whitespace-pre-wrap break-words">${idea.text}</p>
          <div class="flex flex-wrap gap-3 text-[13px] font-mono text-sand-muted">
            <span>id: <span class="text-white">${idea.id}</span></span>
            <span>page: <span class="text-white">/ideas/id${idea.id}</span></span>
          </div>
        <//>

        <${Card} class="space-y-3">
          <h2 class="text-base font-bold text-white">Standalone demo area</h2>
          <p class="text-[13px] leading-relaxed text-sand-secondary">This idea is implemented only on its own page. Shared components, styles and navigation stay unchanged until the user says yes.</p>
          <div class="sand-idea-slots grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-xl border border-sand-border bg-black p-4"><div class="text-[13px] text-sand-muted">Layout</div><div class="text-[13px] text-sand-secondary">Kept inside this page</div></div>
            <div class="rounded-xl border border-sand-border bg-black p-4"><div class="text-[13px] text-sand-muted">Theme</div><div class="text-[13px] text-sand-secondary">Uses shared theme tokens</div></div>
            <div class="rounded-xl border border-sand-border bg-black p-4"><div class="text-[13px] text-sand-muted">Scope</div><div class="text-[13px] text-sand-secondary">No site-wide changes</div></div>
          </div>
        <//>
      ` : null}

      ${!loading && !idea ? html`
        <${EmptyState}
          title="Idea page not found"
          description="Public idea pages work for anyone with the exact link. Check the URL, or open the ideas page to submit your own."
          icon="search-x"
          action=${html`<${Link} to="/demo/ideas" class="text-[13px] theme-text-primary hover:underline">Open ideas</${Link}>`}
        />
        <${Card} class="space-y-2">
          <div class="text-[13px] text-sand-muted">Requested idea</div>
          <code class="block break-all font-mono text-[13px] text-white">/ideas/id${ref}</code>
        <//>
      ` : null}

      <${Card} class="flex flex-wrap gap-4 text-[13px]">
        <${Link} to="/demo/ideas">All ideas &rarr;</${Link}>
        <${Link} to="/demo/studio" class="text-sand-secondary hover:text-white">Component Studio &rarr;</${Link}>
        <${Link} to="/" class="text-sand-secondary hover:text-white">Overview &rarr;</${Link}>
      <//>
    </div>
  `;
}
