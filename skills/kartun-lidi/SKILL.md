---
name: kartun-lidi
description: Membuat video cerita vertikal 9:16 bergaya "kartun lidi" — tokoh 2D kepala besar, tangan-kaki tipis seperti lidi, garis tepi navy tebal, berdiri di panggung 3D dengan kamera mengorbit, kibasan kamera ber-motion-blur, judul stiker kuning, subtitle dua kata dengan kata aktif kuning, dan punch-in dengan garis kejut plus stempel di akhir. Hasilnya HTML yang bisa diputar di browser dan diekspor ke MP4 1080x1920. Gunakan setiap kali user memberi ide, fakta sejarah, skandal, berita, atau naskah pendek untuk dijadikan video kartun, explainer lucu, animasi stickman/lidi, video sejarah Reels/TikTok/Shorts, atau menyebut "kartun lidi", "gaya lidi", "LIDI", "/kartun-lidi". Untuk cerita suasana siluet senja pakai cerita-siluet.
---

# Kartun Lidi — cerita kartun 9:16 di panggung 3D

Ide → naskah pendek → adegan & akting → isi `CONFIG` → cek frame → MP4.
**Engine sudah jadi di `assets/template.html`; ubah hanya blok `CONFIG`.** Sentuh engine
hanya untuk menambah aset yang memang dibutuhkan cerita.

## Alur kerja

1. **Tangkap ide.** Dari satu kalimat user, putuskan sendiri sisanya: judul, tahun/tempat,
   2 tokoh utama, benda kunci, durasi (default 10–15 detik). Untuk cerita nyata, pakai
   hanya fakta yang yakin benar; tandai ke user bila ada yang perlu dicek.
2. **Tulis naskah** (`captions`), 4–6 kalimat sangat pendek: tempat & waktu → kejadian
   aneh → skala → akibat → pukulan akhir. Kira-kira 2,2–2,8 kata per detik.
3. **Baca `references/gaya.md`**, lalu susun `scenes` dan `shots`.
4. **Buat file:** salin `assets/template.html` ke `<judul-kebab>/index.html` di folder kerja
   user, ganti isi `CONFIG`.
5. **Cek frame** — ambil tengah tiap shot, saat pergantian shot, dan punch-in:
   ```
   node <skill>/scripts/render.mjs snap <judul>/index.html <judul>/snaps 1 3.4 5 8 10.5
   ```
   Lihat `sheet.jpg`. Pastikan: wajah tidak tertutup judul/subtitle/stempel, benda kunci
   masuk frame, tokoh tidak bertumpuk, ekspresi cocok dengan kata. Perbaiki lalu ulangi.
   Pratinjau: buka `index.html`; tambah `?debug=1` (scrub), `?t=5` (beku), `?loop`.
6. **Ekspor** bila user mau video (±2 menit untuk 12 detik; jalankan di background):
   ```
   node <skill>/scripts/render.mjs mp4 <judul>/index.html <judul>/<judul>.mp4 30 [vo.mp3]
   ```
   Butuh Playwright + Chrome/Edge. Tanpa ffmpeg tetap bisa, tetapi tanpa audio.

## CONFIG

```js
title:  { small, big, sub, t, end, subEnd }   // stiker judul; null = tanpa judul
brand, audio, whip: .42, outro: .7
scenes: { namaScene: { set, colors, decor:[], crowd, props:[], actors:[] } }
shots:  [{ scene, dur, at:[x,y], dist, yaw, pitch, garis }]
captions: [{ t, d, text, per }]               // per = kata per potongan, default 2
labels: [{ t, d, text, y, rot, color }]       // stempel
```

Total durasi = jumlah `dur` semua shot. Waktu di `acts`, `captions`, `labels` dihitung
**dari awal video**, jadi kalau `dur` diubah, sesuaikan juga waktu-waktu itu.
Dunia: `x` kiri(−)/kanan(+), `z` belakang(−)/depan(+), tokoh ±3 satuan.

