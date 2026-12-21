// Builds the ElevenLabs recording script from the game's own text, so clip keys always match.
// Usage: node scripts/narration-script.mjs   -> writes scripts/narration/<lang>-<batch>.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { STRINGS, COLORS, SHAPES, COUNT_THINGS, NUMBER_WORDS, clipKey, splitTemplate, letterSpeech } from '../src/i18n.js';
import { state } from '../src/state.js';
import { ALPHABET_EN, ALPHABET_MS, ANIMALS, SPELL_WORDS } from '../src/data.js';

const PHRASES = ['menuHello', 'abcTitle', 'abcPick', 'mathTitle', 'colorPick', 'colorTip', 'myArt', 'saved', 'mapTip',
  'locked', 'w1', 'w2', 'w3', 'w4', 'w5', 'w1d', 'w2d', 'w3d', 'w4d', 'w5d', 'worldComplete', 'unlocked', 'allComplete',
  'roundDone', 'youEarned', 'stars', 'great', 'tryAgain', 'qCountTip', 'qMore', 'qLess', 'qPattern', 'howOld', 'totalStars'];
const TEMPLATES = ['qMatchPicture', 'qFirstLetter', 'qFindLetter', 'qSpell', 'qSpellMissing', 'qCount', 'qFindNumber',
  'qFindShape', 'qFindColor', 'qAdd', 'qSub', 'isFor', 'eqAdd', 'eqSub'];

const EN_LETTERS = ['Ay', 'Bee', 'See', 'Dee', 'Ee', 'Eff', 'Jee', 'Aitch', 'Eye', 'Jay', 'Kay', 'El', 'Em', 'En', 'Oh',
  'Pee', 'Cue', 'Ar', 'Ess', 'Tee', 'You', 'Vee', 'Double-you', 'Ex', 'Why', 'Zed'];
// Clips per recording. Long takes of single words come back with pauses dropped or shortened, so vocabulary is
// recorded 10 words at a time; sentences hold their pauses reliably even 40 to a take.
const PER_TAKE = { vocab: 10, phrases: 40 };

mkdirSync('scripts/narration', { recursive: true });
let totalChars = 0;
for (const lang of ['en', 'ms']) {
  state.data.lang = lang;
  const seen = new Set();
  const batches = { vocab: [], phrases: [] };
  const add = (batch, key, text) => {
    if (!key || seen.has(key)) return;
    seen.add(key);
    // capitals like MORE / LEBIH would be spelled out letter by letter: record them in lowercase
    batches[batch].push({ key, text: text.trim().replace(/\b(MORE|LESS|LEBIH|KURANG)\b/g, (w) => w.toLowerCase()) });
  };
  // letters: spelled the way they sound (a lone capital letter is read unreliably); Malay uses the Malay letter names
  for (let i = 0; i < 26; i++) {
    const L = String.fromCharCode(65 + i);
    add('vocab', 'L:' + L, (lang === 'en' ? EN_LETTERS[i] : letterSpeech(L)) + '.');
  }
  NUMBER_WORDS[lang].forEach((w) => add('vocab', clipKey(w), w + '.'));
  const words = [
    ...(lang === 'en' ? ALPHABET_EN : ALPHABET_MS).map((a) => a.word),
    ...ANIMALS[lang].map(([w]) => w),
    ...SPELL_WORDS[lang].map(([w]) => w.toLowerCase()),
    ...COUNT_THINGS.map((x) => x[lang]),
    ...COLORS.map((x) => x[lang]),
    ...SHAPES.map((x) => x[lang]),
  ];
  words.forEach((w) => add('vocab', clipKey(w), w.charAt(0).toUpperCase() + w.slice(1) + '.'));
  for (const k of PHRASES) {
    const v = STRINGS[k][lang];
    (Array.isArray(v) ? v : [v]).forEach((s) => add('phrases', clipKey(s), s));
  }
  for (const k of TEMPLATES) {
    splitTemplate(STRINGS[k][lang]).forEach((p) => { if (typeof p === 'string') add('phrases', clipKey(p), p); });
  }
  for (const [name, items] of Object.entries(batches)) {
    const chars = items.reduce((a, x) => a + x.text.length, 0);
    totalChars += chars;
    // one recording per chunk, clips separated by 1.5 s pauses that scripts/build-narration.py cuts on
    const n = PER_TAKE[name];
    for (let c = 0; c * n < items.length; c++) {
      const chunk = items.slice(c * n, c * n + n);
      const id = `${lang}-${name}-${String(c + 1).padStart(2, '0')}`;
      writeFileSync(`scripts/narration/${id}.json`, JSON.stringify(chunk, null, 1));
      writeFileSync(`scripts/narration/${id}.prompt.txt`, chunk.map((x) => x.text).join(' <break time="1.5s" /> '));
    }
    console.log(`${lang}-${name}: ${items.length} clips, ${chars} characters`);
  }
}
console.log('total characters:', totalChars);
