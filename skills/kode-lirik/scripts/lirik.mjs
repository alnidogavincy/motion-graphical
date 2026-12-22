// Mengambil lirik bertanda waktu dari LRCLIB (gratis, tanpa kunci API).
//   node lirik.mjs "<penyanyi> <judul>" [mulai] [durasi]  -> "detik<TAB>lirik", dihitung dari `mulai`
const [cari, mulai = 0, durasi = 1e9] = process.argv.slice(2);
if (!cari) { console.error('pakai: node lirik.mjs "<penyanyi> <judul>" [mulai] [durasi]'); process.exit(1); }
const res = await fetch('https://lrclib.net/api/search?q=' + encodeURIComponent(cari), { headers: { 'User-Agent': 'kode-lirik' } });
if (!res.ok) { console.error('LRCLIB menjawab ' + res.status); process.exit(1); }
const lagu = (await res.json()).find((x) => x.syncedLyrics);
if (!lagu) { console.error('Tidak ada lirik bertanda waktu untuk: ' + cari); process.exit(1); }
console.error(`${lagu.artistName} - ${lagu.trackName} (${Math.round(lagu.duration)} dtk). Pastikan ini lagu yang dimaksud.`);
for (const l of lagu.syncedLyrics.split('\n')) {
  const m = /^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/.exec(l.trim());
  if (!m || !m[3]) continue;
  const t = +m[1] * 60 + +m[2] - +mulai;
  if (t >= -0.01 && t < +durasi) console.log(`${t.toFixed(2)}\t${m[3]}`);
}
