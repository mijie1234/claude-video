// Adventure Map: five floating 3D island worlds with missions, stars and unlocking.
import { el, btn, modal, toast, confetti } from '../ui.js';
import { t, u, join } from '../i18n.js';
import { speak, sfx, stopSpeech } from '../audio.js';
import { WORLDS } from '../data.js';
import { state } from '../state.js';
import { scene3d } from '../scene3d.js';
import { allowed, showFullVersion } from '../edition.js';
import { runQuiz } from './quiz.js';
import {
  worldUnlocked, worldDone, worldStars, missionUnlocked, currentWorldIndex, awardMission,
} from '../rewards.js';

export function mountMap(root, { go, params = {} }) {
  const screen = el('div', { class: 'screen map' });
  root.append(screen);
  let cleanupQuiz = null;
  let offFrame = null;
  let panel = null;
  let labels = [];

  function worldsForScene() {
    const cur = currentWorldIndex();
    return WORLDS.map((w, i) => ({ id: w.id, theme: w.theme, color: w.color, locked: !worldUnlocked(i) || !allowed('world', i), current: i === cur }));
  }

  function showMap(celebrate = null) {
    cleanupQuiz?.(); cleanupQuiz = null;
    screen.innerHTML = '';
    const total = el('span', { class: 'star-count' }, String(state.totalStars()));
    const top = el('div', { class: 'topbar' },
      btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
      el('div', { class: 'top-title' }, t('mapTitle')),
      el('div', { class: 'pill static' }, el('span', { class: 'btn-icon' }, '⭐'), total));
    const tip = el('div', { class: 'map-tip' }, t('mapTip'));
    screen.append(top, tip);

    labels = WORLDS.map((w, i) => {
      const unlocked = worldUnlocked(i) && allowed('world', i);
      const stars = worldStars(i);
      const max = w.missions.length * 3;
      const lb = el('button', { class: 'island-label' + (unlocked ? '' : ' locked') + (worldDone(i) ? ' done' : ''), type: 'button' },
        el('span', { class: 'il-name' }, (unlocked ? '' : '🔒 ') + t(w.id)),
        el('span', { class: 'il-stars' }, `⭐ ${stars}/${max}`));
      lb.addEventListener('click', () => openWorld(i));
      screen.append(lb);
      return lb;
    });

    if (scene3d.ok) {
      scene3d.buildMap(worldsForScene(), (id, i) => { sfx.play('tap'); openWorld(i); });
      scene3d.setMode('map');
      offFrame?.();
      offFrame = scene3d.onFrame(() => {
        // keep every label fully on screen (measure first, then move)
        const portrait = window.innerWidth / window.innerHeight < 0.9;
        const sizes = labels.map((lb) => [lb.offsetWidth, lb.offsetHeight]);
        labels.forEach((lb, i) => {
          const p = scene3d.islandScreenPos(i);
          if (!p) return;
          const [w, h] = sizes[i];
          // on phones, nudge labels outward so they don't cover the island on the other side
          const nudge = portrait ? Math.sign(p.x - window.innerWidth / 2) * w * 0.18 : 0;
          const x = Math.max(8, Math.min(window.innerWidth - w - 8, p.x - w / 2 + nudge));
          const y = Math.min(window.innerHeight - h - 10, p.y);
          lb.style.transform = `translate(${x}px, ${y}px)`;
        });
      });
    } else {
      screen.classList.add('flat');
    }

    if (celebrate != null) celebrateWorld(celebrate);
    else speak(u('mapTip'));
  }

  function openWorld(i) {
    const w = WORLDS[i];
    if (!allowed('world', i)) { showFullVersion(); return; }
    if (!worldUnlocked(i)) {
      sfx.play('gentle');
      toast('🔒 ' + t('locked'));
      speak(u('locked'));
      return;
    }
    if (scene3d.ok) { scene3d.currentWorld = i; scene3d.placeMascotOnIsland(i, true); }
    const list = el('div', { class: 'mission-list' });
    w.missions.forEach((m, k) => {
      const stars = state.data.missionStars[m.id] || 0;
      const open = missionUnlocked(i, k);
      const b = btn('', () => {
        if (!open) { sfx.play('gentle'); speak(u('locked')); return; }
        panel.close();
        startMission(i, k);
      }, { cls: 'mission' + (open ? '' : ' locked') + (stars ? ' done' : '') });
      b.append(
        el('span', { class: 'm-num' }, open ? String(k + 1) : '🔒'),
        el('span', { class: 'm-name' }, t(m.name)),
        el('span', { class: 'm-stars' }, ...[0, 1, 2].map((s) => el('i', { class: s < stars ? 'on' : '' }, '★'))));
      list.append(b);
    });
    panel = modal(el('div', { class: 'world-panel', style: { '--wc': w.color } },
      el('div', { class: 'wp-emoji' }, w.emoji),
      el('h2', {}, t(w.id)),
      el('p', { class: 'wp-desc' }, t(w.id + 'd')),
      el('div', { class: 'wp-label' }, t('missions')),
      list), { cls: 'world-modal' });
    speak(join(u(w.id), u(w.id + 'd')));
  }

  function startMission(wi, mi) {
    const w = WORLDS[wi];
    const m = w.missions[mi];
    screen.innerHTML = '';
    offFrame?.(); offFrame = null;
    const total = state.data.age <= 3 ? 3 : 4;
    cleanupQuiz = runQuiz(screen, {
      title: `${t(w.id)} · ${t('mission')} ${mi + 1}`,
      type: m.type,
      qopts: m.opts,
      total,
      color: w.color,
      onExit: () => showMap(),
      onComplete: (res) => {
        const { badges, worldJustCompleted } = awardMission(wi, m.id, res.stars);
        const buttons = [];
        const hasNext = mi + 1 < w.missions.length;
        if (worldJustCompleted) {
          buttons.push({ label: t('backToMap'), icon: '🗺️', cls: 'green', action: () => showMap(wi) });
        } else {
          if (hasNext) buttons.push({ label: t('nextMission'), icon: '▶', cls: 'green', action: () => startMission(wi, mi + 1) });
          buttons.push({ label: t('backToMap'), icon: '🗺️', action: () => showMap() });
        }
        buttons.push({ label: t('again'), icon: '🔁', action: () => startMission(wi, mi) });
        return {
          badges,
          buttons,
          message: worldJustCompleted ? '🎉 ' + t('worldComplete') : null,
          messageSpeech: worldJustCompleted ? u('worldComplete') : null,
        };
      },
    });
  }

  function celebrateWorld(wi) {
    const w = WORLDS[wi];
    const next = WORLDS[wi + 1];
    if (next && !allowed('world', wi + 1)) return celebrateDemoEnd(w, next);
    sfx.play('fanfare');
    confetti(140);
    if (scene3d.ok) {
      scene3d.mascot.play('celebrate');
      if (next) setTimeout(() => { scene3d.currentWorld = wi + 1; scene3d.placeMascotOnIsland(wi + 1, true); }, 2300);
    }
    const msg = next ? `${t('unlocked')} ${t(next.id)}!` : t('allComplete');
    modal(el('div', { class: 'celebrate' },
      el('div', { class: 'cel-emoji' }, w.emoji, '🎉'),
      el('h2', {}, `${t(w.id)} — ${t('worldComplete')}`),
      el('p', {}, msg),
      next ? el('div', { class: 'cel-next', style: { '--wc': next.color } }, next.emoji, ' ', t(next.id)) : el('div', { class: 'cel-next' }, '🏆')),
    { cls: 'celebrate-modal' });
    speak(next ? join(u('worldComplete'), u('unlocked'), u(next.id)) : join(u('worldComplete'), u('allComplete')));
  }

  // Demo edition: World 1 done, the next world is in the full game.
  function celebrateDemoEnd(w, next) {
    sfx.play('fanfare');
    confetti(140);
    if (scene3d.ok) scene3d.mascot.play('celebrate');
    const m = modal(el('div', { class: 'celebrate' },
      el('div', { class: 'cel-emoji' }, w.emoji, '🎉'),
      el('h2', {}, `${t(w.id)} — ${t('worldComplete')}`),
      el('div', { class: 'cel-next', style: { '--wc': next.color } }, '🔒 ', next.emoji, ' ', t(next.id)),
      el('p', {}, t('fullAsk')),
      btn(t('parentGate'), () => { m.close(); showFullVersion(); }, { cls: 'small', icon: '👪' })),
    { cls: 'celebrate-modal' });
    speak(u('worldComplete'));
  }

  showMap(params.celebrate ?? null);
  return () => { cleanupQuiz?.(); offFrame?.(); stopSpeech(); document.querySelectorAll('.modal-back').forEach((m) => m.remove()); screen.remove(); };
}
