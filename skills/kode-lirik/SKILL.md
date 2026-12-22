---
name: kode-lirik
description: Membuat video lirik vertikal 9:16 — lirik lagu diketik sebagai baris kode (JavaScript, Python, dll.) di panel editor 3D melengkung, kamera mengikuti ketikan, kata penting terangkat dan menyala, ada saran ketik, daftar pilihan, garis kesalahan, terminal penutup, lima tema warna, dan lirik biasa di bawah yang menyala per kata. Hasilnya HTML yang bisa diputar di browser dan diekspor ke MP4 1080x1920 dengan lagu. Gunakan setiap kali user ingin video lirik, lirik jadi kode, puisi atau kutipan bergaya coding, video untuk lagu di Reels/TikTok/Shorts bergaya programmer, atau menyebut "kode lirik", "video lirik", "lirik coding", "/kode-lirik".
---

# Kode Lirik — lirik lagu jadi kode 9:16

Lagu → potongan & waktu tiap kata → lirik jadi kode → isi `CONFIG` → cek frame → MP4.
**Engine sudah jadi di `assets/template.html`; ubah hanya blok `CONFIG`.**

## Alur kerja

1. **Tentukan potongan.** 15–40 detik, biasanya reff. Minta file audionya bila belum ada; lagu
   dan liriknya harus boleh dipakai user. Tanpa lagu (puisi, kutipan) juga bisa: lewati langkah 2.
   ```
   ffmpeg -ss 62.5 -t 28 -i lagu.mp3 -af "afade=in:d=0.1,afade=out:st=27.5:d=0.5" <judul>/potongan.mp3
   ```
2. **Cari waktu tiap kata.** Ambil lirik dari user, atau dari LRCLIB (periksa versinya sama):
   ```
   node <skill>/scripts/lirik.mjs "<penyanyi> <judul>" 62.5 28 > lirik.txt
   python <skill>/scripts/waktu.py <judul>/potongan.mp3 lirik.txt --bahasa id
   ```
   `waktu.py` mencetak kerangka `baris` lengkap dengan `kata`. Butuh `pip install faster-whisper`
   (mengunduh model saat pertama dipakai; beri tahu user). Kata bertanda "perkiraan" perlu dicek
   dengan mendengarkan. Tanpa Whisper: pakai detik per baris dari `lirik.mjs` dan kosongkan `kata`.
3. **Baca `references/gaya.md`**, lalu ubah tiap baris lirik menjadi satu baris kode.
4. **Buat file:** salin `assets/template.html` ke `<judul>/index.html`, ganti isi `CONFIG`.
5. **Cek frame**, minimal satu per baris dan satu per efek:
   ```
   node <skill>/scripts/render.mjs snap <judul>/index.html <judul>/snaps 1.6 3 6.5 8.4 13.9 19.3
   ```
   Baris berawalan `!` adalah masalah di `CONFIG` (kata tidak cocok, waktu mundur, baris bertumpuk,
   efek salah alamat). Perbaiki semuanya, lalu lihat `sheet.jpg`.
   Pratinjau: buka `index.html`, klik untuk memutar; `?debug=1` (scrub), `?t=5` (beku),
   `?tema=senja` (coba tema).
6. **Ekspor** bila user mau video:
   ```
   node <skill>/scripts/render.mjs mp4 <judul>/index.html <judul>/<judul>.mp4 30 <judul>/potongan.mp3
   ```
   Angka 30 = fps; 60 lebih mulus tetapi dua kali lebih lama. Butuh Playwright + Chrome/Edge.
   Tanpa ffmpeg tetap bisa, tetapi tanpa lagu.

## CONFIG

```js
judul, penyanyi, berkas:"pulang.js", brand, audio:"potongan.mp3",   // audio = untuk pratinjau
teks: true,                      // lirik biasa di bawah layar
tema: "tinta",                   // tinta | senja | hutan | neon | kertas (terang)
warna: { aksen:"#ff0066" },      // opsional, menimpa warna tema
bpm: 90, ketukan: 0, hentak: 1,  // ketukan = detik ketukan pertama; hentak 0 = mati
baris: [{ t, kode, lirik, kata:[...], kamera }],
efek:  [{ jenis, baris, ... }],
akhir: { t, perintah, hasil:["..."], d }
```

**`baris`** — `t` = detik mulai diketik (boleh sedikit sebelum kata pertama). `lirik` = kata yang
dinyanyikan, urut, dan semuanya harus muncul di `kode` dengan urutan yang sama. `kata` = detik
mulai tiap kata. Tanpa `kata`, waktunya dibagi rata; tanpa `lirik`, semua kata selain kata kunci
bahasa dianggap lirik. Baris struktur seperti `}` cukup `{ t, kode }`. Maksimal 34 huruf per baris.
Baris baru tidak boleh mulai sebelum baris lama selesai.

**`kamera`** — `dekat, kiri, kanan, atas, bawah, lebar`. Kosong = bergantian otomatis.

**`efek`** — `baris` dihitung dari 1; `kata` = potongan teks persis di `kode`.

| `jenis` | Parameter | Hasil |
|---|---|---|
| `tekan` | `kata, d` | kata terangkat dan menyala saat dinyanyikan |
| `saran` | `kata` | sisa baris mulai `kata` muncul samar + Tab, lalu terisi saat dinyanyikan |
| `daftar` | `t, sampai, pilihan:[...], pilih` | daftar pilihan di bawah kursor |
| `salah` | `kata, pesan, t, sampai` | garis bergelombang merah + pesan |
| `info` | `kata, teks, t, d` | gelembung penjelas di atas kata |
| `pilih` | `kata, t, d` | kata tersorot |
| `ganti` | `kata, ke, t` | kata dihapus lalu diketik ulang |

**`akhir`** — terminal naik, `perintah` diketik, `hasil` muncul, lalu kamera mundur dan judul tampil.
`d` minimal 3,5.

## Aturan

- Jangan mengubah, menerjemahkan, atau menukar urutan kata yang dinyanyikan.
- Jangan menulis lirik dari ingatan; pakai lirik dari user atau `lirik.mjs`.
- Engine deterministik: jangan pakai `Math.random`/`Date` bila menambah efek.

## Contoh

> `/kode-lirik` lagu.mp3 detik 62–90, tema senja

"hujan turun lagi" → `let hujan = "turun lagi";` · "kota belum tidur" → `while (kota.belumTidur()) {`
