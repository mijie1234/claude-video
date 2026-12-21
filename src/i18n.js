// Bilingual strings: English (en) and Bahasa Melayu (ms).
import { state } from './state.js';

export const STRINGS = {
  title: { en: 'Little Explorer World', ms: 'Dunia Penjelajah Cilik' },
  tapToStart: { en: 'Tap to start!', ms: 'Sentuh untuk mula!' },
  loading: { en: 'Loading...', ms: 'Memuatkan...' },

  // main menu
  menuAbc: { en: 'ABC Adventure', ms: 'Pengembaraan ABC' },
  menuMath: { en: 'Math Adventure', ms: 'Pengembaraan Matematik' },
  menuColor: { en: 'Coloring World', ms: 'Dunia Mewarna' },
  menuMap: { en: 'Adventure Map', ms: 'Peta Pengembaraan' },
  menuHello: {
    en: 'Hi! I am Pip the explorer. What shall we play today?',
    ms: 'Hai! Saya Pip si penjelajah. Mahu main apa hari ini?',
  },
  language: { en: 'Language', ms: 'Bahasa' },
  chooseLanguage: { en: 'Choose a language', ms: 'Pilih bahasa' },
  howOld: { en: 'How old are you?', ms: 'Berapa umur kamu?' },
  years: { en: 'years old', ms: 'tahun' },
  letsGo: { en: "Let's go!", ms: 'Jom!' },
  back: { en: 'Back', ms: 'Kembali' },
  home: { en: 'Home', ms: 'Utama' },
  next: { en: 'Next', ms: 'Seterusnya' },
  again: { en: 'Play again', ms: 'Main lagi' },
  close: { en: 'Close', ms: 'Tutup' },
  yes: { en: 'Yes', ms: 'Ya' },
  no: { en: 'No', ms: 'Tidak' },
  progress: { en: 'My Progress', ms: 'Kemajuan Saya' },
  parents: { en: 'Parents', ms: 'Ibu Bapa' },
  sound: { en: 'Sound', ms: 'Bunyi' },
  music: { en: 'Music', ms: 'Muzik' },
  voice: { en: 'Voice', ms: 'Suara' },
  on: { en: 'On', ms: 'Hidup' },
  off: { en: 'Off', ms: 'Mati' },

  // ABC
  abcTitle: { en: 'ABC Adventure', ms: 'Pengembaraan ABC' },
  abcLearn: { en: 'Learn A–Z', ms: 'Belajar A–Z' },
  abcMatch: { en: 'Letter Match', ms: 'Padan Huruf' },
  abcFirst: { en: 'First Letter', ms: 'Huruf Pertama' },
  abcSpell: { en: 'Spelling', ms: 'Mengeja' },
  abcPick: { en: 'Pick a game!', ms: 'Pilih permainan!' },
  isFor: { en: '{L} is for {W}', ms: '{L} untuk {W}' },
  tapLetter: { en: 'Tap the letter to hear it!', ms: 'Sentuh huruf untuk dengar!' },
  qMatchPicture: { en: 'Which picture starts with {L}?', ms: 'Gambar mana bermula dengan {L}?' },
  qFirstLetter: { en: 'What letter does {W} start with?', ms: '{W} bermula dengan huruf apa?' },
  qSpell: { en: 'Spell the word {W}!', ms: 'Eja perkataan {W}!' },
  qSpellMissing: { en: 'Which letter is missing in {W}?', ms: 'Huruf apa yang hilang dalam {W}?' },
  qFindLetter: { en: 'Find the letter {L}!', ms: 'Cari huruf {L}!' },

  // Math
  mathTitle: { en: 'Math Adventure', ms: 'Pengembaraan Matematik' },
  mathCount: { en: 'Counting', ms: 'Mengira' },
  mathNumbers: { en: 'Numbers', ms: 'Nombor' },
  mathShapes: { en: 'Shapes', ms: 'Bentuk' },
  mathColors: { en: 'Colors', ms: 'Warna' },
  mathCompare: { en: 'More or Less', ms: 'Lebih atau Kurang' },
  mathAdd: { en: 'Adding', ms: 'Tambah' },
  mathSub: { en: 'Taking Away', ms: 'Tolak' },
  mathPattern: { en: 'Patterns', ms: 'Corak' },
  forAge: { en: 'Age {A}+', ms: 'Umur {A}+' },
  qCount: { en: 'How many {O} can you count?', ms: 'Berapa banyak {O}?' },
  qCountTip: { en: 'Tap each one to count!', ms: 'Sentuh setiap satu untuk mengira!' },
  qFindNumber: { en: 'Find the number {N}!', ms: 'Cari nombor {N}!' },
  qFindShape: { en: 'Tap the {S}!', ms: 'Sentuh {S}!' },
  qFindColor: { en: 'Tap the {C} balloon!', ms: 'Sentuh belon {C}!' },
  qMore: { en: 'Which side has MORE?', ms: 'Bahagian mana LEBIH banyak?' },
  qLess: { en: 'Which side has LESS?', ms: 'Bahagian mana KURANG?' },
  qAdd: { en: '{A} plus {B} makes how many?', ms: '{A} tambah {B} jadi berapa?' },
  qSub: { en: '{A} take away {B} leaves how many?', ms: '{A} tolak {B} tinggal berapa?' },
  qPattern: { en: 'What comes next?', ms: 'Apa yang seterusnya?' },
  eqAdd: { en: '{A} plus {B} makes {C}', ms: '{A} tambah {B} jadi {C}' },
  eqSub: { en: '{A} take away {B} leaves {C}', ms: '{A} tolak {B} tinggal {C}' },
  qNumberCount: { en: 'Show me {N}! Which group has {N}?', ms: 'Kumpulan mana ada {N}?' },
  left: { en: 'Left', ms: 'Kiri' },
  right: { en: 'Right', ms: 'Kanan' },

  // feedback
  great: { en: ['Great job!', 'Well done!', 'Awesome!', 'You did it!', 'Super!', 'Excellent!'],
    ms: ['Bagus!', 'Syabas!', 'Hebat!', 'Pandainya!', 'Terbaik!', 'Cemerlang!'] },
  tryAgain: { en: ['Almost! Try again!', 'Good try! One more time!', "You can do it! Let's try again!"],
    ms: ['Hampir! Cuba lagi!', 'Cubaan yang baik! Sekali lagi!', 'Kamu boleh! Cuba lagi!'] },
  roundDone: { en: 'Fantastic! You finished!', ms: 'Hebat! Kamu sudah siap!' },
  youEarned: { en: 'You earned', ms: 'Kamu dapat' },
  stars: { en: 'stars', ms: 'bintang' },
  newBadge: { en: 'New badge!', ms: 'Lencana baharu!' },

  // Coloring
  colorTitle: { en: 'Coloring World', ms: 'Dunia Mewarna' },
  colorPick: { en: 'Pick a picture to color!', ms: 'Pilih gambar untuk diwarna!' },
  catAnimals: { en: 'Animals', ms: 'Haiwan' },
  catVehicles: { en: 'Vehicles', ms: 'Kenderaan' },
  catFood: { en: 'Fruits & Veg', ms: 'Buah & Sayur' },
  catCharacters: { en: 'Characters', ms: 'Watak' },
  myArt: { en: 'My Artwork', ms: 'Hasil Seni Saya' },
  eraser: { en: 'Eraser', ms: 'Pemadam' },
  reset: { en: 'Reset', ms: 'Semula' },
  save: { en: 'Save', ms: 'Simpan' },
  saved: { en: 'Saved to My Artwork!', ms: 'Disimpan dalam Hasil Seni Saya!' },
  colorTip: { en: 'Pick a color, then tap the picture!', ms: 'Pilih warna, kemudian sentuh gambar!' },
  noArt: { en: 'No artwork yet. Color a picture and press Save!', ms: 'Belum ada hasil seni. Warnakan gambar dan tekan Simpan!' },
  edit: { en: 'Color more', ms: 'Warna lagi' },
  del: { en: 'Delete', ms: 'Padam' },
  download: { en: 'Download', ms: 'Muat turun' },
  downloadDone: { en: 'Picture saved!', ms: 'Gambar disimpan!' },
  downloadFailed: { en: 'Sorry, the picture could not be saved here.', ms: 'Maaf, gambar tidak dapat disimpan di sini.' },
  downloadWait: { en: 'Please wait a moment and try again.', ms: 'Sila tunggu sebentar dan cuba lagi.' },
  downloadBrowser: { en: 'Open the game in a web browser or on a computer to save pictures.', ms: 'Buka permainan dalam pelayar web atau komputer untuk menyimpan gambar.' },
  confirmDelete: { en: 'Delete this picture?', ms: 'Padam gambar ini?' },
  confirmReset: { en: 'Start this picture again?', ms: 'Mula semula gambar ini?' },
  galleryFull: { en: 'Gallery is full. The oldest picture was replaced.', ms: 'Galeri penuh. Gambar paling lama telah diganti.' },

  // Map
  mapTitle: { en: 'Adventure Map', ms: 'Peta Pengembaraan' },
  mapTip: { en: 'Tap a world to explore!', ms: 'Sentuh dunia untuk meneroka!' },
  locked: { en: 'Locked! Finish the world before it first.', ms: 'Berkunci! Habiskan dunia sebelumnya dahulu.' },
  missions: { en: 'Missions', ms: 'Misi' },
  mission: { en: 'Mission', ms: 'Misi' },
  play: { en: 'Play', ms: 'Main' },
  worldComplete: { en: 'World complete!', ms: 'Dunia selesai!' },
  unlocked: { en: 'New world unlocked:', ms: 'Dunia baharu dibuka:' },
  allComplete: { en: 'You finished every world! You are a Super Explorer!', ms: 'Kamu tamatkan semua dunia! Kamu Penjelajah Super!' },
  nextMission: { en: 'Next mission', ms: 'Misi seterusnya' },
  backToMap: { en: 'Map', ms: 'Peta' },

  w1: { en: 'Sunny Village', ms: 'Kampung Ceria' },
  w2: { en: 'Animal Forest', ms: 'Hutan Haiwan' },
  w3: { en: 'Candy Island', ms: 'Pulau Gula-gula' },
  w4: { en: 'Space Adventure', ms: 'Pengembaraan Angkasa' },
  w5: { en: 'Magic Castle', ms: 'Istana Ajaib' },
  w1d: { en: 'Letters and numbers', ms: 'Huruf dan nombor' },
  w2d: { en: 'Animals, letters and counting', ms: 'Haiwan, huruf dan mengira' },
  w3d: { en: 'Colors, shapes and adding', ms: 'Warna, bentuk dan tambah' },
  w4d: { en: 'Numbers, patterns and puzzles', ms: 'Nombor, corak dan teka-teki' },
  w5d: { en: 'Mixed magic challenges', ms: 'Cabaran ajaib campuran' },

  // missions names
  mLetterMatch: { en: 'Letter pictures', ms: 'Gambar huruf' },
  mFirstLetter: { en: 'First letters', ms: 'Huruf pertama' },
  mFindLetter: { en: 'Find the letter', ms: 'Cari huruf' },
  mCount: { en: 'Count with me', ms: 'Kira bersama' },
  mFindNumber: { en: 'Find the number', ms: 'Cari nombor' },
  mAnimals: { en: 'Animal letters', ms: 'Huruf haiwan' },
  mCountAnimals: { en: 'Count the animals', ms: 'Kira haiwan' },
  mColors: { en: 'Balloon colors', ms: 'Warna belon' },
  mShapes: { en: 'Candy shapes', ms: 'Bentuk gula-gula' },
  mAdd: { en: 'Sweet adding', ms: 'Tambah manis' },
  mCompare: { en: 'More or less', ms: 'Lebih atau kurang' },
  mPattern: { en: 'Star patterns', ms: 'Corak bintang' },
  mBigNumbers: { en: 'Space numbers', ms: 'Nombor angkasa' },
  mSub: { en: 'Rocket take-away', ms: 'Tolak roket' },
  mSpell: { en: 'Magic spelling', ms: 'Ejaan ajaib' },
  mMixed: { en: 'Castle challenge', ms: 'Cabaran istana' },

  // progress
  totalStars: { en: 'Stars collected', ms: 'Bintang dikumpul' },
  worldsDone: { en: 'Worlds completed', ms: 'Dunia diselesaikan' },
  badges: { en: 'Badges', ms: 'Lencana' },
  artworks: { en: 'Artworks saved', ms: 'Hasil seni disimpan' },
  missionsDone: { en: 'Missions completed', ms: 'Misi diselesaikan' },
  rounds: { en: 'Practice rounds', ms: 'Pusingan latihan' },

  // badges
  bFirstStar: { en: 'First Star', ms: 'Bintang Pertama' },
  bAbc: { en: 'Letter Explorer', ms: 'Penjelajah Huruf' },
  bMath: { en: 'Number Hero', ms: 'Wira Nombor' },
  bArtist: { en: 'Little Artist', ms: 'Artis Cilik' },
  bW1: { en: 'Village Friend', ms: 'Kawan Kampung' },
  bW2: { en: 'Forest Ranger', ms: 'Renjer Hutan' },
  bW3: { en: 'Candy Champion', ms: 'Juara Gula-gula' },
  bW4: { en: 'Space Captain', ms: 'Kapten Angkasa' },
  bW5: { en: 'Castle Royal', ms: 'Diraja Istana' },
  bStars50: { en: 'Star Collector', ms: 'Pengumpul Bintang' },
  bSuper: { en: 'Super Explorer', ms: 'Penjelajah Super' },

  // demo edition
  fullTitle: { en: 'This is in the full game!', ms: 'Ini dalam permainan penuh!' },
  fullAsk: { en: 'Ask a grown-up to unlock all the worlds and games.', ms: 'Minta orang dewasa buka semua dunia dan permainan.' },
  fullGrownTitle: { en: 'Little Explorer World, full version', ms: 'Little Explorer World, versi penuh' },
  fullGrownText: {
    en: 'All 5 worlds and 21 missions, every ABC and math game, all 10 coloring pages. One payment, no ads, no subscription, no data collected.',
    ms: 'Kesemua 5 dunia dan 21 misi, semua permainan ABC dan matematik, kesemua 10 halaman mewarna. Bayar sekali, tiada iklan, tiada langganan, tiada data dikumpul.',
  },
  fullBuy: { en: 'See the full version', ms: 'Lihat versi penuh' },
  demoBadge: { en: 'DEMO', ms: 'DEMO' },

  // parents
  parentGate: { en: 'For grown-ups', ms: 'Untuk orang dewasa' },
  parentQ: { en: 'Please answer to continue: {A} × {B} = ?', ms: 'Sila jawab untuk teruskan: {A} × {B} = ?' },
  parentWrong: { en: 'Not quite. Please try again.', ms: 'Kurang tepat. Sila cuba lagi.' },
  parentSettings: { en: 'Parent Settings', ms: 'Tetapan Ibu Bapa' },
  childAge: { en: "Child's age", ms: 'Umur anak' },
  ageNote: {
    en: 'Age 3–4: recognising and counting. Age 4–5: numbers and comparing. Age 5–6: adding, taking away and patterns.',
    ms: 'Umur 3–4: mengenal dan mengira. Umur 4–5: nombor dan membanding. Umur 5–6: tambah, tolak dan corak.',
  },
  resetProgress: { en: 'Reset all progress', ms: 'Padam semua kemajuan' },
  confirmResetAll: { en: 'This deletes all stars, badges and artwork on this device. Continue?', ms: 'Ini akan memadam semua bintang, lencana dan hasil seni pada peranti ini. Teruskan?' },
  progressCleared: { en: 'Progress has been reset.', ms: 'Kemajuan telah dipadam.' },
  privacy: {
    en: 'Privacy: no ads, no accounts, no tracking. Progress and artwork are saved only on this device (local storage). Voices use your device’s built-in speech.',
    ms: 'Privasi: tiada iklan, tiada akaun, tiada penjejakan. Kemajuan dan hasil seni disimpan hanya pada peranti ini (storan tempatan). Suara menggunakan pertuturan terbina dalam peranti anda.',
  },
  learning: { en: 'Learning summary', ms: 'Ringkasan pembelajaran' },
  abcRounds: { en: 'ABC rounds', ms: 'Pusingan ABC' },
  mathRounds: { en: 'Math rounds', ms: 'Pusingan matematik' },
  correctAnswers: { en: 'Correct answers', ms: 'Jawapan betul' },
  noVoice: {
    en: 'Tip: this device has no Malay voice installed, so a similar voice is used.',
    ms: 'Tip: peranti ini tiada suara Bahasa Melayu, jadi suara yang hampir sama digunakan.',
  },
  storageWarn: {
    en: 'Progress cannot be saved on this browser (private mode?). You can still play!',
    ms: 'Kemajuan tidak dapat disimpan pada pelayar ini (mod peribadi?). Kamu masih boleh bermain!',
  },
  webglFail: {
    en: '3D is not available on this device, so a simpler view is used.',
    ms: '3D tidak tersedia pada peranti ini, jadi paparan ringkas digunakan.',
  },
};

