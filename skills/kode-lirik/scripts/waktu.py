"""Mencari detik mulai tiap kata, lalu mencetak kerangka `baris` untuk CONFIG.

  python waktu.py potongan.mp3 lirik.txt [--model small] [--bahasa id]

lirik.txt: satu baris lirik per baris; keluaran lirik.mjs ("detik<TAB>lirik") juga bisa.
Butuh: pip install faster-whisper (model diunduh saat pertama dipakai).
--kata kata.json memakai hasil lama [[detik, "kata"], ...] tanpa menjalankan Whisper lagi.
"""
import argparse, difflib, json, re

p = argparse.ArgumentParser()
p.add_argument("audio"); p.add_argument("lirik")
p.add_argument("--model", default="small"); p.add_argument("--bahasa"); p.add_argument("--kata")
a = p.parse_args()

rapi = lambda s: re.sub(r"[^\w]", "", s.lower())
baris = [b.split("\t")[-1].strip() for b in open(a.lirik, encoding="utf-8-sig") if b.strip()]
target = [(i, w) for i, b in enumerate(baris) for w in b.split() if rapi(w)]

if a.kata:
    dengar = [(float(t), w) for t, w in json.load(open(a.kata, encoding="utf-8"))]
else:
    from faster_whisper import WhisperModel
    seg, _ = WhisperModel(a.model, compute_type="int8").transcribe(
        a.audio, language=a.bahasa, word_timestamps=True, initial_prompt=" ".join(baris)[:800])
    dengar = [(w.start, w.word) for s in seg for w in s.words]
    json.dump([[round(t, 2), w.strip()] for t, w in dengar], open("kata.json", "w", encoding="utf-8"), ensure_ascii=False)

# Cocokkan kata yang terdengar dengan lirik asli; yang tidak cocok diperkirakan dari tetangganya.
waktu = [None] * len(target)
cocok = difflib.SequenceMatcher(None, [rapi(w) for _, w in target], [rapi(w) for _, w in dengar], autojunk=False)
for m in cocok.get_matching_blocks():
    for k in range(m.size):
        waktu[m.a + k] = dengar[m.b + k][0]
tahu = [i for i, t in enumerate(waktu) if t is not None]
if not tahu:
    raise SystemExit("Tidak ada kata yang cocok. Periksa lirik, potongan audio, atau --bahasa.")
kira = set()
for i in range(len(waktu)):
    if waktu[i] is None:
        kira.add(i)
        kiri = max((k for k in tahu if k < i), default=None); kanan = min((k for k in tahu if k > i), default=None)
        if kiri is None: waktu[i] = max(0, waktu[kanan] - .35 * (kanan - i))
        elif kanan is None: waktu[i] = waktu[kiri] + .35 * (i - kiri)
        else: waktu[i] = waktu[kiri] + (waktu[kanan] - waktu[kiri]) * (i - kiri) / (kanan - kiri)

for n in range(len(baris)):
    idx = [i for i, (b, _) in enumerate(target) if b == n]
    if not idx: continue
    kata = [round(waktu[i], 2) for i in idx]
    ragu = [target[i][1] for i in idx if i in kira]
    print("{ t: %.2f, kode: '', lirik: %s, kata: %s }," % (max(0, kata[0] - .3), json.dumps(" ".join(target[i][1] for i in idx), ensure_ascii=False), kata)
          + ("  // perkiraan: " + ", ".join(ragu) if ragu else ""))
print(f"// {len(tahu)} dari {len(target)} kata cocok dengan audio")
