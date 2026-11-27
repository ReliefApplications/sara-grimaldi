// `npm start`: prepares the content, starts the Angular dev server and
// prepares the content again whenever a file in /content changes, so edits
// show up in the browser on save. `npm start -- --fixtures` also adds the
// test items of tools/fixtures/ (never published).
import { spawn } from 'node:child_process';
import { watch } from 'node:fs';
import { join } from 'node:path';
import { buildContent, fixturesDir } from './build-content.mjs';

const fixtures = process.argv.includes('--fixtures');
const report = () =>
  buildContent({ fixtures }).forEach((message) => console.error(`content problem: ${message}`));
report();

let timer;
const folders = [join(import.meta.dirname, '..', 'content'), ...(fixtures ? [fixturesDir] : [])];
for (const folder of folders) {
  watch(folder, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(report, 200);
  });
}

const args = process.argv.slice(2).filter((arg) => arg !== '--fixtures');
const server = spawn('npx', ['ng', 'serve', ...args], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
server.on('exit', (code) => process.exit(code ?? 0));
