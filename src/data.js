// Learning content: alphabet words, spelling words, adventure worlds and badges.

// English alphabet words, with the Malay translation shown underneath.
export const ALPHABET_EN = [
  ['A', 'Apple', '🍎', 'Epal'], ['B', 'Ball', '⚽', 'Bola'], ['C', 'Cat', '🐱', 'Kucing'],
  ['D', 'Duck', '🦆', 'Itik'], ['E', 'Elephant', '🐘', 'Gajah'], ['F', 'Fish', '🐟', 'Ikan'],
  ['G', 'Grapes', '🍇', 'Anggur'], ['H', 'Hat', '👒', 'Topi'], ['I', 'Ice cream', '🍦', 'Aiskrim'],
  ['J', 'Juice', '🧃', 'Jus'], ['K', 'Kite', '🪁', 'Wau'], ['L', 'Lion', '🦁', 'Singa'],
  ['M', 'Monkey', '🐒', 'Monyet'], ['N', 'Nose', '👃', 'Hidung'], ['O', 'Orange', '🍊', 'Oren'],
  ['P', 'Panda', '🐼', 'Panda'], ['Q', 'Queen', '👸', 'Permaisuri'], ['R', 'Rabbit', '🐰', 'Arnab'],
  ['S', 'Sun', '☀️', 'Matahari'], ['T', 'Tree', '🌳', 'Pokok'], ['U', 'Umbrella', '☂️', 'Payung'],
  ['V', 'Violin', '🎻', 'Biola'], ['W', 'Whale', '🐳', 'Ikan paus'], ['X', 'Xylophone', '🎼', 'Zilofon'],
  ['Y', 'Yo-yo', '🪀', 'Yoyo'], ['Z', 'Zebra', '🦓', 'Zebra'],
].map(([L, word, emoji, tr]) => ({ L, word, emoji, tr }));

// Malay alphabet words, with the English translation shown underneath.
export const ALPHABET_MS = [
  ['A', 'Ayam', '🐔', 'Chicken'], ['B', 'Bola', '⚽', 'Ball'], ['C', 'Cawan', '☕', 'Cup'],
  ['D', 'Dadu', '🎲', 'Dice'], ['E', 'Epal', '🍎', 'Apple'], ['F', 'Feri', '⛴️', 'Ferry'],
  ['G', 'Gajah', '🐘', 'Elephant'], ['H', 'Harimau', '🐯', 'Tiger'], ['I', 'Ikan', '🐟', 'Fish'],
  ['J', 'Jam', '⏰', 'Clock'], ['K', 'Kucing', '🐱', 'Cat'], ['L', 'Lembu', '🐄', 'Cow'],
  ['M', 'Monyet', '🐒', 'Monkey'], ['N', 'Nanas', '🍍', 'Pineapple'], ['O', 'Oren', '🍊', 'Orange'],
  ['P', 'Pisang', '🍌', 'Banana'], ['Q', 'Qari', '🎙️', 'Reciter'], ['R', 'Rumah', '🏠', 'House'],
  ['S', 'Sotong', '🦑', 'Squid'], ['T', 'Tikus', '🐭', 'Mouse'], ['U', 'Ular', '🐍', 'Snake'],
  ['V', 'Van', '🚐', 'Van'], ['W', 'Wau', '🪁', 'Kite'], ['X', 'X-ray', '🩻', 'X-ray'],
  ['Y', 'Yoyo', '🪀', 'Yo-yo'], ['Z', 'Zirafah', '🦒', 'Giraffe'],
].map(([L, word, emoji, tr]) => ({ L, word, emoji, tr }));

// Animal-only words for Animal Forest.
export const ANIMALS = {
  en: [['Cat', '🐱'], ['Dog', '🐶'], ['Duck', '🦆'], ['Elephant', '🐘'], ['Fish', '🐟'], ['Lion', '🦁'],
    ['Monkey', '🐒'], ['Rabbit', '🐰'], ['Tiger', '🐯'], ['Zebra', '🦓'], ['Bear', '🐻'], ['Frog', '🐸'], ['Owl', '🦉']],
  ms: [['Ayam', '🐔'], ['Burung', '🐦'], ['Gajah', '🐘'], ['Harimau', '🐯'], ['Ikan', '🐟'], ['Kucing', '🐱'],
    ['Lembu', '🐄'], ['Monyet', '🐒'], ['Tikus', '🐭'], ['Ular', '🐍'], ['Arnab', '🐰'], ['Singa', '🦁'], ['Zirafah', '🦒']],
};

