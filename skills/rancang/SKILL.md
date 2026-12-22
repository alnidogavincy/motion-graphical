---
name: rancang
description: Membuat video explainer vertikal 9:16 bergaya diorama 3D low-poly — rumah, jalan, got, pipa, sumur, dan tokoh mainan dengan bayangan lembut, area judul krem di atas dengan kata kunci berkotak biru, label penunjuk, panah aliran, dan potongan tanah untuk memperlihatkan isi bawah tanah. Hasilnya HTML yang bisa diputar di browser dan diekspor ke MP4 1080x1920. Gunakan setiap kali user ingin menjelaskan cara kerja, sebab-akibat, atau solusi suatu benda, bangunan, atau sistem (saluran air, septic tank, sumur, banjir, listrik, tata kota, konstruksi), membuat edukasi teknik untuk Reels/TikTok/Shorts, atau menyebut "rancang", "gaya rancang", "explainer 3D", "potongan tanah", "/rancang". Untuk cerita bertokoh lucu pakai kartun-lidi; untuk cerita suasana siluet pakai cerita-siluet.
---

# Rancang — explainer diorama 3D 9:16

Topik → masalah & solusi → susun diorama → isi `CONFIG` → cek frame → MP4.
**Engine sudah jadi di `assets/template.html`; ubah hanya blok `CONFIG`.** Sentuh engine hanya
untuk menambah objek yang memang dibutuhkan.

## Alur kerja

1. **Tangkap topik.** Putuskan sendiri sudut ceritanya: satu pertanyaan sehari-hari, satu
   sebab, satu solusi. Periksa fakta teknisnya; angka atau standar yang tidak pasti jangan
   ditulis, atau tandai ke user.
2. **Tulis naskah** (`captions`), bahasa ngobrol ("kalau kamu…", "makanya…"), ±2,3–2,8 kata
   per detik. Video 12–20 detik = 3–4 bab.
3. **Baca `references/gaya.md`**, lalu tentukan `shots` dan `objects`. Satu bab = satu shot.
4. **Buat file:** salin `assets/template.html` ke `<judul-kebab>/index.html` di folder kerja
   user, ganti isi `CONFIG`.
5. **Cek frame** di awal, tengah, dan akhir tiap shot serta saat tanah terbelah:
   ```
   node <skill>/scripts/render.mjs snap <judul>/index.html <judul>/snaps 0 3.8 8 10 13
   ```
   Lihat `sheet.jpg`: subjek ada di antara judul dan subtitle, label tidak keluar layar atau
   menutupi subjek, panah terbaca arahnya. Perbaiki lalu ulangi.
   Pratinjau: buka `index.html`; tambah `?debug=1` (scrub), `?t=5` (beku), `?loop`.
6. **Ekspor** bila user mau video (±1 menit untuk 15 detik):
   ```
   node <skill>/scripts/render.mjs mp4 <judul>/index.html <judul>/<judul>.mp4 30 [vo.mp3]
   ```
   Butuh Playwright + Chrome/Edge. Tanpa ffmpeg tetap bisa, tetapi tanpa audio.

## CONFIG

Satuan meter: `x` kanan(+), `y` atas(+), `z` ke arah kamera(+); tanah di `y=0`.
Semua `t` dihitung dari awal video; durasi total = jumlah `dur` semua shot.

```js
shots: [{ dur, kicker, judul:"Teks dengan {kata kunci}", catatan, at:[x,y,z], dist, yaw, pitch,
          sambung, potong:{ z, t, dur } }]
objects: [{ type, x, y, z, arah, shot:[1,3], muncul, hilang, utuh, acts:[{ t, dur, ...nilaiBaru }] }]
labels:  [{ t, d, at:[x,y,z], text, dx, dy, color }]      // titik + garis + label
         [{ t, d, dari:[..], ke:[..], text }]             // garis ukuran
captions:[{ t, d, text, per }]
tanah: { lapis:[[warna, kedalamanBawah], ...] }, accent, paper, brand, audio, outro
```

**Kamera** — angka atau `[awal, akhir]` untuk melayang pelan.

| Yang ditampilkan | `dist` | `pitch` |
|---|---|---|
| Rumah utuh + jalan | 46–50 | 22–25 |
| Halaman, tokoh + kejadian | 20–25 | 18–22 |
| Potongan tanah sedalam ±6 m | 27–30 | 10–14 |
| Satu tokoh atau benda | 11–15 | 10–15 |

