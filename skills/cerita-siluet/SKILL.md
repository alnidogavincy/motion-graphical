---
name: cerita-siluet
description: Membuat video cerita (storytelling) vertikal 9:16 bergaya siluet sinematik — langit senja bergradasi dengan satu sumber cahaya, lapisan siluet berparallax (rumah panggung, kelapa, bambu, tokoh berjalan), jendela menyala, subtitle karaoke per kata, judul serif kecil di atas, crossfade antar adegan, fade ke hitam — sebagai HTML yang bisa diputar di browser dan diekspor ke MP4 1080x1920. Gunakan setiap kali user memberi ide cerita / naskah pendek dan ingin dijadikan video siluet, motion story, video cerita Reels/TikTok/Shorts bergaya ilustrasi siluet, cerita horor/nostalgia kampung, dongeng, atau menyebut "cerita siluet", "gaya siluet senja", "seperti referensi kampung nenek", "/cerita-siluet".
---

# Cerita Siluet — video cerita 9:16 bergaya siluet senja

Ide cerita → naskah pendek → storyboard adegan → isi `CONFIG` di template →
cek frame → ekspor MP4. **Engine-nya sudah jadi di `assets/template.html`; yang
diubah hanya blok `CONFIG`.** Jangan menulis ulang engine kecuali user minta
aset/efek baru.

## Alur kerja

1. **Tangkap ide.** Bila user hanya memberi satu kalimat, putuskan sendiri sisanya
   (jangan banyak bertanya): judul seri, bagian ke berapa, nada (`tone`), durasi
   (default 12–20 detik per bagian), nama tokoh. Tanyakan hanya bila ada voice-over
   yang harus disinkronkan.
2. **Tulis naskah** → `captions`. Aturan:
   - 1 caption = 1 frasa 3–7 kata, maks ±40 karakter (muat 1–2 baris).
   - Bahasa tutur, kalimat dipotong di jeda alami ("kalau ada yang memanggil namamu" /
     "malam-malam..." / "jangan langsung menyahut").
   - Kalimat pembuka menetapkan tempat; penutup menggantung (hook ke bagian berikut).
   - Biarkan `t`/`d` kosong → waktunya dibagi otomatis menurut jumlah kata.
     Isi `t`/`d` manual hanya untuk sinkron VO.
3. **Storyboard** → `scenes`. 1 adegan ≈ 2 caption ≈ 4–6 detik. Pola yang terbukti:
   - Adegan 1 *establishing*: subjek utama (rumah) di tengah, sepertiga bawah langit,
     matahari tepat di belakangnya; elemen besar di tepi kiri/kanan sebagai bingkai.
   - Adegan 2 *tokoh*: tokoh berjalan melintas, bambu/batang di depan untuk parallax.
   - Adegan 3 *kedatangan/ketegangan*: subjek dari adegan 1 dilihat lebih dekat
     (skala besar, terpotong di tepi), tokoh mendekat. Boleh ganti `tone` per adegan
     (senja → malam) untuk menandai waktu berlalu.
   Rincian aturan visual & timing ada di `references/gaya.md` — baca sebelum menyusun.
4. **Buat file.** Salin `assets/template.html` ke folder kerja user
   (mis. `<judul-kebab>/index.html`), lalu edit hanya `CONFIG`.
5. **Verifikasi** dengan snapshot frame resolusi penuh (Chrome/Edge headless, tanpa npm):
   ```
   node <skill>/scripts/snap.mjs <judul>/index.html <judul>/snaps 1 4 7 10 13
   ```
   Lihat PNG-nya. Cek: subjek tidak tertutup caption/judul, caption tidak lebih dari 2
   baris, tokoh tidak keluar layar, siluet terbaca (cukup kontras dengan langit).
   Pratinjau interaktif: buka `index.html?debug=1` (scrub bar), `?t=5` (bekukan di detik 5),
   `?loop`. Klik/spasi = play/pause.
