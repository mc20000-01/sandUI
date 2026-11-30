#!/usr/bin/env node
/* Scaffold a standalone SPA page for one idea under review.
   Usage: node scripts/new-idea-demo.js <idea-id> "Idea Title"
   The page is served at /ideas/id<idea-id> and is registered in idea-pages.js. */

'use strict';

const fs = require('fs');
const path = require('path');

const ideaId = String(process.argv[2] || '').trim();
const title = process.argv.slice(3).join(' ') || 'Untitled Idea';

if (!/^\d{10,16}(?:-[a-z0-9]{4,12})?$/i.test(ideaId)) {
  console.error('Use the idea id shown by scripts/review-ideas.js, e.g. 1796051910626-4826bf6c');
  process.exit(1);
}

const componentName = 'Idea' + ideaId.split('-')[0] + 'Page';
const template = path.join(__dirname, 'templates', 'idea-page.js.tpl');
const target = path.join(__dirname, '..', 'assets', 'app-pages', 'idea-' + ideaId + '.js');
const registry = path.join(__dirname, '..', 'assets', 'app-pages', 'idea-pages.js');

if (fs.existsSync(target)) {
  console.error('That idea page already exists: ' + path.basename(target));
  process.exit(1);
}

const source = fs.readFileSync(template, 'utf8')
  .replace(/__COMPONENT_NAME__/g, componentName)
  .replace(/__IDEA_ID__/g, ideaId)
  .replace(/__IDEA_TITLE__/g, JSON.stringify(title));

fs.writeFileSync(target, source, 'utf8');

let registrySource = fs.readFileSync(registry, 'utf8');
const importLine = "import { " + componentName + " } from './idea-" + ideaId + ".js';";
if (!registrySource.includes(importLine)) {
  if (!registrySource.includes('/* IDEA_IMPORTS */')) throw new Error('Idea registry import marker is missing');
  registrySource = registrySource.replace('/* IDEA_IMPORTS */', '/* IDEA_IMPORTS */\n' + importLine);
}
const entryLine = '  ' + JSON.stringify(ideaId) + ': ' + componentName + ',';
if (!registrySource.includes(entryLine)) {
  if (!registrySource.includes('export const IDEA_PAGES = {')) throw new Error('Idea registry map is missing');
  registrySource = registrySource.replace('export const IDEA_PAGES = {', 'export const IDEA_PAGES = {\n' + entryLine);
}
fs.writeFileSync(registry, registrySource, 'utf8');

console.log('Created assets/app-pages/idea-' + ideaId + '.js');
console.log('Registered /ideas/id' + ideaId);
console.log('Review the page, then ask for yes or no before changing shared UI.');
