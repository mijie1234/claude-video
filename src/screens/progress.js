// Child-friendly progress screen: stars, worlds, badges.
import { el, btn } from '../ui.js';
import { t, u, uN, join } from '../i18n.js';
import { speak, stopSpeech } from '../audio.js';
import { state } from '../state.js';
import { WORLDS, BADGES } from '../data.js';
import { worldDone, worldStars, worldsCompleted } from '../rewards.js';
import { scene3d } from '../scene3d.js';

export function mountProgress(root, { go }) {
  if (scene3d.ok) scene3d.setMode('studio');
  const d = state.data;
  const total = state.totalStars();
  const screen = el('div', { class: 'screen progress' },
    el('div', { class: 'topbar' },
      btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
      el('div', { class: 'top-title' }, t('progress'))),
    el('div', { class: 'prog-body' },
      el('div', { class: 'big-stats' },
        el('div', { class: 'stat' }, el('span', { class: 'stat-icon' }, '⭐'), el('b', {}, total), el('small', {}, t('totalStars'))),
        el('div', { class: 'stat' }, el('span', { class: 'stat-icon' }, '🌍'), el('b', {}, `${worldsCompleted()}/5`), el('small', {}, t('worldsDone'))),
        el('div', { class: 'stat' }, el('span', { class: 'stat-icon' }, '🏅'), el('b', {}, `${d.badges.length}/${BADGES.length}`), el('small', {}, t('badges'))),
        el('div', { class: 'stat' }, el('span', { class: 'stat-icon' }, '🎨'), el('b', {}, d.gallery.length), el('small', {}, t('artworks')))),
      el('div', { class: 'world-row' }, ...WORLDS.map((w, i) => el('div', { class: 'world-chip' + (worldDone(i) ? ' done' : ''), style: { '--wc': w.color } },
        el('span', { class: 'wc-emoji' }, w.emoji),
        el('span', { class: 'wc-name' }, t(w.id)),
        el('span', { class: 'wc-stars' }, `⭐ ${worldStars(i)}/${w.missions.length * 3}`),
        worldDone(i) ? el('span', { class: 'wc-check' }, '✔') : null))),
      el('h2', { class: 'section-title' }, t('badges')),
      el('div', { class: 'badge-grid' }, ...BADGES.map((b) => {
        const on = d.badges.includes(b.id);
        return el('div', { class: 'badge' + (on ? ' on' : '') },
          el('span', { class: 'badge-icon' }, on ? b.icon : '❔'),
          el('span', { class: 'badge-name' }, t(b.name)));
      }))));
  root.append(screen);
  speak(join(u('totalStars'), uN(total)));
  return () => { stopSpeech(); screen.remove(); };
}