Lebar yang terlihat ±0,3 × `dist`. Turunkan `at` y untuk menaikkan subjek di layar.
Default-nya potongan langsung; `sambung:true` membuat kamera meluncur dari shot sebelumnya.

**Potongan tanah** — `potong.z` membuang semua yang ada di depan bidang `z` itu, mulai detik `t`.
Letakkan sumur/tangki/pipa tepat di bidang (z sama) supaya bagian dalamnya terlihat. Objek di
depan bidang ikut hilang, kecuali `utuh:true`; `panah` selalu utuh. Letakkan panah sedikit di
depan bidang (z + 0,2).

**`acts`** mengubah nilai secara halus: angka dan warna `#hex` beranimasi, lainnya berganti langsung.
Contoh: `{t:5, h:.34, dur:3}` air naik; `{t:4, color:"#6b4226"}` got jadi keruh; `{t:1, x:6, dur:3}` mobil jalan.
`shot` membatasi objek ke shot tertentu; `muncul`/`hilang` = detik muncul membal/menyusut.

## Objek

| `type` | Parameter |
|---|---|
| `rumah` | `w, d, h, dinding, atap, polos` |
| `kampung` | deretan rumah latar; `z` ≈ −16, `seed` |
| `gedung` | `w, h, d, color` |
| `jalan` | `z, lebar, garis` (memanjang sumbu x, plus trotoar) |
| `got` | `z, color` (warna airnya) |
| `lantai`, `pagar` | `w, d, color` / `w, color` |
| `pohon`, `tiang`, `awan`, `toren` | `s, seed` / `h` / `y` / `tinggi, color` |
| `mobil` | `color`, `arah` (menghadap +x) |
| `hujan` | `w, d, h, n` |
| `air`, `genangan` | `w, h, d, color, alpha` |
| `pipa` | `titik:[[x,y,z],...], r, color, alir:"#hex"` (alir = isi bergerak) |
| `panah` | `titik, color, r, t, dur` (tumbuh mulai detik `t`) |
| `sumur` | `r, dalam, tutup:false` + `airSumur` (`r, y, h`) |
| `tangki` | `y` negatif, `w, h, d, isi:0..1, warnaIsi, sekat, tutup:false` |
| `partikel` | `w, h, d, n, r, color, t, gerak:"naik"/"turun"` (kuman, gas, gelembung) |
| `orang` | lihat di bawah |
| `kotak`, `halus`, `tabung`, `kerucut`, `bola` | bentuk dasar: `w,h,d` atau `r,h`, `color` |

`orang`: `arah` (0 = hadap kamera), `baju, celana, kulit, dalaman(false), panjang, rok, sepatu`,
`rambut`: `pendek, cepol, panjang, kerudung, botak` + `warnaRambut`; `topi:"#hex"` +
`topiJenis`: `topi, helm, peci`; `pose`: `diam, pinggang, tunjuk, lambai, bingung, angkat, pikir, jelas`;
`muka`: `biasa, senyum, sedih, marah, kaget`; `jalan:true` menggerakkan kaki (gerakkan `x` lewat `acts`).

## Menambah objek

Tambah fungsi di `KIT`: `nama(o,t){ box(x,y,z,w,h,d,warna); tube(a,b,r,warna); ball(x,y,z,r,warna) }`.
Koordinat lokal, alas di y=0. Opsi `{k:3}` = air, `{k:2}` = cangkang tipis dua sisi, `{a:.8}` =
transparan. Benda berongga di bawah tanah panggil `hole(rx, rz, dalam, bulat, atas)` supaya
tanahnya berlubang. Jangan pakai `Math.random`/`Date`; pakai `hash(n)` agar render selalu sama.

## Aturan

- Tiru gayanya, bukan isinya: jangan menyalin naskah, judul, tata adegan, atau watermark video lain.
- Tulis `catatan:"ILUSTRASI"` bila skala atau letaknya disederhanakan.
- Jangan memberi petunjuk konstruksi yang menyangkut keselamatan seolah pasti; sarankan tenaga ahli.

## Contoh

> `/rancang` kenapa sumur nggak boleh dekat septic tank

→ 3 bab: RUMAH DI KAMPUNG "Sumur di sebelah {septic tank}?" → MASALAH, `potong`, `tangki` dan
`sumur` sebidang, `partikel` merembes ke sumur → SOLUSI, sumur dijauhkan dengan garis ukuran.
