#!/usr/bin/env node
/* Run the full browser interaction sweep and write ASCII frames for every
   control activation. Usage: node scripts/browser-check.mjs [frames-file] */
import path from 'node:path';

import { runStandaloneBrowserCheck } from '../tests/browser-check.mjs';

const framesPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join('/tmp/opencode', 'sandui-browser-frames.txt');

try {
  const result = await runStandaloneBrowserCheck({
    framesPath,
    onRoute(detail) {
      console.log(detail.route + ' - ' + detail.interactions + ' controls, ' + detail.queue + ' queued');
    }
  });
  console.log('');
  console.log('Routes rendered: ' + result.routesRendered + '/' + result.routes);
  console.log('Controls exercised: ' + result.interactions);
  console.log('Failures: ' + result.failures.length);
  console.log('ASCII frames: ' + result.framesPath);
  if (result.failures.length) {
    result.failures.slice(0, 20).forEach(failure => {
      console.error('FAIL ' + failure.route + ' ' + JSON.stringify(failure.ref || {}) + ' - ' + failure.message);
    });
    process.exitCode = 1;
  }
} catch (err) {
  console.error('Browser check failed: ' + err.message);
  process.exitCode = 1;
}
