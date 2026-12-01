/* Generate the committed Tailwind stylesheet. This is a development-time
   script only; the deployed pages load assets/tailwind.generated.css. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const bin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');

if (!fs.existsSync(bin)) {
  console.error('Tailwind is not installed. Run npm install first.');
  process.exit(1);
}

execFileSync(bin, [
  '--config', path.join(root, 'tailwind.config.cjs'),
  '--input', path.join(root, 'scripts', 'tailwind.input.css'),
  '--output', path.join(root, 'assets', 'tailwind.generated.css'),
  '--minify'
], { cwd: root, stdio: 'inherit' });

const output = path.join(root, 'assets', 'tailwind.generated.css');
console.log('Wrote ' + path.relative(root, output) + ' (' + Math.round(fs.statSync(output).size / 1024) + ' KB)');
