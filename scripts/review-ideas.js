#!/usr/bin/env node
/* Print submitted user ideas so they can be reviewed one at a time.
   Usage: node scripts/review-ideas.js [--interval SECONDS] */

'use strict';

const BASE = process.env.SANDUI_URL || 'http://localhost:4548';
const flagIndex = process.argv.indexOf('--interval');
const interval = flagIndex >= 0 ? Number(process.argv[flagIndex + 1]) || 300 : 0;

async function showIdeas() {
  try {
    const response = await fetch(BASE + '/api/ideas');
    const data = await response.json();
    const stamp = new Date().toLocaleString();
    console.log('--- Ideas at ' + stamp + ' ---');
    console.log('IP: ' + data.ip + ' | used: ' + data.ideas.length + '/' + data.limit + ' | all submissions: ' + data.totalSubmissions);
    if (!data.ideas.length) {
      console.log('No ideas submitted yet.');
    } else {
      data.ideas.forEach((idea, index) => {
        console.log('\n' + (index + 1) + '. [' + idea.id + '] ' + idea.chars + ' chars');
        console.log(idea.text);
      });
    }
    console.log('');
  } catch (err) {
    console.log('Could not reach the ideas API at ' + BASE + ': ' + err.message);
  }
}

showIdeas();
if (interval > 0) {
  console.log('Refreshing every ' + interval + ' seconds. Press Ctrl+C to stop.');
  setInterval(showIdeas, interval * 1000);
}
