// ABC Adventure: Learn A–Z explorer + three quiz games (letter match, first letter, spelling).
import { el, btn } from '../ui.js';
import { t, u, uL, uW, join, lang } from '../i18n.js';
import { speak, sfx, stopSpeech } from '../audio.js';
import { alphabet } from '../questions.js';
import { createStage } from '../stage.js';
import { runQuiz } from './quiz.js';
import { awardPractice } from '../rewards.js';
import { scene3d } from '../scene3d.js';
import { allowed, showFullVersion } from '../edition.js';

const COLORS = ['#ff4d4d', '#3d8bff', '#ffb020', '#3ecf5a', '#a45cff', '#ff7ec4', '#16c1c8'];

export function mountAbc(root, { go }) {
  let cleanupChild = null;
  const screen = el('div', { class: 'screen hub' });
  root.append(screen);

  function showHub() {
    cleanupChild?.();
    cleanupChild = null;
    screen.innerHTML = '';
    screen.classList.remove('playing');
    if (scene3d.ok) { scene3d.setMode('studio'); }
    const games = [
      { id: 'learn', label: t('abcLearn'), icon: '🔤', color: '#ff6b6b' },
      { id: 'matchPicture', label: t('abcMatch'), icon: '🖼️', color: '#4d9bff' },
      { id: 'firstLetter', label: t('abcFirst'), icon: '🅰️', color: '#ffb020' },
      { id: 'spell', label: t('abcSpell'), icon: '✏️', color: '#3ecf5a' },
    ];
    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
        el('div', { class: 'top-title' }, t('abcTitle'))),
      el('div', { class: 'hub-sub' }, t('abcPick')),
      el('div', { class: 'card-grid' }, ...games.map((g) =>
        allowed('abc', g.id)
          ? btn(g.label, () => (g.id === 'learn' ? showLearn() : startQuiz(g)), { cls: 'card', icon: g.icon, color: g.color })
          : btn(g.label, showFullVersion, { cls: 'card demo-locked', icon: '🔒', color: g.color, sound: null }))),
    );
    speak(join(u('abcTitle'), u('abcPick')));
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
        badges: awardPractice('abc', res.stars),
        buttons: [
          { label: t('again'), icon: '🔁', cls: 'green', action: () => startQuiz(g) },
          { label: t('back'), icon: '⬅', action: showHub },
        ],
      }),
    });
  }

  function showLearn() {
    screen.innerHTML = '';
    screen.classList.add('playing');
    let i = 0;
    const host = el('div', { class: 'stage-host' });
    const word = el('div', { class: 'learn-word' });
    const strip = el('div', { class: 'alpha-strip' });
    const prev = btn('', () => go2(i - 1), { cls: 'round nav prev', icon: '◀', title: t('back') });
    const next = btn('', () => go2(i + 1), { cls: 'round nav next', icon: '▶', title: t('next') });
    const wrap = el('div', { class: 'screen quiz learn' },
      el('div', { class: 'topbar' },
        btn('', () => { stage.destroy(); showHub(); }, { cls: 'round back', icon: '⬅', title: t('back') }),
        el('div', { class: 'top-title' }, t('abcLearn'))),
      el('div', { class: 'prompt-box' }, btn('', () => sayIt(), { cls: 'round speaker', icon: '🔊' }), el('div', { class: 'prompt-text' }, t('tapLetter'))),
      host, prev, next, word, strip);
    screen.append(wrap);
    const stage = createStage(host);
    const alpha = alphabet();
    alpha.forEach((a, k) => strip.append(btn(a.L, () => go2(k), { cls: 'alpha-btn', color: COLORS[k % COLORS.length] })));
    stage.onPick((spec) => {
      if (spec.id === 'letter') { stage.anim('letter', 'correct'); sfx.play('correct'); sayIt(); }
      else { stage.anim('pic', 'pop'); sfx.play('pop'); speak(uW(alpha[i].word)); }
    });

    function sayIt() {
      const a = alpha[i];
      speak(join(uL(a.L), u('isFor', { L: uL(a.L), W: uW(a.word) })));
    }
    function go2(k) {
      i = (k + alpha.length) % alpha.length;
      const a = alpha[i];
      stage.show([
        { id: 'letter', kind: 'letter', value: a.L, color: COLORS[i % COLORS.length], scale: 1.9 },
        { id: 'pic', kind: 'emoji', value: a.emoji, caption: a.word, scale: 1.5 },
      ], { layout: 'row', top: 0.24, bottom: 0.3 });
      word.innerHTML = '';
      word.append(
        el('span', { class: 'lw-main' }, `${a.L} — ${a.word}`),
        el('span', { class: 'lw-tr' }, `${lang() === 'ms' ? 'English' : 'BM'}: ${a.tr}`),
      );
      [...strip.children].forEach((b, k2) => b.classList.toggle('active', k2 === i));
      strip.children[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      sfx.play('whoosh');
      sayIt();
    }
    go2(0);
    cleanupChild = () => { stopSpeech(); stage.destroy(); };
  }

  showHub();
  return () => { cleanupChild?.(); stopSpeech(); screen.remove(); };
}
