#!/usr/bin/env node
/* Scaffold a standalone demo page for one idea under review.
   Usage: node scripts/new-idea-demo.js <slug> "Idea Title" */

'use strict';

const fs = require('fs');
const path = require('path');

const slug = process.argv[2] || '';
const title = process.argv.slice(3).join(' ') || 'Untitled Idea';

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Use a lowercase slug with dashes, for example: springy-dock');
  process.exit(1);
}

const template = path.join(__dirname, '..', 'idea-demo.html');
const target = path.join(__dirname, '..', 'idea-demo-' + slug + '.html');

if (fs.existsSync(target)) {
  console.error('That demo already exists: ' + path.basename(target));
  process.exit(1);
}

const source = fs.readFileSync(template, 'utf8')
  .replace(/__IDEA_SLUG__/g, slug)
  .replace(/__IDEA_TITLE__/g, title);

fs.writeFileSync(target, source, 'utf8');
console.log('Created ' + path.basename(target));
console.log('Review it, then ask for yes or no before implementing it everywhere.');
