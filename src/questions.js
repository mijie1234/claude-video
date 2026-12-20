// Question generators for every activity. Difficulty adapts to the child's age (3–6).
import { state } from './state.js';
import { t, nm, lang, COLORS, SHAPES, COUNT_THINGS, letterSpeech, numberWord } from './i18n.js';
import { ALPHABET_EN, ALPHABET_MS, ANIMALS, SPELL_WORDS } from './data.js';
import { shuffle, pick, rand } from './ui.js';

const LETTER_COLORS = ['#ff4d4d', '#3d8bff', '#ffb020', '#3ecf5a', '#a45cff', '#ff7ec4', '#16c1c8'];
const age = () => state.data.age || 4;
const nOptions = () => ({ 3: 3, 4: 3, 5: 4, 6: 4 }[age()]);
const ageMaxNumber = () => ({ 3: 5, 4: 10, 5: 15, 6: 20 }[age()]);

export function alphabet() { return lang() === 'ms' ? ALPHABET_MS : ALPHABET_EN; }
const b = (s) => `<b>${s}</b>`;

/** Pick `n` distinct values from pool (excluding `answer`) and mix the answer in. */
function withDistractors(answer, pool, n, key = (x) => x) {
  const others = shuffle(pool.filter((p) => key(p) !== key(answer)));
  const seen = new Set([key(answer)]);
  const out = [answer];
  for (const o of others) { if (out.length >= n) break; if (!seen.has(key(o))) { seen.add(key(o)); out.push(o); } }
  return shuffle(out);
}

function numberOptions(answer, lo, hi, n) {
  const pool = [];
  for (let i = Math.max(0, lo); i <= hi; i++) pool.push(i);
  // prefer near numbers so it is a real choice
  const near = pool.filter((x) => x !== answer && Math.abs(x - answer) <= 3);
  const far = pool.filter((x) => x !== answer && Math.abs(x - answer) > 3);
  const chosen = [answer, ...shuffle(near).slice(0, n - 1)];
  while (chosen.length < n && far.length) chosen.push(far.splice(rand(0, far.length - 1), 1)[0]);
  return shuffle(chosen);
}

function numberButtons(values) {
  return values.map((v) => ({ label: String(v), value: v, speak: numberWord(v) }));
}

// ---------------- ABC ----------------
function matchPicture(opts) {
  let target; let pool;
  if (opts.animals) {
    pool = ANIMALS[lang()].map(([word, emoji]) => ({ L: word[0].toUpperCase(), word, emoji }));
  } else {
    pool = alphabet();
    if (opts.letters) pool = pool.filter((x) => opts.letters.includes(x.L));
  }
  target = pick(pool);
  const all = opts.animals ? pool : alphabet();
  const choices = withDistractors(target, all, nOptions(), (x) => x.L);
  return {
    prompt: t('qMatchPicture', { L: b(target.L) }),
    speech: t('qMatchPicture', { L: letterSpeech(target.L) }),
    layout: 'hero',
    items: [
      { id: 'hero', kind: 'letter', value: target.L, color: pick(LETTER_COLORS), hero: true, pick: false, scale: 1.4 },
      ...choices.map((c, i) => ({ id: 'c' + i, kind: 'emoji', value: c.emoji, answer: c.L, speak: c.word })),
    ],
    correct: target.L,
    answerKey: 'answer',
    praise: `${target.L} — ${target.word}`,
    praiseSpeech: t('isFor', { L: letterSpeech(target.L), W: target.word }),
  };
}

function firstLetter(opts) {
  let target;
  if (opts.animals) {
    const [word, emoji] = pick(ANIMALS[lang()]);
    target = { L: word[0].toUpperCase(), word, emoji };
  } else target = pick(alphabet());
  const letters = withDistractors(target.L, 'ABCDEFGHIJKLMNOPRSTUWYZ'.split(''), nOptions());
  return {
    prompt: t('qFirstLetter', { W: b(target.word) }),
    speech: t('qFirstLetter', { W: target.word }),
    layout: 'hero',
    items: [{ id: 'hero', kind: 'emoji', value: target.emoji, caption: '?' + target.word.slice(1).toLowerCase(), hero: true, pick: false, scale: 1.5 }],
    answers: letters.map((L) => ({ label: L, value: L, speak: letterSpeech(L), cls: 'letter' })),
    correct: target.L,
    praise: `${target.L} — ${target.word}`,
    praiseSpeech: t('isFor', { L: letterSpeech(target.L), W: target.word }),
  };
}