// Short words to spell (kept short for little hands).
export const SPELL_WORDS = {
  en: [['CAT', '🐱'], ['DOG', '🐶'], ['SUN', '☀️'], ['BUS', '🚌'], ['HAT', '👒'], ['BEE', '🐝'], ['CAR', '🚗'],
    ['EGG', '🥚'], ['COW', '🐄'], ['FOX', '🦊'], ['OWL', '🦉'], ['CAKE', '🎂'], ['FISH', '🐟'], ['BOOK', '📖'], ['STAR', '⭐'], ['FROG', '🐸']],
  ms: [['BAS', '🚌'], ['IKAN', '🐟'], ['BOLA', '⚽'], ['KEK', '🎂'], ['TOPI', '👒'], ['BUKU', '📖'], ['KUDA', '🐴'],
    ['RUSA', '🦌'], ['LEBAH', '🐝'], ['KERETA', '🚗'], ['ULAR', '🐍'], ['ITIK', '🦆'], ['SUSU', '🥛'], ['BULAN', '🌙'], ['RODA', '🛞'], ['NASI', '🍚']],
};

// Adventure worlds. Each mission = a question type + options; difficulty adapts to age.
export const WORLDS = [
  {
    id: 'w1', theme: 'village', color: '#7bd66a', emoji: '🏡',
    missions: [
      { id: 'w1m1', name: 'mLetterMatch', type: 'matchPicture', opts: { letters: 'ABCDE' } },
      { id: 'w1m2', name: 'mCount', type: 'count', opts: { max: 5 } },
      { id: 'w1m3', name: 'mFindLetter', type: 'findLetter', opts: { letters: 'ABCDEFGH' } },
      { id: 'w1m4', name: 'mFindNumber', type: 'findNumber', opts: { max: 10 } },
    ],
  },
  {
    id: 'w2', theme: 'forest', color: '#3fae5a', emoji: '🌳',
    missions: [
      { id: 'w2m1', name: 'mAnimals', type: 'firstLetter', opts: { animals: true } },
      { id: 'w2m2', name: 'mCountAnimals', type: 'count', opts: { things: ['duck', 'fish'], max: 8 } },
      { id: 'w2m3', name: 'mLetterMatch', type: 'matchPicture', opts: { animals: true } },
      { id: 'w2m4', name: 'mCompare', type: 'compare', opts: { things: ['duck', 'fish'] } },
    ],
  },
  {
    id: 'w3', theme: 'candy', color: '#ff8fd0', emoji: '🍭',
    missions: [
      { id: 'w3m1', name: 'mColors', type: 'color', opts: {} },
      { id: 'w3m2', name: 'mShapes', type: 'shape', opts: {} },
      { id: 'w3m3', name: 'mAdd', type: 'add', opts: { things: ['cupcake'], max: 5 } },
      { id: 'w3m4', name: 'mCount', type: 'count', opts: { things: ['cupcake', 'star'], max: 10 } },
    ],
  },
  {
    id: 'w4', theme: 'space', color: '#6a5cff', emoji: '🚀',
    missions: [
      { id: 'w4m1', name: 'mBigNumbers', type: 'findNumber', opts: { max: 20 } },
      { id: 'w4m2', name: 'mPattern', type: 'pattern', opts: {} },
      { id: 'w4m3', name: 'mSub', type: 'sub', opts: { things: ['star'], max: 6 } },
      { id: 'w4m4', name: 'mCompare', type: 'compare', opts: { things: ['star', 'block'] } },
    ],
  },
  {
    id: 'w5', theme: 'castle', color: '#ffc94d', emoji: '🏰',
    missions: [
      { id: 'w5m1', name: 'mSpell', type: 'spell', opts: {} },
      { id: 'w5m2', name: 'mFirstLetter', type: 'firstLetter', opts: {} },
      { id: 'w5m3', name: 'mShapes', type: 'shape', opts: {} },
      { id: 'w5m4', name: 'mAdd', type: 'add', opts: { max: 8 } },
      { id: 'w5m5', name: 'mMixed', type: 'mixed', opts: {} },
    ],
  },
];

export const BADGES = [
  { id: 'firstStar', name: 'bFirstStar', icon: '⭐' },
  { id: 'abc', name: 'bAbc', icon: '🔤' },
  { id: 'math', name: 'bMath', icon: '🔢' },
  { id: 'artist', name: 'bArtist', icon: '🎨' },
  { id: 'w1', name: 'bW1', icon: '🏡' },
  { id: 'w2', name: 'bW2', icon: '🦁' },
  { id: 'w3', name: 'bW3', icon: '🍭' },
  { id: 'w4', name: 'bW4', icon: '🚀' },
  { id: 'w5', name: 'bW5', icon: '👑' },
  { id: 'stars50', name: 'bStars50', icon: '🌟' },
  { id: 'super', name: 'bSuper', icon: '🏆' },
];
