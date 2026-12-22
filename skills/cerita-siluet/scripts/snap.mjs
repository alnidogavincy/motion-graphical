// Snapshot frame resolusi penuh (1080x1920) di detik tertentu, tanpa dependensi npm.
// Pakai Chrome/Edge headless bawaan sistem.
//   node snap.mjs <file.html> <outDir> 1 4.5 9 13
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [html, outDir = 'snaps', ...times] = process.argv.slice(2);
if (!html) { console.error('pakai: node snap.mjs <file.html> <outDir> <detik...>'); process.exit(1); }
const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);
const chrome = CANDIDATES.find(p => existsSync(p));
if (!chrome) { console.error('Chrome/Edge tidak ditemukan. Set env CHROME=<path>.'); process.exit(1); }
mkdirSync(outDir, { recursive: true });
const base = pathToFileURL(resolve(html)).href;
for (const t of (times.length ? times : ['1', '3', '6', '9'])) {
  const out = resolve(outDir, `t${String(t).replace('.', '_')}.png`);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1080,1920', '--virtual-time-budget=4000', `--screenshot=${out}`, `${base}?render=1&t=${t}`],
    { stdio: 'ignore' });
  console.log('✓', out);
}