function findLetter(opts) {
  const pool = (opts.letters || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split('');
  const target = pick(pool);
  const n = { 3: 3, 4: 4, 5: 5, 6: 5 }[age()];
  const letters = withDistractors(target, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), n);
  const colors = shuffle(LETTER_COLORS);
  return {
    prompt: t('qFindLetter', { L: b(target) }),
    speech: t('qFindLetter', { L: letterSpeech(target) }),
    layout: 'row',
    items: letters.map((L, i) => ({ id: 'l' + i, kind: 'letter', value: L, color: colors[i % colors.length], answer: L, speak: letterSpeech(L) })),
    correct: target,
    answerKey: 'answer',
  };
}

function spell() {
  const words = SPELL_WORDS[lang()];
  const short = words.filter(([w]) => w.length <= (age() <= 4 ? 4 : 6));
  const [word, emoji] = pick(short.length ? short : words);
  const missingMode = age() <= 4;
  if (missingMode) {
    const idx = rand(0, word.length - 1);
    const L = word[idx];
    const display = word.split('').map((c, i) => (i === idx ? '_' : c)).join('');
    return {
      prompt: t('qSpellMissing', { W: b(display) }),
      speech: t('qSpellMissing', { W: word.toLowerCase() }),
      layout: 'hero',
      items: [{ id: 'hero', kind: 'emoji', value: emoji, hero: true, pick: false, scale: 1.5 }],
      slots: display.split(''),
      answers: withDistractors(L, 'ABCDEGIKLMNOPRSTU'.split(''), 3).map((c) => ({ label: c, value: c, speak: letterSpeech(c), cls: 'letter' })),
      correct: L,
      praise: word,
      praiseSpeech: word.toLowerCase(),
      fillSlot: idx,
    };
  }
  // full spelling: tap letters in order
  const extra = pick('ABDEGIKLMNOPRSTU'.split('').filter((c) => !word.includes(c)));
  const tiles = shuffle([...word.split(''), extra]).map((c, i) => ({ label: c, value: c, id: i, speak: letterSpeech(c), cls: 'letter' }));
  return {
    kind: 'spell',
    prompt: t('qSpell', { W: b(word) }),
    speech: t('qSpell', { W: word.toLowerCase() }),
    layout: 'hero',
    items: [{ id: 'hero', kind: 'emoji', value: emoji, hero: true, pick: false, scale: 1.5 }],
    word,
    slots: word.split('').map(() => '_'),
    answers: tiles,
    praise: word,
    praiseSpeech: word.toLowerCase(),
  };
}

// ---------------- MATH ----------------
function count(opts) {
  const thingId = opts.things ? pick(opts.things) : pick(COUNT_THINGS).id;
  const thing = COUNT_THINGS.find((x) => x.id === thingId) || COUNT_THINGS[0];
  const hi = Math.max(3, Math.min(opts.max || 20, ageMaxNumber()));
  const lo = age() >= 5 && hi > 8 ? 3 : 1;
  const n = rand(lo, hi);
  const colors = shuffle(LETTER_COLORS);
  return {
    prompt: t('qCount', { O: b(nm(thing)) }),
    speech: t('qCount', { O: nm(thing) }) + ' ' + t('qCountTip'),
    hint: t('qCountTip'),
    layout: 'grid',
    items: Array.from({ length: n }, (_, i) => ({ id: 'o' + i, kind: 'model', value: thing.id, color: colors[i % colors.length], countable: true })),
    answers: numberButtons(numberOptions(n, 1, hi + 2, nOptions())),
    correct: n,
    countTap: true,
    praise: String(n),
    praiseSpeech: numberWord(n),
  };
}

