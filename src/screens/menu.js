// Main menu: four big 3D buttons in the meadow, Pip the mascot, language / sound / progress / parents.
import { el, btn, modal } from '../ui.js';
import { t, u, lang } from '../i18n.js';
import { speak, sfx, setMusic, unlockAudio } from '../audio.js';
import { scene3d } from '../scene3d.js';
import { state } from '../state.js';

export const MENU_ITEMS = () => [
  { id: 'abc', label: t('menuAbc'), emoji: '🔤', color: '#ff6b6b' },
  { id: 'math', label: t('menuMath'), emoji: '🔢', color: '#4d9bff' },
  { id: 'coloring', label: t('menuColor'), emoji: '🎨', color: '#ffb020' },
  { id: 'map', label: t('menuMap'), emoji: '🗺️', color: '#3ecf5a' },
];

export function mountMenu(root, { go }) {
  const screen = el('div', { class: 'screen menu' });
  const title = el('h1', { class: 'game-title' });
  const renderTitle = () => {
    title.innerHTML = '';
    t('title').split(' ').forEach((w, i) => title.append(el('span', { class: 'tw tw' + (i % 3) }, w)));
  };
  renderTitle();

  const starCount = el('span', { class: 'star-count' }, String(state.totalStars()));
  const langBtn = btn(lang() === 'ms' ? 'BM' : 'EN', () => chooseLanguage(), { cls: 'round lang', icon: '🌐', title: t('language') });
  const soundBtn = btn('', () => toggleSound(), { cls: 'round', icon: state.data.sound ? '🔊' : '🔇', title: t('sound') });
  const progressBtn = btn('', () => go('progress'), { cls: 'pill', icon: '🏆', title: t('progress') });
  progressBtn.append(starCount);
  const parentBtn = btn('', () => go('parents'), { cls: 'round', icon: '⚙️', title: t('parents') });

  const corner = el('div', { class: 'corner-left' }, langBtn, soundBtn);
  const cornerR = el('div', { class: 'corner-right' }, progressBtn, parentBtn);
  const bubble = el('div', { class: 'speech-bubble' }, t('menuHello'));
  screen.append(title, corner, cornerR, bubble);

  // Fallback big HTML buttons when 3D is unavailable.
  let fallback = null;
  const renderFallback = () => {
    if (scene3d.ok) return;
    fallback?.remove();
    fallback = el('div', { class: 'menu-fallback' }, ...MENU_ITEMS().map((it) =>
      btn(it.label, () => go(it.id), { icon: it.emoji, cls: 'menu-big', color: it.color })));
    screen.append(fallback);
  };
  renderFallback();

  root.append(screen);

  if (scene3d.ok) {
    scene3d.buildMenu(MENU_ITEMS(), (id) => { sfx.play('tap'); go(id); });
    scene3d.setMode('menu');
    scene3d.onMascotTap = () => { scene3d.mascot.play('jump'); sfx.play('pop'); speak(u('menuHello')); };
  }

  // position bubble near mascot each frame
  const off = scene3d.ok ? scene3d.onFrame(() => {
    const portrait = window.innerWidth / window.innerHeight < 0.85;
    bubble.classList.toggle('bottom', portrait);
    if (portrait) { bubble.style.left = ''; bubble.style.top = ''; return; }
    const m = scene3d.mascot.group.position;
    const p = scene3d.toScreen(m.clone().setY(m.y + 3.2 * scene3d.mascot.group.scale.y));
    const half = bubble.offsetWidth / 2 + 8;
    bubble.style.left = Math.max(half, Math.min(window.innerWidth - half, p.x)) + 'px';
    bubble.style.top = Math.max(80, p.y - 10) + 'px';
  }) : null;
  if (!scene3d.ok) bubble.classList.add('static');

  const hideBubble = setTimeout(() => bubble.classList.add('fade'), 7000);
  speak(u('menuHello'));

  function relabel() {
    renderTitle();
    bubble.textContent = t('menuHello');
    langBtn.querySelector('.btn-label').textContent = lang() === 'ms' ? 'BM' : 'EN';
    if (scene3d.ok) scene3d.updateMenuLabels(MENU_ITEMS());
    renderFallback();
  }

  function chooseLanguage() {
    let m;
    const pickLang = (l) => {
      state.set({ lang: l });
      document.documentElement.lang = l;
      m.close();
      relabel();
      bubble.classList.remove('fade');
      speak(u('menuHello'));
    };
    m = modal(el('div', { class: 'lang-pick' },
      el('h2', {}, 'Bahasa / Language'),
      el('div', { class: 'row' },
        btn('Bahasa Melayu', () => pickLang('ms'), { cls: 'big', icon: '🇲🇾' }),
        btn('English', () => pickLang('en'), { cls: 'big', icon: '🇬🇧' }))));
  }

  function toggleSound() {
    const on = !state.data.sound;
    state.set({ sound: on, voice: on });
    setMusic(on);
    if (on) unlockAudio();
    soundBtn.querySelector('.btn-icon').textContent = on ? '🔊' : '🔇';
  }

  return () => {
    clearTimeout(hideBubble);
    off && off();
    scene3d.onMascotTap = null;
    screen.remove();
  };
}
