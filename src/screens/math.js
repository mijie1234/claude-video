// Math Adventure: counting, numbers, shapes, colors, comparing, adding, taking away, patterns.
import { el, btn } from '../ui.js';
import { t, u, join } from '../i18n.js';
import { speak, stopSpeech } from '../audio.js';
import { runQuiz } from './quiz.js';
import { awardPractice } from '../rewards.js';
import { scene3d } from '../scene3d.js';
import { state } from '../state.js';
import { allowed, showFullVersion } from '../edition.js';

export function mountMath(root, { go }) {
  let cleanupChild = null;
  const screen = el('div', { class: 'screen hub' });
  root.append(screen);

  const games = [
    { id: 'count', label: t('mathCount'), icon: '🍎', color: '#ff6b6b', age: 3 },
    { id: 'findNumber', label: t('mathNumbers'), icon: '🔢', color: '#4d9bff', age: 3 },
    { id: 'shape', label: t('mathShapes'), icon: '🔺', color: '#ffb020', age: 3 },
    { id: 'color', label: t('mathColors'), icon: '🎈', color: '#ff7ec4', age: 3 },
    { id: 'compare', label: t('mathCompare'), icon: '⚖️', color: '#16c1c8', age: 4 },
    { id: 'add', label: t('mathAdd'), icon: '➕', color: '#3ecf5a', age: 5 },
    { id: 'sub', label: t('mathSub'), icon: '➖', color: '#a45cff', age: 5 },
    { id: 'pattern', label: t('mathPattern'), icon: '🔁', color: '#ff9a2e', age: 5 },
  ];

  function showHub() {
    cleanupChild?.();
    cleanupChild = null;
    screen.innerHTML = '';
    screen.classList.remove('playing');
    if (scene3d.ok) scene3d.setMode('studio');
    const age = state.data.age;
    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
        el('div', { class: 'top-title' }, t('mathTitle'))),
      el('div', { class: 'hub-sub' }, t('abcPick')),
      el('div', { class: 'card-grid many' }, ...games.map((g) => {
        if (!allowed('math', g.id)) return btn(g.label, showFullVersion, { cls: 'card demo-locked', icon: '🔒', color: g.color, sound: null });
        const b = btn(g.label, () => startQuiz(g), { cls: 'card' + (g.age > age ? ' later' : ''), icon: g.icon, color: g.color });
        if (g.age > age) b.append(el('span', { class: 'age-tag' }, t('forAge', { A: g.age })));
        return b;
      })),
    );
    speak(join(u('mathTitle'), u('abcPick')));
  }

  function startQuiz(g) {
    screen.innerHTML = '';
    screen.classList.add('playing');
    cleanupChild = runQuiz(screen, {
      title: g.label,
      type: g.id,
      total: 5,
      color: g.color,
      onExit: showHub,
      onComplete: (res) => ({
        badges: awardPractice('math', res.stars),
        buttons: [
          { label: t('again'), icon: '🔁', cls: 'green', action: () => startQuiz(g) },
          { label: t('back'), icon: '⬅', action: showHub },
        ],
      }),
    });
  }

  showHub();
  return () => { cleanupChild?.(); stopSpeech(); screen.remove(); };
}
