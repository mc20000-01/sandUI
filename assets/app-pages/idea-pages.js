/* Registry for standalone idea pages served at /ideas/id<idea-id>.
   Only page-local implementations belong here. Shared UI changes wait for
   explicit approval, as described in rules.md. */
/* IDEA_IMPORTS */
import { IdeaToolbarsPage } from './idea-toolbars.js';
import { Idea1795994180991Page } from './idea-1795994180991-7r54os.js';
import { Idea1795996134547Page } from './idea-1795996134547-9kqgaj.js';
import { Idea1796051910626Page } from './idea-1796051910626-4826bf6c.js';
import { Idea1796052005550Page } from './idea-1796052005550-c50cb44c.js';

export const IDEA_PAGES = {
  '1795998040912-ihvkdr': IdeaToolbarsPage,
  '1795994180991-7r54os': Idea1795994180991Page,
  '1795996134547-9kqgaj': Idea1795996134547Page,
  '1796051910626-4826bf6c': Idea1796051910626Page,
  '1796052005550-c50cb44c': Idea1796052005550Page
};

export const IDEA_PAGE_IDS = Object.keys(IDEA_PAGES);

export function hasIdeaPage(id) {
  return Object.prototype.hasOwnProperty.call(IDEA_PAGES, String(id || ''));
}
