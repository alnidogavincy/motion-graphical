// Snapshot frame & ekspor MP4 dari index.html (kanvas 1080x1920, deterministik).
//   node render.mjs snap <file.html> <outDir> <detik...>        -> PNG per detik + sheet.jpg
//   node render.mjs mp4  <file.html> <out.mp4> [fps=30] [audio] -> video
// Butuh playwright (global/lokal) + Chrome/Edge sistem.
// Encoder: ffmpeg bila ada; bila tidak, H.264 bawaan Chrome (tanpa audio).
import { spawn, spawnSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startEncoder } from './mp4-chrome.mjs';

const [mode, html, out, ...rest] = process.argv.slice(2);
if (!['snap', 'mp4'].includes(mode) || !html || !out) { console.error('pakai: node render.mjs snap|mp4 <file.html> <out> ...'); process.exit(1); }
const fail = m => { console.error(m); process.exit(1); };
const has = c => spawnSync(c, ['-version'], { stdio: 'ignore' }).status === 0;

function load(name) {
  const roots = [process.cwd()];
  try { roots.push(dirname(execSync('npm root -g').toString().trim())); } catch {}
  for (const r of roots) { try { return createRequire(join(r, 'x.js'))(name); } catch {} }
}
const pw = load('playwright') || load('playwright-core') || fail('Playwright tidak ada. Pasang: npm i -g playwright');
const exe = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(p => existsSync(p));
const browser = await pw.chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [];
async function open() {
  const p = await browser.newPage({ viewport: { width: 540, height: 960 } });
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.warn('[halaman]', m.text()); });
  await p.goto(pathToFileURL(resolve(html)).href + '?render=1', { waitUntil: 'load' });
  await p.waitForFunction('window.__ready === true', null, { timeout: 15000 }).catch(() => fail('Halaman gagal siap: ' + errors.join('; ')));
  return p;
}
// Beberapa halaman merender paralel; urutan frame tetap dijaga.
const pages = await Promise.all(Array.from({ length: Math.max(1, Math.min(4, cpus().length >> 1)) }, open)), page = pages[0];
const dur = await page.evaluate('window.__duration');
for (const m of await page.evaluate('window.__masalah || []')) console.warn('! ' + m);
if (!await page.evaluate(`[...document.fonts].some(f => f.status === 'loaded')`)) console.warn('! Font web tidak termuat (offline?) - memakai font cadangan.');
const grab = async (t, type, p = page) => Buffer.from((await p.evaluate(([t, type]) => { window.__seek(t); return document.getElementById('c').toDataURL(type, .96); }, [t, type])).split(',')[1], 'base64');

if (mode === 'snap') {
  mkdirSync(out, { recursive: true });
  const times = rest.length ? rest.map(Number) : [0, .2, .4, .6, .8, .95].map(k => +(k * dur).toFixed(2));
  await Promise.all(pages.map(async (p, k) => { for (let i = k; i < times.length; i += pages.length) writeFileSync(join(out, `t${String(times[i]).replace('.', '_')}.png`), await grab(times[i], 'image/png', p)); }));
  const sheet = await page.evaluate(ts => { const n = Math.min(6, ts.length), r = Math.ceil(ts.length / n), c = document.createElement('canvas'); c.width = n * 360; c.height = r * 640;
    const x = c.getContext('2d'); ts.forEach((t, i) => { window.__seek(t); x.drawImage(document.getElementById('c'), i % n * 360, Math.floor(i / n) * 640, 360, 640); x.fillStyle = '#f0f'; x.font = '22px sans-serif'; x.fillText(t + 's', i % n * 360 + 6, Math.floor(i / n) * 640 + 24); }); return c.toDataURL('image/jpeg', .9); }, times);
  writeFileSync(join(out, 'sheet.jpg'), Buffer.from(sheet.split(',')[1], 'base64'));
  console.log(`OK ${times.length} frame + sheet.jpg -> ${out} (durasi ${dur.toFixed(2)}s)`);
} else {
  const fps = +(rest[0] || 30), audio = rest[1], total = Math.round(dur * fps), ff = has('ffmpeg');
  if (!ff && audio) fail('Menggabungkan audio butuh ffmpeg. Pasang ffmpeg, atau ekspor tanpa audio.');
  mkdirSync(dirname(resolve(out)), { recursive: true });
  let write, finish;
  if (ff) {
    const enc = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', ...(audio ? ['-i', audio] : []),
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', ...(audio ? ['-c:a', 'aac', '-b:a', '192k', '-t', String(dur)] : []), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => { enc.on('close', r); enc.on('error', e => fail('ffmpeg gagal: ' + e.message)); });
    enc.stdin.on('error', () => {});
    write = async b => { if (enc.exitCode !== null) fail('ffmpeg berhenti dengan error.'); if (!enc.stdin.write(b)) await Promise.race([new Promise(r => enc.stdin.once('drain', r)), done]); };
    finish = async () => { enc.stdin.end(); if (await done !== 0) fail('ffmpeg berhenti dengan error.'); };
  } else {
    const enc = await startEncoder(await open(), fps);
    write = enc.add; finish = async () => writeFileSync(out, await enc.finish());
  }
  const queue = []; let next = 0;
  const push = p => { if (next < total) { const i = next++; queue.push(grab(i / fps, 'image/jpeg', p).then(b => ({ b, p }))); } };
  pages.forEach(push);
  while (queue.length) { const { b, p } = await queue.shift(); push(p); await write(b); }
  await finish();
  console.log(`OK ${out} (${total} frame, ${fps} fps, encoder ${ff ? 'ffmpeg' : 'Chrome, tanpa audio'})`);
}
await browser.close();
if (errors.length) { console.error('Error halaman:', errors.join('; ')); process.exitCode = 1; }