function findNumber(opts) {
  const hi = Math.max(5, Math.min(opts.max || 20, ageMaxNumber()));
  const target = rand(1, hi);
  const n = { 3: 3, 4: 4, 5: 4, 6: 5 }[age()];
  const values = numberOptions(target, 1, hi, n);
  const colors = shuffle(LETTER_COLORS);
  return {
    prompt: t('qFindNumber', { N: b(target) }),
    speech: t('qFindNumber', { N: numberWord(target) }),
    layout: 'row',
    items: values.map((v, i) => ({ id: 'n' + i, kind: 'number', value: v, color: colors[i % colors.length], answer: v, speak: numberWord(v) })),
    correct: target,
    answerKey: 'answer',
  };
}

function shape() {
  const avail = SHAPES.filter((s) => s.minAge <= age());
  const target = pick(avail);
  const choices = withDistractors(target, avail, Math.min(nOptions() + (age() >= 5 ? 1 : 0), avail.length), (x) => x.id);
  const colors = shuffle(COLORS);
  return {
    prompt: t('qFindShape', { S: b(nm(target)) }),
    speech: t('qFindShape', { S: nm(target) }),
    layout: 'row',
    items: choices.map((s, i) => ({ id: 's' + i, kind: 'shape', value: s.id, color: colors[i % colors.length].hex, answer: s.id, speak: nm(s) })),
    correct: target.id,
    answerKey: 'answer',
  };
}

function color() {
  const avail = age() <= 3 ? COLORS.slice(0, 4) : age() === 4 ? COLORS.slice(0, 6) : COLORS;
  const target = pick(avail);
  const choices = withDistractors(target, avail, { 3: 3, 4: 4, 5: 4, 6: 5 }[age()], (x) => x.id);
  return {
    prompt: t('qFindColor', { C: `<b style="color:${target.hex}">${nm(target)}</b>` }),
    speech: t('qFindColor', { C: nm(target) }),
    layout: 'row',
    items: choices.map((c, i) => ({ id: 'b' + i, kind: 'balloon', color: c.hex, answer: c.id, speak: nm(c) })),
    correct: target.id,
    answerKey: 'answer',
  };
}

function compare(opts) {
  const thingId = opts.things ? pick(opts.things) : pick(['apple', 'star', 'duck', 'ball']);
  const max = age() <= 3 ? 5 : age() === 4 ? 7 : 9;
  const minDiff = age() <= 3 ? 2 : 1;
  let a; let c;
  do { a = rand(1, max); c = rand(1, max); } while (Math.abs(a - c) < minDiff);
  const askLess = age() >= 5 && Math.random() < 0.5;
  const correct = askLess ? (a < c ? 'left' : 'right') : (a > c ? 'left' : 'right');
  const items = [];
  for (let i = 0; i < a; i++) items.push({ id: 'a' + i, kind: 'model', value: thingId, color: '#ffd23f', group: 0, answer: 'left' });
  for (let i = 0; i < c; i++) items.push({ id: 'b' + i, kind: 'model', value: thingId, color: '#ff7ec4', group: 1, answer: 'right' });
  const q = askLess ? 'qLess' : 'qMore';
  return {
    prompt: t(q).replace(/(MORE|LESS|LEBIH|KURANG)/, '<b>$1</b>'),
    speech: t(q),
    layout: 'groups',
    items,
    answerKey: 'answer',
    answers: [
      { label: '⬅ ' + t('left'), value: 'left', speak: t('left') },
      { label: t('right') + ' ➡', value: 'right', speak: t('right') },
    ],
    correct,
  };
}

