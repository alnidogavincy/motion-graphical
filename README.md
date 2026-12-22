<div align="center">

<img src="docs/assets/banner.jpg" alt="Motion Graphic Skills: tulis idenya, AI yang membuat video vertikalnya" width="100%">

**Empat skill untuk membuat video vertikal 1080×1920 lewat AI.**<br>
Anda menulis idenya. AI menyusun naskah, adegan, dan animasinya, lalu mengekspor MP4.

[Lihat hasilnya](#pilih-gayanya) · [Pasang di Claude](#pasang-di-claude-code) · [AI lain](#pasang-di-ai-lain) · [Cara pakai](#cara-pakai) · [Ekspor MP4](#ekspor-ke-mp4)

</div>

---

## Pilih gayanya

<table>
<tr>
<td align="center" width="25%"><img src="docs/assets/cerita-siluet.webp" alt="Animasi siluet rumah panggung saat senja" width="100%"><br><b><a href="#cerita-siluet">cerita-siluet</a></b><br>Cerita suasana, horor, nostalgia</td>
<td align="center" width="25%"><img src="docs/assets/kartun-lidi.webp" alt="Animasi kartun dua tokoh dan bunga tulip" width="100%"><br><b><a href="#kartun-lidi">kartun-lidi</a></b><br>Sejarah, skandal, cerita lucu</td>
<td align="center" width="25%"><img src="docs/assets/rancang.webp" alt="Animasi diorama 3D rumah dan sumur resapan" width="100%"><br><b><a href="#rancang">rancang</a></b><br>Cara kerja, masalah dan solusi</td>
<td align="center" width="25%"><img src="docs/assets/kode-lirik.webp" alt="Animasi lirik lagu yang diketik sebagai kode" width="100%"><br><b><a href="#kode-lirik">kode-lirik</a></b><br>Lirik lagu, puisi, kutipan</td>
</tr>
</table>

| Skill | Ketik | Contoh ide |
|---|---|---|
| **cerita-siluet** | `/cerita-siluet` | Penjaga mushola mendengar azan subuh jam 2 pagi |
| **kartun-lidi** | `/kartun-lidi` | Kisah orang yang menjual Menara Eiffel |
| **rancang** | `/rancang` | Kenapa sumur tidak boleh dekat septic tank |
| **kode-lirik** | `/kode-lirik` | Reff lagu saya detik 62–90, tema senja |

---

## Pasang di Claude Code

Butuh [Git](https://git-scm.com). Perintah ini menyalin keempat skill ke folder skill pribadi, jadi bisa dipakai di semua proyek.

**Windows (PowerShell)**

```powershell
git clone https://github.com/alnidogavincy/motion-graphical.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force motion-graphical\skills\* "$HOME\.claude\skills\"
```

**macOS / Linux**

```bash
git clone https://github.com/alnidogavincy/motion-graphical.git
mkdir -p ~/.claude/skills
cp -R motion-graphical/skills/* ~/.claude/skills/
```

Buka sesi Claude Code baru, lalu ketik `/`. Nama keempat skill akan muncul di daftar.

> Hanya butuh satu? Salin foldernya saja, misalnya `skills/rancang`.

## Pasang di AI lain

Semua skill memakai format terbuka `SKILL.md`. Langkahnya sama seperti di atas; ganti saja folder tujuannya.

| AI | Folder pribadi | Folder di dalam proyek |
|---|---|---|
| **Claude Code** | `~/.claude/skills/` | `.claude/skills/` |
| **Codex** | `~/.agents/skills/` | `.agents/skills/` |
| **Gemini CLI** | `~/.gemini/skills/` | `.gemini/skills/` |
| **Cursor** | – | `.cursor/skills/` atau `.agents/skills/` |
| **GitHub Copilot** | `~/.copilot/skills/` | `.github/skills/` |

Kalau perintah `/nama-skill` tidak dikenali, sebut namanya dalam kalimat: *"Pakai skill rancang untuk menjelaskan…"*

<details>
<summary><b>ChatGPT, Gemini, atau AI lain yang hanya berupa chat di web</b></summary>
<br>

Cara ini berlaku untuk semua skill, karena seluruh animasinya ada dalam satu file HTML.

1. Unggah tiga file dari folder skill: `SKILL.md`, `references/gaya.md`, dan `assets/template.html`.
2. Kirim pesan ini:

   ```text
   Baca SKILL.md dan gaya.md. Buatkan video dengan ide: [TULIS IDE ANDA].
   Tulis hanya blok CONFIG yang baru untuk template.html, lengkap, tanpa mengubah bagian ENGINE.
   ```

3. Salin `template.html` menjadi `index.html`, lalu ganti blok `const CONFIG = { ... };` dengan jawaban AI.
4. Buka `index.html` di Chrome atau Edge.

AI di web tidak bisa mengecek gambarnya sendiri. Kalau ada yang tertutup atau keluar layar, kirim tangkapan layarnya dan minta diperbaiki.

</details>

---

## Cara pakai

Satu kalimat sudah cukup:

```text
/kartun-lidi kisah orang yang menjual Menara Eiffel, 12 detik
```

Makin jelas idenya, makin pas hasilnya:

```text
/rancang
Topik     : kenapa sumur tidak boleh dekat septic tank
Durasi    : 15 detik
Bagian    : masalah, penyebab (pakai potongan tanah), solusi
Watermark : @namaakun
```

AI akan mengerjakan:

1. **Naskah** pendek dan pembagian adegan.
2. **Animasi** dalam satu file `index.html`.
3. **Pengecekan** gambar di beberapa detik, lalu perbaikan.
4. **Ekspor MP4** kalau Anda minta.

Setelah itu tinggal minta perubahan dengan bahasa biasa: *"ganti jadi malam"*, *"tokohnya pakai peci"*, *"zoom terakhir lebih dekat"*.

### Melihat hasil di browser

Buka `index.html`, lalu klik atau tekan spasi untuk memutar.

| Tambahan di alamat | Fungsi |
|---|---|
| `?debug=1` | Menampilkan penggeser waktu |
| `?t=5` | Berhenti di detik ke-5 |
| `?loop` | Memutar berulang |

---

## Detail tiap skill

### cerita-siluet

<img src="docs/assets/cerita-siluet-adegan.webp" alt="Tiga adegan: rumah panggung saat senja, anak berjalan di antara bambu, dan tiba di rumah" width="100%">

Siluet berlapis di depan satu sumber cahaya, kamera pelan, dan subtitle yang menyala kata demi kata.

- **Suasana:** `senja`, `fajar`, `malam`, `hutan`
- **Objek:** rumah panggung, kelapa, bambu, pohon, bukit, tokoh berjalan, kunang-kunang
- [Petunjuk lengkap](skills/cerita-siluet/SKILL.md) · [Panduan gaya](skills/cerita-siluet/references/gaya.md) · [Video contoh](skills/cerita-siluet/contoh/contoh.mp4)

### kartun-lidi

<img src="docs/assets/kartun-lidi-adegan.webp" alt="Tiga adegan: pedagang menawarkan tulip, aula penuh penonton, dan pembeli memegang tulip" width="100%">

Tokoh kepala besar berbadan lidi di panggung 3D, dengan kamera yang mengibas dan judul bergaya stiker.

- **Lokasi:** aula, rumah, jalan
- **Akting:** 10 pose, 8 ekspresi, 11 benda genggam; tokoh bisa berjalan dan berbicara
- **Penampilan:** 7 gaya rambut, 7 topi (termasuk peci dan caping), 4 jenis baju
- [Petunjuk lengkap](skills/kartun-lidi/SKILL.md) · [Panduan gaya](skills/kartun-lidi/references/gaya.md) · [Video contoh](skills/kartun-lidi/contoh/contoh.mp4)

### rancang

<img src="docs/assets/rancang-adegan.webp" alt="Tiga adegan: hujan di halaman rumah, jalan tergenang, dan potongan tanah berisi sumur resapan" width="100%">

Diorama 3D seperti maket. Tanahnya bisa dibelah untuk memperlihatkan pipa, sumur, atau tangki di bawahnya.

- **Objek:** rumah, gedung, jalan, got, pipa, sumur, tangki, toren, mobil, pohon, hujan, genangan, kuman, orang
- **Penjelas:** potongan tanah, panah aliran, label penunjuk, garis ukuran
- [Petunjuk lengkap](skills/rancang/SKILL.md) · [Panduan gaya](skills/rancang/references/gaya.md) · [Video contoh](skills/rancang/contoh/contoh.mp4)

### kode-lirik

<img src="docs/assets/kode-lirik-adegan.webp" alt="Tiga adegan: daftar pilihan saat mengetik, garis kesalahan merah, dan panel penuh dengan judul lagu" width="100%">

Tiap baris lirik diketik sebagai kode, tepat saat dinyanyikan. Kamera mengikuti ketikan, dan lirik biasa tetap tampil di bawah.

- **Tema:** `tinta`, `senja`, `hutan`, `neon`, `kertas`
- **Efek:** kata terangkat, saran ketik, daftar pilihan, garis kesalahan, gelembung info, sorotan, ganti kata
- **Bahasa:** JavaScript, Python, dan sejenisnya
- **Bantuan lagu:** `lirik.mjs` mengambil lirik bertanda waktu; `waktu.py` mencari detik tiap kata (butuh Python + faster-whisper)
- [Petunjuk lengkap](skills/kode-lirik/SKILL.md) · [Panduan gaya](skills/kode-lirik/references/gaya.md) · [Video contoh](skills/kode-lirik/contoh/contoh.mp4)

<img src="docs/assets/kode-lirik-tema.webp" alt="Lima tema: tinta, senja, hutan, neon, kertas" width="100%">

---

## Ekspor ke MP4

Untuk menonton di browser tidak perlu memasang apa pun. Untuk ekspor, pasang:

| Program | Kegunaan | Windows | macOS |
|---|---|---|---|
| [Node.js](https://nodejs.org) | Menjalankan skrip | `winget install OpenJS.NodeJS.LTS` | `brew install node` |
| Playwright | Merender tiap frame | `npm install -g playwright` | `npm install -g playwright` |
| [ffmpeg](https://ffmpeg.org) (Windows ±250 MB) | Menyusun video dan memasukkan suara | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |

Chrome atau Edge juga harus terpasang. Biasanya AI yang menjalankan ekspornya, tetapi bisa juga manual:

```bash
# kartun-lidi, rancang, dan kode-lirik
node skills/rancang/scripts/render.mjs mp4 index.html hasil.mp4 30 suara.mp3

# cerita-siluet
node skills/cerita-siluet/scripts/export-mp4.mjs index.html hasil.mp4 30 suara.mp3
```

`suara.mp3` boleh dihilangkan.

| Skill | Tanpa ffmpeg | Lama ekspor* |
|---|---|---|
| cerita-siluet | Tidak bisa | ±7 menit untuk 15 detik |
| kartun-lidi | Bisa, tanpa suara | ±2 menit untuk 12 detik |
| rancang | Bisa, tanpa suara | ±1 menit untuk 15 detik |
| kode-lirik | Bisa, tanpa suara | ±2,5 menit untuk 20 detik |

<sub>*Diukur di satu laptop Windows; hasil di komputer lain bisa berbeda.</sub>

<details>
<summary><b>Kalau ada masalah</b></summary>
<br>

| Masalah | Solusi |
|---|---|
| Skill tidak muncul | Pastikan letaknya `…/skills/rancang/SKILL.md`, bukan `…/skills/skills/rancang/`. Lalu buka sesi baru. |
| `ffmpeg` tidak dikenali setelah dipasang | Tutup dan buka lagi terminal atau aplikasi AI-nya. |
| Chrome tidak ditemukan | Isi variabel `CHROME` dengan lokasi `chrome.exe`. |
| Huruf terlihat berbeda | Font diambil dari Google Fonts, jadi butuh internet. |

</details>

---

## Isi folder

```text
motion-graphical/
├── docs/assets/              gambar untuk README ini
└── skills/
    ├── cerita-siluet/
    ├── kartun-lidi/
    ├── rancang/
    │   ├── SKILL.md          petunjuk yang dibaca AI
    │   ├── assets/           template animasi
    │   ├── references/       panduan gaya
    │   ├── scripts/          cek gambar dan ekspor MP4
    │   └── contoh/           video contoh
    └── kode-lirik/
```

## Lisensi dan kredit

[MIT](LICENSE) © 2026 [@alnidogavincy](https://github.com/alnidogavincy). Bebas dipakai, diubah, dan dibagikan selama teks lisensinya disertakan. Skill ini dibuat bersama Claude.

Lisensi ini tidak mencakup lagu dan lirik yang Anda pakai. Pastikan Anda berhak memakai lagu, suara, dan gambar yang dimasukkan ke video.