// Names for things used in questions.
export const COLORS = [
  { id: 'red', hex: '#ff4d4d', en: 'red', ms: 'merah' },
  { id: 'blue', hex: '#3d8bff', en: 'blue', ms: 'biru' },
  { id: 'yellow', hex: '#ffd23f', en: 'yellow', ms: 'kuning' },
  { id: 'green', hex: '#3ecf5a', en: 'green', ms: 'hijau' },
  { id: 'orange', hex: '#ff9a2e', en: 'orange', ms: 'oren' },
  { id: 'purple', hex: '#a45cff', en: 'purple', ms: 'ungu' },
  { id: 'pink', hex: '#ff7ec4', en: 'pink', ms: 'merah jambu' },
  { id: 'brown', hex: '#a0662f', en: 'brown', ms: 'coklat' },
];

export const SHAPES = [
  { id: 'circle', en: 'circle', ms: 'bulatan', minAge: 3 },
  { id: 'square', en: 'square', ms: 'segi empat sama', minAge: 3 },
  { id: 'triangle', en: 'triangle', ms: 'segi tiga', minAge: 3 },
  { id: 'star', en: 'star', ms: 'bintang', minAge: 4 },
  { id: 'heart', en: 'heart', ms: 'hati', minAge: 4 },
  { id: 'rectangle', en: 'rectangle', ms: 'segi empat tepat', minAge: 5 },
  { id: 'oval', en: 'oval', ms: 'bujur', minAge: 5 },
  { id: 'diamond', en: 'diamond', ms: 'berlian', minAge: 5 },
];