function add(opts) {
  const max = Math.min(opts.max || 10, age() <= 4 ? 5 : 10);
  const a = rand(1, max - 1);
  const c = rand(1, Math.max(1, max - a));
  const thingId = opts.things ? pick(opts.things) : pick(['apple', 'star', 'ball', 'cupcake', 'duck']);
  const items = [];
  for (let i = 0; i < a; i++) items.push({ id: 'a' + i, kind: 'model', value: thingId, color: '#ffd23f', group: 0, countable: true, pick: true });
  items.push({ id: 'plus', kind: 'symbol', value: '+', color: '#ff4d4d', group: 1, pick: false });
  for (let i = 0; i < c; i++) items.push({ id: 'b' + i, kind: 'model', value: thingId, color: '#3d8bff', group: 2, countable: true, pick: true });
  const sum = a + c;
  return {
    prompt: `${b(a)} + ${b(c)} = ?`,
    speech: t('qAdd', { A: numberWord(a), B: numberWord(c) }),
    hint: t('qCountTip'),
    layout: 'groups',
    items,
    answers: numberButtons(numberOptions(sum, 1, max + 1, nOptions())),
    correct: sum,
    countTap: true,
    praise: `${a} + ${c} = ${sum}`,
    praiseSpeech: `${numberWord(a)} + ${numberWord(c)} = ${numberWord(sum)}`,
  };
}

function sub(opts) {
  const max = Math.min(opts.max || 10, age() <= 4 ? 5 : 9);
  const a = rand(2, max);
  const c = rand(1, a - 1);
  const thingId = opts.things ? pick(opts.things) : pick(['apple', 'star', 'balloon', 'fish']);
  const items = [];
  for (let i = 0; i < a; i++) items.push({ id: 'o' + i, kind: 'model', value: thingId, color: '#ffd23f', countable: true });
  const res = a - c;
  return {
    prompt: `${b(a)} − ${b(c)} = ?`,
    speech: t('qSub', { A: numberWord(a), B: numberWord(c) }),
    layout: 'grid',
    items,
    answers: numberButtons(numberOptions(res, 0, a, nOptions())),
    correct: res,
    countTap: true,
    // after showing, the last `c` items fly away
    flyAway: Array.from({ length: c }, (_, i) => 'o' + (a - 1 - i)),
    praise: `${a} − ${c} = ${res}`,
    praiseSpeech: `${numberWord(a)} − ${numberWord(c)} = ${numberWord(res)}`,
  };
}

const PATTERN_EMOJI = ['🍎', '🍌', '🍇', '⭐', '🌙', '🐟', '🌸', '🚀', '🍭', '💎', '🐱', '🎈'];
function pattern() {
  const types = age() <= 3 ? ['AB'] : age() === 4 ? ['AB', 'AAB'] : ['AB', 'AAB', 'ABC', 'AABB', 'ABB'];
  const type = pick(types);
  const symbols = shuffle(PATTERN_EMOJI).slice(0, 3);
  const unit = type.split('').map((ch) => symbols[ch.charCodeAt(0) - 65]);
  const len = Math.max(5, unit.length * 2 + 1);
  const seq = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]);
  const answer = seq[len];
  const shown = seq.slice(0, len);
  const used = [...new Set(unit)];
  const choices = withDistractors(answer, [...used, ...symbols, pick(PATTERN_EMOJI.filter((e) => !symbols.includes(e)))], Math.min(3, used.length + 1));
  return {
    prompt: t('qPattern'),
    speech: t('qPattern'),
    layout: 'row',
    items: [
      ...shown.map((e, i) => ({ id: 'p' + i, kind: 'emoji', value: e, pick: false })),
      { id: 'q', kind: 'emoji', value: '❓', pick: false, tileColor: '#fff3b0' },
    ],
    answers: choices.map((e) => ({ label: e, value: e, cls: 'emoji' })),
    correct: answer,
    revealAt: 'q',
  };
}

const GENERATORS = { matchPicture, firstLetter, findLetter, spell, count, findNumber, shape, color, compare, add, sub, pattern };

export function makeQuestion(type, opts = {}) {
  if (type === 'mixed') {
    const pool = age() <= 3 ? ['matchPicture', 'count', 'color', 'shape', 'findLetter']
      : age() === 4 ? ['matchPicture', 'firstLetter', 'count', 'findNumber', 'shape', 'compare']
        : ['firstLetter', 'spell', 'add', 'sub', 'pattern', 'findNumber', 'compare'];
    return GENERATORS[pick(pool)]({});
  }
  const gen = GENERATORS[type];
  if (!gen) throw new Error('Unknown question type ' + type);
  return gen(opts);
}

export const ABC_TYPES = new Set(['matchPicture', 'firstLetter', 'findLetter', 'spell']);
