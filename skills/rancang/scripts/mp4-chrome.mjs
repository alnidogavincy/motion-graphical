// Encoder cadangan tanpa ffmpeg: H.264 lewat WebCodecs di Chrome + muxer MP4 minimal (video saja).
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const u16 = n => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const box = (type, ...parts) => { const d = Buffer.concat(parts); return Buffer.concat([u32(d.length + 8), Buffer.from(type), d]); };
const zero = n => Buffer.alloc(n);
const MATRIX = Buffer.concat([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));

export async function startEncoder(page, fps, bitrate = 12e6) {
  await page.evaluate(async ([fps, bitrate]) => {
    const config = { codec: 'avc1.640028', width: 1080, height: 1920, bitrate, framerate: fps, avc: { format: 'avc' } };
    if (!window.VideoEncoder || !(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('Browser ini tidak bisa meng-encode H.264; pasang ffmpeg.');
    const E = window.__enc = { chunks: [], desc: null, err: null, n: 0 };
    E.v = new VideoEncoder({
      output(c, m) { const b = new Uint8Array(c.byteLength); c.copyTo(b); E.chunks.push({ b, key: c.type === 'key', ts: c.timestamp }); if (m?.decoderConfig?.description) E.desc = new Uint8Array(m.decoderConfig.description.slice(0)); },
      error(e) { E.err = e.message; }
    });
    E.v.configure(config);
    window.__b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  }, [fps, bitrate]);
  return {
    add: jpeg => page.evaluate(async ([d, fps]) => {
      const E = window.__enc; if (E.err) throw new Error(E.err);
      const bmp = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + d)).blob());
      // Lewat kanvas RGB dulu: frame langsung dari JPEG terbawa full-range sehingga warnanya jadi terlalu pekat.
      E.cv ??= new OffscreenCanvas(1080, 1920); E.cx ??= E.cv.getContext('2d', { alpha: false }); E.cx.drawImage(bmp, 0, 0);
      const f = new VideoFrame(E.cv, { timestamp: Math.round(E.n * 1e6 / fps), duration: Math.round(1e6 / fps) });
      E.v.encode(f, { keyFrame: E.n % (fps * 2) === 0 }); E.n++; f.close(); bmp.close();
      while (E.v.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 4));
    }, [jpeg.toString('base64'), fps]),
    async finish() {
      const r = await page.evaluate(async () => { const E = window.__enc; await E.v.flush(); if (E.err) throw new Error(E.err);
        return { desc: __b64(E.desc), chunks: E.chunks.map(c => ({ d: __b64(c.b), key: c.key, ts: c.ts })) }; });
      if (r.chunks.some((c, i) => i && c.ts <= r.chunks[i - 1].ts)) throw new Error('Urutan frame dari encoder tidak didukung; pasang ffmpeg.');
      return mux(r.chunks.map(c => ({ data: Buffer.from(c.d, 'base64'), key: c.key })), Buffer.from(r.desc, 'base64'), fps);
    }
  };
}
function mux(S, avcC, fps) {
  const n = S.length, ts = fps * 512, dur = n * 512, W = 1080, H = 1920;
  const ftyp = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41'));
  const moov = off => {
    const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(0xffff), box('avcC', avcC));
    const keys = S.flatMap((s, i) => s.key ? [i + 1] : []);
    const stbl = box('stbl', box('stsd', u32(0), u32(1), avc1), box('stts', u32(0), u32(1), u32(n), u32(512)), box('stss', u32(0), u32(keys.length), ...keys.map(u32)),
      box('stsc', u32(0), u32(1), u32(1), u32(n), u32(1)), box('stsz', u32(0), u32(0), u32(n), ...S.map(s => u32(s.data.length))), box('stco', u32(0), u32(1), u32(off)));
    const minf = box('minf', box('vmhd', u32(1), zero(8)), box('dinf', box('dref', u32(0), u32(1), box('url ', u32(1)))), stbl);
    const mdia = box('mdia', box('mdhd', u32(0), zero(8), u32(ts), u32(dur), u16(0x55c4), u16(0)), box('hdlr', u32(0), u32(0), Buffer.from('vide'), zero(12), Buffer.from('Video\0')), minf);
    const trak = box('trak', box('tkhd', u32(3), zero(8), u32(1), u32(0), u32(dur), zero(8), zero(8), MATRIX, u32(W << 16), u32(H * 65536)), mdia);
    return box('moov', box('mvhd', u32(0), zero(8), u32(ts), u32(dur), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(2)), trak);
  };
  const head = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(head), box('mdat', ...S.map(s => s.data))]);
}
