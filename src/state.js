// Saved game progress, kept only in this browser's localStorage.
const KEY = 'little-explorer-world-v1';

const DEFAULTS = () => ({
  version: 1,
  lang: null,          // 'en' | 'ms' (null until first-run setup)
  age: 4,              // 3..6
  sound: true,
  music: true,
  voice: true,
  missionStars: {},    // missionId -> best stars (1..3)
  practiceStars: 0,    // stars from free-play rounds
  badges: [],          // badge ids
  gallery: [],         // [{id, page, fills, date}]
  stats: { abcRounds: 0, mathRounds: 0, correct: 0, missions: 0 },
  celebratedWorlds: [],
});

export const state = {
  data: DEFAULTS(),
  storageOk: true,
  listeners: new Set(),

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const d = DEFAULTS();
        this.data = { ...d, ...parsed, stats: { ...d.stats, ...(parsed.stats || {}) } };
        if (![3, 4, 5, 6].includes(this.data.age)) this.data.age = 4;
        if (!Array.isArray(this.data.gallery)) this.data.gallery = [];
        if (!Array.isArray(this.data.badges)) this.data.badges = [];
      }
      // probe that writing works (fails in some private modes)
      localStorage.setItem(KEY + '-probe', '1');
      localStorage.removeItem(KEY + '-probe');
    } catch (e) {
      console.warn('Saved progress unavailable:', e);
      this.storageOk = false;
    }
  },

  save() {
    if (!this.storageOk) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
      return true;
    } catch (e) {
      console.warn('Could not save progress:', e);
      // Most likely quota: drop oldest artwork and retry once.
      if (this.data.gallery.length > 1) {
        this.data.gallery.shift();
        try { localStorage.setItem(KEY, JSON.stringify(this.data)); return true; } catch { /* ignore */ }
      }
      return false;
    }
  },

  set(patch) {
    Object.assign(this.data, patch);
    this.save();
    this.listeners.forEach((fn) => fn(this.data));
  },

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },

  reset() {
    const keep = { lang: this.data.lang, age: this.data.age, sound: this.data.sound, music: this.data.music, voice: this.data.voice };
    this.data = { ...DEFAULTS(), ...keep };
    this.save();
    this.listeners.forEach((fn) => fn(this.data));
  },

  totalStars() {
    return Object.values(this.data.missionStars).reduce((a, b) => a + b, 0) + this.data.practiceStars;
  },
};