export const COUNT_THINGS = [
  { id: 'apple', en: 'apples', ms: 'epal' },
  { id: 'ball', en: 'balls', ms: 'bola' },
  { id: 'star', en: 'stars', ms: 'bintang' },
  { id: 'fish', en: 'fish', ms: 'ikan' },
  { id: 'duck', en: 'ducks', ms: 'itik' },
  { id: 'flower', en: 'flowers', ms: 'bunga' },
  { id: 'cupcake', en: 'cupcakes', ms: 'kek cawan' },
  { id: 'block', en: 'blocks', ms: 'blok' },
];

export const NUMBER_WORDS = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  ms: ['kosong', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan', 'sepuluh',
    'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'lapan belas', 'sembilan belas', 'dua puluh'],
};

export function lang() { return state.data.lang || 'en'; }

export function t(key, params) {
  const entry = STRINGS[key];
  if (!entry) { console.warn('missing string', key); return key; }
  let s = entry[lang()] ?? entry.en;
  if (Array.isArray(s)) s = s[Math.floor(Math.random() * s.length)];
  if (params) for (const k in params) s = s.split('{' + k + '}').join(params[k]);
  return s;
}

/** Name of a thing ({en, ms} object) in the current language. */
export function nm(obj) { return obj[lang()] ?? obj.en; }