**Kamera.** Nilai boleh angka atau `[awal, akhir]` untuk gerak pelan. `at` = titik bidik.

| Ukuran shot | `dist` | `at` y |
|---|---|---|
| Lebar / ramai | 11–12 | 2.6 |
| Dua tokoh (x ±1.05) | 8–8.6 | 2.15 |
| Satu tokoh | 6.7–7.2 | 2.1 |
| Punch-in | 5.2–5.5 | 2.3 |

`yaw` aman −30…30. `garis:true` = garis kejut + guncangan; simpan untuk satu momen puncak.
Shot ke scene berbeda otomatis disambung kibasan kamera.

**Set:** `aula` (kolom, bangku bertingkat, penonton), `rumah` (wallpaper, panel kayu),
`jalan` (deretan rumah, langit). Warna lewat `colors`: `wall, pattern, wood, floor, rug,
rug2, column`; untuk `jalan`: `sky, floor, houses:[]`. Beri tiap cerita palet sendiri.

- `decor` (di dinding; `x, y, w, h`): `bendera` (`colors`, `arah:"tegak"|"datar"`),
  `jendela`, `lukisan`, `papan` (`text`), `jam`. Jangan di y 4.8–6 bila tertutup judul.
- `props` (di lantai; `x, z, s`): `meja, peti, podium, papan` (`text`), atau benda genggam apa pun + `y`.
- `crowd` (hanya `aula`): `{ face, hold, gap, acts:[{t, face}] }`.

**Tokoh** (`actors`): `id, x, z, facing(1 kanan / -1 kiri), size, skin, color, accent, legColor`

| Bagian | Pilihan |
|---|---|
| `body` | `jas`, `kemeja`, `gaun`, `sarung` |
| `hair` + `hairColor` | `pendek`, `belah`, `botak`, `panjang`, `sanggul`, `keriting`, `kerudung` |
| `hat` + `hatColor` | `tinggi`, `lebar`, `peci`, `caping`, `topi`, `helm`, `mahkota` |
| lain | `kumis:true`, `kacamata:true` |

**Akting** (`acts:[{t, ...}]`, nilai bertahan sampai diganti):

- `pose`: `diam, beri, pegang, pinggang, tunjuk, angkat, pikir, kaget, silang, pidato`
- `face`: `normal, senang, licik, marah, cemas, sedih, kaget, malu`
- `hold`: `tulip, tulipLayu, uang, surat, kertas, koin, kantong, hp, buku, gelas, kaca`, `null` = lepas
- `talk:true` mulut bergerak; `x` baru = berjalan ke sana (`move` = lama jalan); `facing`

Serah-terima benda: di `t` yang sama, pemberi `hold:null`, penerima `pose:"pegang", hold:…`.

## Menambah aset

- Benda genggam: fungsi di `PROPS`, gambar di sekitar (0,0) = telapak tangan, ukuran ±60 px,
  akhiri tiap bentuk dengan `ink(warna)` supaya garis tepinya seragam.
- Topi: `case` di `hat()`; (0,0) = pusat kepala, puncak kepala y ≈ −51.
- Set/hiasan: pakai `box`, `poly`, `planks`, `wallpaper` (koordinat dunia 3D).
- Jangan pakai `Math.random`/`Date`; pakai `hash(n)` supaya hasil render selalu sama.

## Aturan

- Tiru gayanya, bukan isinya: jangan menyalin tokoh, naskah, judul, atau watermark video lain.
- Jangan menggambar orang nyata yang masih hidup sebagai pelaku kejahatan tanpa fakta yang jelas.
- Satu benda kunci per cerita, muncul di shot pertama dan berubah di shot terakhir.

## Contoh

> `/kartun-lidi` kisah orang yang menjual Menara Eiffel, 12 detik

→ scene `jalan` lalu `rumah`, penipu ber-`hat:"tinggi"` dengan `surat`, korban membawa `uang`,
punch-in korban `kaget`, stempel "KENA TIPU"; kirim `sheet.jpg`, lalu ekspor MP4.
