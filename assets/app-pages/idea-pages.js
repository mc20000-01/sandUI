/* Registry for standalone idea pages served at /ideas/id<idea-id>.
   Only page-local implementations belong here. Shared UI changes wait for
   explicit approval, as described in rules.md.
   Each entry is a loader so a visitor only downloads the demo they open. */

export const IDEA_PAGES = {
  '1795998040912-ihvkdr': () => import('./idea-toolbars.js').then(module => module.IdeaToolbarsPage),
  '1795994180991-7r54os': () => import('./idea-1795994180991-7r54os.js').then(module => module.Idea1795994180991Page),
  '1795996134547-9kqgaj': () => import('./idea-1795996134547-9kqgaj.js').then(module => module.Idea1795996134547Page),
  '1796051910626-4826bf6c': () => import('./idea-1796051910626-4826bf6c.js').then(module => module.Idea1796051910626Page),
  '1796052005550-c50cb44c': () => import('./idea-1796052005550-c50cb44c.js').then(module => module.Idea1796052005550Page)
};

export const IDEA_PAGE_IDS = Object.keys(IDEA_PAGES);

export function hasIdeaPage(id) {
  return Object.prototype.hasOwnProperty.call(IDEA_PAGES, String(id || ''));
}
