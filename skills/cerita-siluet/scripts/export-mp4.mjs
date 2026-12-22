// Render template.html frame-demi-frame (tanpa drop frame) lalu jadikan MP4 1080x1920.
//   node export-mp4.mjs <file.html> <out.mp4> [fps=30] [audio.mp3]
// Butuh: ffmpeg di PATH + playwright ATAU puppeteer (lokal/global). Browser memakai Chrome/Edge sistem.
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [html, out = 'video.mp4', fpsArg = '30', audio] = process.argv.slice(2);
if (!html) { console.error('pakai: node export-mp4.mjs <file.html> <out.mp4> [fps] [audio]'); process.exit(1); }
const fps = +fpsArg;

function load(name) {
  const roots = [process.cwd()];
  try { roots.push(execSync('npm root -g').toString().trim()); } catch {}
  for (const r of roots) { try { return createRequire(join(r, 'x.js'))(name); } catch {} }
  for (const r of roots) { try { return createRequire(join(r, 'node_modules', 'x.js'))(name); } catch {} }
  return null;
}
const chrome = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(p => existsSync(p));

let browser, page;
const pw = load('playwright') || load('playwright-core');
if (pw) {
  browser = await pw.chromium.launch(chrome ? { executablePath: chrome } : {});
  page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
} else {
  const pp = load('puppeteer') || load('puppeteer-core');
  if (!pp) { console.error('Pasang salah satu: npm i -g playwright   atau   npm i puppeteer'); process.exit(1); }
  browser = await pp.launch({ executablePath: chrome, defaultViewport: { width: 1080, height: 1920 } });
  page = await browser.newPage();
}
await page.goto(pathToFileURL(resolve(html)).href + '?render=1', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', null, { timeout: 15000 }).catch(() => {});
const dur = await page.evaluate('window.__duration');
const total = Math.ceil(dur * fps);

const args = ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-'];
if (audio) args.push('-i', audio, '-shortest');
args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', '-movflags', '+faststart');
if (audio) args.push('-c:a', 'aac', '-b:a', '192k');
args.push(out);
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] });

for (let i = 0; i < total; i++) {
  await page.evaluate(t => window.__seek(t), i / fps);
  const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920 } });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % fps === 0) process.stdout.write(`\r${(i / fps).toFixed(0)}s / ${dur.toFixed(1)}s`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.log(`\n✓ ${out}  (${total} frame, ${fps} fps)`);
