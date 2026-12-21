// Recorded voice narration (ElevenLabs). Each language has one audio "sprite" file holding every clip,
// plus a manifest {clipKey: [startSeconds, durationSeconds]}. Sentences are played as a sequence of clips.
import enManifest from './narration/en.json';
import msManifest from './narration/ms.json';
import enUrl from './narration/en.mp3?url';
import msUrl from './narration/ms.mp3?url';

const SOURCES = {
  en: { manifest: enManifest, url: enUrl },
  ms: { manifest: msManifest, url: msUrl },
};

const buffers = {};   // lang -> AudioBuffer
const loading = {};   // lang -> Promise
let current = null;   // { sources: AudioBufferSourceNode[], resolve }

function toArrayBuffer(url) {
  // The single-file build inlines the audio as a data: URI; decode it directly (no fetch needed).
  if (url.startsWith('data:')) {
    const b64 = url.slice(url.indexOf(',') + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return Promise.resolve(bytes.buffer);
  }
  return fetch(url).then((r) => { if (!r.ok) throw new Error('narration ' + r.status); return r.arrayBuffer(); });
}

/** Start loading a language's recordings (call after the AudioContext exists). */
export function loadNarration(ctx, lang) {
  const src = SOURCES[lang];
  if (!ctx || !src || buffers[lang]) return Promise.resolve(!!buffers[lang]);
  if (!loading[lang]) {
    loading[lang] = toArrayBuffer(src.url)
      .then((ab) => new Promise((res, rej) => {
        // callback form for older Safari
        const p = ctx.decodeAudioData(ab, res, rej);
        if (p && p.then) p.then(res, rej);
      }))
      .then((buf) => { buffers[lang] = buf; return true; })
      .catch((e) => { console.warn('Recorded narration unavailable, using device voice.', e); loading[lang] = null; return false; });
  }
  return loading[lang];
}

export function narrationReady(lang) { return !!buffers[lang]; }

export function hasClips(lang, parts) {
  const m = SOURCES[lang]?.manifest;
  return !!(m && parts && parts.length && parts.every((p) => m[p]));
}

export function stopNarration() {
  if (!current) return;
  const c = current;
  current = null;
  c.sources.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } });
  c.resolve();
}

/** Play clips back to back. Resolves when finished or interrupted. */
export function playClips(ctx, dest, lang, parts, { gap = 0.06, rate = 1 } = {}) {
  stopNarration();
  const buf = buffers[lang];
  const m = SOURCES[lang].manifest;
  return new Promise((resolve) => {
    let t = ctx.currentTime + 0.03;
    const sources = [];
    for (const p of parts) {
      const [start, dur] = m[p];
      const s = ctx.createBufferSource();
      s.buffer = buf;
      s.playbackRate.value = rate;
      s.connect(dest);
      s.start(t, start, dur);
      sources.push(s);
      t += dur / rate + gap;
    }
    const me = { sources, resolve };
    current = me;
    const last = sources[sources.length - 1];
    last.onended = () => { if (current === me) { current = null; resolve(); } };
  });
}