// Letter names as they are spoken, so the speech engine says "bee" not "b".
const LETTER_SPEECH = {
  en: 'ay bee see dee ee eff gee aitch eye jay kay ell em en oh pee cue ar ess tee you vee double-you ex why zed'.split(' '),
  // Malay letter names (ejaan rumi): a, bi, si, di, i, ef, ji, hec, ai, je, ke, el, em, en, o, pi, kiu, ar, es, ti, yu, vi, dablyu, eks, wai, zed
  ms: 'a bi si di i ef ji hec ai je ke el em en o pi kiu ar es ti yu vi dablyu eks wai zed'.split(' '),
};
export function letterSpeech(L) {
  const i = L.toUpperCase().charCodeAt(0) - 65;
  if (i < 0 || i > 25) return L;
  return LETTER_SPEECH[lang()][i];
}
export function numberWord(n) { return NUMBER_WORDS[lang()][n] ?? String(n); }

// ---------- Utterances: text for the device voice + "parts" that map to recorded clips ----------
// A part is the normalised text of one recorded clip (letters use "L:X"). Sentences with blanks
// ("Which picture starts with {L}?") are recorded as their fixed pieces and joined with the slot clips.

/** Normalise text to the key of its recorded clip. */
export function clipKey(s) {
  return String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}:]+/gu, ' ').trim();
}

