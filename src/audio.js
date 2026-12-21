// Sound: speech narration (Web Speech API), synthesized sound effects and background music (Web Audio).
import { state } from './state.js';
import { lang } from './i18n.js';
import { loadNarration, narrationReady, hasClips, playClips, stopNarration } from './narration.js';

let ctx = null;
let master = null;
let musicGain = null;
let sfxGain = null;
let voiceGain = null;
let musicTimer = null;
let musicStep = 0;
let nextNoteTime = 0;

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(master);
    voiceGain = ctx.createGain();
    voiceGain.gain.value = 1.0;
    voiceGain.connect(master);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.12;
    musicGain.connect(master);
  } catch (e) {
    console.warn('Web Audio unavailable', e);
    ctx = null;
  }
  return ctx;
}

/** Must be called from a user gesture (browser autoplay rules). */
export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  if (state.data.music) startMusic();
  if (c) loadNarration(c, lang());
  // Warm up speech voices list.
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
}

function tone(freq, start, dur, { type = 'sine', vol = 0.5, dest = sfxGain, attack = 0.01, slideTo = null } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(dest);
  o.start(start);
  o.stop(start + dur + 0.05);
}

export const sfx = {
  play(name) {
    if (!state.data.sound) return;
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const t = c.currentTime + 0.01;
    switch (name) {
      case 'tap': tone(660, t, 0.12, { type: 'triangle', vol: 0.35, slideTo: 990 }); break;
      case 'pop': tone(400, t, 0.1, { type: 'sine', vol: 0.4, slideTo: 1200 }); break;
      case 'count': tone(880, t, 0.15, { type: 'triangle', vol: 0.3 }); break;
      case 'correct':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.25, { type: 'triangle', vol: 0.35 }));
        break;
      case 'gentle': // soft, friendly "hmm" for a wrong answer, never harsh
        tone(392, t, 0.18, { type: 'sine', vol: 0.25 });
        tone(330, t + 0.16, 0.25, { type: 'sine', vol: 0.22 });
        break;
      case 'star':
        tone(1319, t, 0.3, { type: 'sine', vol: 0.3 });
        tone(1760, t + 0.07, 0.35, { type: 'sine', vol: 0.25 });
        break;
      case 'fanfare':
        [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) =>
          tone(f, t + [0, 0.12, 0.24, 0.36, 0.56, 0.68, 0.84][i], i === 6 ? 0.6 : 0.18, { type: 'square', vol: 0.15 }));
        [262, 330, 392].forEach((f) => tone(f, t + 0.84, 0.7, { type: 'triangle', vol: 0.15 }));
        break;
      case 'whoosh': tone(300, t, 0.3, { type: 'sine', vol: 0.2, slideTo: 1400 }); break;
      case 'splash': tone(1200, t, 0.15, { type: 'sine', vol: 0.2, slideTo: 300 }); break;
      default: break;
    }
  },
};

// ---------- Background music: a gentle looping tune in C major pentatonic ----------
const MELODY = [ // [semitones from C5 or null(rest), beats]
  [0, 1], [4, 1], [7, 1], [9, 1], [7, 2], [4, 2],
  [2, 1], [4, 1], [7, 1], [4, 1], [2, 2], [0, 2],
  [0, 1], [4, 1], [7, 1], [12, 1], [9, 2], [7, 2],
  [4, 1], [7, 1], [9, 1], [7, 1], [4, 1], [2, 1], [0, 2],
];
const BASS = [0, 0, -5, -5, -3, -3, -5, -5]; // per 2 beats, from C3
const BEAT = 0.42;

function midiFreq(semisFromC5) { return 523.25 * Math.pow(2, semisFromC5 / 12); }

function scheduleMusic() {
  if (!ctx || !state.data.music) return;
  while (nextNoteTime < ctx.currentTime + 0.6) {
    const [n, beats] = MELODY[musicStep % MELODY.length];
    const dur = beats * BEAT;
    if (n !== null) tone(midiFreq(n), nextNoteTime, dur * 0.9, { type: 'triangle', vol: 0.5, dest: musicGain, attack: 0.02 });
    // bass on each note start (simple)
    const bassIdx = Math.floor(musicStep / 3) % BASS.length;
    if (musicStep % 3 === 0) tone(130.81 * Math.pow(2, BASS[bassIdx] / 12), nextNoteTime, BEAT * 1.8, { type: 'sine', vol: 0.6, dest: musicGain, attack: 0.03 });
    nextNoteTime += dur;
    musicStep++;
  }
}