6. **Ekspor MP4** (opsional, bila user minta video):
   ```
   node <skill>/scripts/export-mp4.mjs <judul>/index.html <judul>/<judul>.mp4 30 [audio.mp3]
   ```
   Butuh ffmpeg + `playwright` atau `puppeteer` (lokal atau global). Render
   frame-demi-frame: ±0,5–1 detik per frame, jadi video 15 detik ≈ 5–7 menit —
   jalankan di background dan beri tahu user.

## Isi CONFIG

```js
header: "Judul Seri · Bagian 1 dari 3",  // teks kecil serif di atas; "" untuk sembunyi
brand: "",            // watermark kanan bawah milik user (jangan pakai merek orang lain)
tone: "senja",        // senja | fajar | malam | hutan   (scene.tone menimpa per adegan)
transition: 1.0, intro: .8, outro: 1.4, audio: "",
scenes: [{ dur, sun:[x,y], cam:{zoom:[a,b], pan:[a,b], panY:[a,b]}, tone?, layers:[{depth, items:[...]}] }],
captions: [{ text, t?, d? }]
```

Koordinat adegan: lebar 1080 × tinggi 1320, garis tanah `y = 1250`. `depth` 0 = jauh
(warna kabut), 1 = dekat (hitam pekat); depth juga menentukan kekuatan parallax.

| Aset `type` | Parameter | Catatan |
|---|---|---|
| `hills` | `amp, seed, y` | bukit jauh, taruh di depth ≤ .15 |
| `hut` | `x, s(.15–.3), lit` | rumah kecil di kejauhan, jendela mungil menyala |
| `house` | `x, s(.8–1.7), glow` | rumah panggung atap silang, 2 jendela menyala + tangga |
| `palm` | `x, h, lean, seed, crown:false` | kelapa; `crown:false` = hanya batang (pembingkai) |
| `bamboo` | `x, h, n, spread, seed` | rumpun bambu bergoyang |
| `tree` | `x, h, seed` | pohon rindang |
| `walker` | `x0, x1, s(1.3–1.8), speed` | tokoh berjalan + ransel; `x1<x0` = jalan ke kiri |
| `ground` | `y` | tanah + rumput, wajib di layer depth 1 |
| `dust` | `n, seed` | debu/kunang-kunang melayang |

**Aset baru** (masjid, perahu, sumur, pocong, motor, dsb.): tambahkan fungsi di objek
`ASSETS` dengan tanda tangan `(o, color, tone, uid) => stringSVG`, isi dengan
warna `color` saja (siluet satu warna), cahaya pakai `tone.glow`. Animasi gratis
lewat atribut: `data-sway="amp,speed,phase,ox,oy"` (goyang), `data-flicker` (cahaya
berkedip). Jaga tetap prosedural & deterministik (pakai `rng(seed)`, bukan `Math.random`).

## Hukum gaya (jangan dilanggar)

- Siluet **satu warna per kedalaman**, tanpa detail interior, tanpa outline.
- **Satu sumber cahaya** (matahari/bulan) di belakang subjek; warna hangat di siluet
  hanya dari jendela/lampu.
- Kamera **lambat**: zoom total ≤ 8% per adegan, pan ≤ 30px. Tanpa bounce, tanpa
  shake, tanpa cut keras — antar adegan selalu crossfade.
- Subtitle selalu di pita hitam bawah, putih, kata yang belum terbaca abu-abu.
- Mulai dari hitam, akhiri ke hitam.
- Ini gaya, bukan salinan: jangan meniru judul, naskah, tokoh, atau watermark dari
  video referensi orang lain.

## Contoh pemanggilan

> `/cerita-siluet` Cerita horor: penjaga mushola di desa yang dengar azan subuh jam 2 pagi. 3 bagian, ini bagian 1, nuansa malam.

→ tone `malam`, header "Azan Jam Dua · Bagian 1 dari 3", ±6 caption, 3 adegan, simpan
di `azan-jam-dua/index.html`, kirim snapshot, tawarkan ekspor MP4.