/** Split a template into literal pieces and slot names: "Tap the {C} balloon!" -> ["Tap the", {slot:"C"}, "balloon!"]. */
export function splitTemplate(str) {
  const out = [];
  str.split(/(\{[A-Z]\})/).forEach((piece) => {
    const m = piece.match(/^\{([A-Z])\}$/);
    if (m) out.push({ slot: m[1] });
    else if (clipKey(piece)) out.push(piece.trim());
  });
  return out;
}

/** Utterance for a letter, a number or a word, used to fill template slots. */
export const uL = (L) => ({ text: letterSpeech(L), parts: ['L:' + L.toUpperCase()] });
export const uN = (n) => ({ text: numberWord(n), parts: [clipKey(numberWord(n))] });
export const uW = (w) => ({ text: String(w), parts: [clipKey(w)] });

/** Utterance for a string key, with slot params (utterances, numbers or plain strings). */
export function u(key, params = {}) {
  const entry = STRINGS[key];
  if (!entry) return { text: key, parts: null };
  let s = entry[lang()] ?? entry.en;
  if (Array.isArray(s)) s = s[Math.floor(Math.random() * s.length)];
  const pieces = splitTemplate(s);
  const parts = [];
  let text = s;
  for (const p of pieces) {
    if (typeof p === 'string') { parts.push(clipKey(p)); continue; }
    let v = params[p.slot];
    if (typeof v === 'number') v = uN(v);
    else if (typeof v === 'string') v = uW(v);
    if (!v) return { text: t(key, params), parts: null };
    text = text.split('{' + p.slot + '}').join(v.text);
    if (v.parts) parts.push(...v.parts); else return { text, parts: null };
  }
  return { text, parts };
}

/** Join several utterances (or plain strings, which have no recording) into one. */
export function join(...list) {
  const items = list.flat().filter(Boolean);
  const text = items.map((x) => (typeof x === 'string' ? x : x.text)).join('. ');
  const parts = items.every((x) => typeof x !== 'string' && x.parts) ? items.flatMap((x) => x.parts) : null;
  return { text, parts };
}