export function startMusic() {
  const c = ensureCtx();
  if (!c || musicTimer) return;
  nextNoteTime = c.currentTime + 0.1;
  musicTimer = setInterval(scheduleMusic, 150);
}
export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
export function setMusic(on) {
  state.set({ music: on });
  if (on) startMusic(); else stopMusic();
}
/** Duck the music under speech. */
function duck(on) {
  if (!musicGain || !ctx) return;
  musicGain.gain.cancelScheduledValues(ctx.currentTime);
  musicGain.gain.linearRampToValueAtTime(on ? 0.04 : 0.12, ctx.currentTime + 0.2);
}

// ---------- Speech narration ----------
let voiceCache = { en: null, ms: null, msFallback: false };
function pickVoice(l) {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const by = (re) => voices.filter((v) => re.test(v.lang.replace('_', '-')));
  if (l === 'ms') {
    let list = by(/^ms/i);
    voiceCache.msFallback = false;
    if (!list.length) { list = by(/^id/i); voiceCache.msFallback = true; }
    if (!list.length) return null;
    return list.find((v) => /female|wanita|siti|amira|damayanti/i.test(v.name)) || list[0];
  }
  const list = by(/^en/i);
  // prefer friendly sounding voices if available
  return list.find((v) => /samantha|karen|female|zira|aria|jenny|google us english/i.test(v.name))
    || list.find((v) => /en-(US|GB|AU)/i.test(v.lang)) || list[0] || null;
}
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => { voiceCache = { en: null, ms: null, msFallback: false }; };
}

export function hasMalayVoice() {
  if (!('speechSynthesis' in window)) return false;
  return window.speechSynthesis.getVoices().some((v) => /^ms/i.test(v.lang));
}

// Load the other language's recordings when the language changes.
let lastLang = null;
state.onChange((d) => { if (ctx && d.lang && d.lang !== lastLang) { lastLang = d.lang; loadNarration(ctx, d.lang); } });

function toUtterance(x) {
  if (!x) return { text: '', parts: null };
  if (typeof x === 'string') return { text: x, parts: null };
  return x;
}

/**
 * Speak an utterance ({text, parts}) or plain text in the current language.
 * Uses the recorded ElevenLabs voice when every clip exists, otherwise the device's speech voice.
 * Returns a promise that resolves when done (or at once if the voice is off).
 */
export async function speak(x, { l = lang(), rate = 0.92, pitch = 1.15, interrupt = true } = {}) {
  const ut = toUtterance(x);
  if (!state.data.voice || (!ut.text && !ut.parts)) return;
  if (ctx && ut.parts && hasClips(l, ut.parts)) {
    if (!narrationReady(l)) {
      // recordings still decoding: wait a moment rather than switching voices mid-game
      await Promise.race([loadNarration(ctx, l), new Promise((r) => setTimeout(r, 2500))]);
    }
    if (narrationReady(l)) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      duck(true);
      await playClips(ctx, voiceGain, l, ut.parts);
      duck(false);
      return;
    }
  }
  return speakTts(ut.text, { l, rate, pitch, interrupt });
}

function speakTts(text, { l, rate, pitch, interrupt }) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window) || !text) { resolve(); return; }
    try {
      stopNarration();
      const synth = window.speechSynthesis;
      if (interrupt) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (!voiceCache[l]) voiceCache[l] = pickVoice(l);
      if (voiceCache[l]) u.voice = voiceCache[l];
      u.lang = l === 'ms' ? (voiceCache[l] ? voiceCache[l].lang : 'ms-MY') : 'en-US';
      u.rate = rate;
      u.pitch = pitch;
      let done = false;
      const finish = () => { if (!done) { done = true; duck(false); resolve(); } };
      u.onend = finish;
      u.onerror = finish;
      // Safety net: some browsers never fire onend.
      setTimeout(finish, Math.min(12000, 1500 + text.length * 90));
      duck(true);
      synth.speak(u);
    } catch (e) {
      console.warn('speech failed', e);
      resolve();
    }
  });
}

export function stopSpeech() {
  stopNarration();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
