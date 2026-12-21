// Parent area behind a simple grown-up gate: age, language, sound, learning summary, reset, privacy.
import { el, btn, toast, confirmDialog, shuffle, rand } from '../ui.js';
import { t, lang } from '../i18n.js';
import { setMusic, stopSpeech, hasMalayVoice, unlockAudio } from '../audio.js';
import { narrationReady } from '../narration.js';
import { state } from '../state.js';
import { WORLDS } from '../data.js';
import { worldsCompleted, missionsCompleted, worldStars } from '../rewards.js';
import { scene3d } from '../scene3d.js';
import { DEMO, BUY_URL } from '../edition.js';

export function mountParents(root, { go }) {
  if (scene3d.ok) scene3d.setMode('studio');
  const screen = el('div', { class: 'screen parents' });
  root.append(screen);

  function gate() {
    screen.innerHTML = '';
    const a = rand(3, 9); const b = rand(3, 9);
    const ans = a * b;
    const opts = shuffle([ans, ans + rand(1, 5), Math.max(1, ans - rand(1, 5)), ans + 10]);
    const msg = el('div', { class: 'gate-msg' });
    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
        el('div', { class: 'top-title' }, t('parentGate'))),
      el('div', { class: 'panel gate' },
        el('div', { class: 'gate-icon' }, '🔐'),
        el('p', {}, t('parentQ', { A: a, B: b })),
        el('div', { class: 'row wrap' }, ...[...new Set(opts)].map((v) => btn(String(v), () => {
          if (v === ans) settings(); else { msg.textContent = t('parentWrong'); setTimeout(gate, 1200); }
        }, { cls: 'answer small' }))),
        msg));
  }

  function toggle(label, key, onChange) {
    const b = btn(`${label}: ${state.data[key] ? t('on') : t('off')}`, () => {
      const v = !state.data[key];
      state.set({ [key]: v });
      onChange && onChange(v);
      b.querySelector('.btn-label').textContent = `${label}: ${v ? t('on') : t('off')}`;
      b.classList.toggle('off', !v);
    }, { cls: 'toggle' + (state.data[key] ? '' : ' off') });
    return b;
  }

  function settings() {
    screen.innerHTML = '';
    const d = state.data;
    const ageRow = el('div', { class: 'row wrap' }, ...[3, 4, 5, 6].map((a) => {
      const b = btn(String(a), () => { state.set({ age: a }); [...ageRow.children].forEach((c) => c.classList.toggle('active', c === b)); }, { cls: 'age-btn' + (d.age === a ? ' active' : '') });
      return b;
    }));
    const langRow = el('div', { class: 'row wrap' },
      btn('Bahasa Melayu', () => { state.set({ lang: 'ms' }); settings(); }, { cls: 'lang-btn' + (lang() === 'ms' ? ' active' : '') }),
      btn('English', () => { state.set({ lang: 'en' }); settings(); }, { cls: 'lang-btn' + (lang() === 'en' ? ' active' : '') }));
    const summary = el('table', { class: 'summary' },
      el('tr', {}, el('td', {}, '⭐ ' + t('totalStars')), el('td', {}, state.totalStars())),
      el('tr', {}, el('td', {}, '🌍 ' + t('worldsDone')), el('td', {}, `${worldsCompleted()} / ${WORLDS.length}`)),
      el('tr', {}, el('td', {}, '🎯 ' + t('missionsDone')), el('td', {}, `${missionsCompleted()} / ${WORLDS.reduce((a, w) => a + w.missions.length, 0)}`)),
      el('tr', {}, el('td', {}, '🔤 ' + t('abcRounds')), el('td', {}, d.stats.abcRounds)),
      el('tr', {}, el('td', {}, '🔢 ' + t('mathRounds')), el('td', {}, d.stats.mathRounds)),
      el('tr', {}, el('td', {}, '✅ ' + t('correctAnswers')), el('td', {}, d.stats.correct || 0)),
      el('tr', {}, el('td', {}, '🏅 ' + t('badges')), el('td', {}, d.badges.length)),
      el('tr', {}, el('td', {}, '🎨 ' + t('artworks')), el('td', {}, d.gallery.length)),
      ...WORLDS.map((w, i) => el('tr', { class: 'sub' }, el('td', {}, `${w.emoji} ${t(w.id)}`), el('td', {}, `⭐ ${worldStars(i)} / ${w.missions.length * 3}`))));

    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
        el('div', { class: 'top-title' }, t('parentSettings'))),
      el('div', { class: 'panel settings' },
        el('h3', {}, '🎂 ' + t('childAge')), ageRow, el('p', { class: 'note' }, t('ageNote')),
        el('h3', {}, '🌐 ' + t('language')), langRow,
        lang() === 'ms' && !hasMalayVoice() && !narrationReady('ms') ? el('p', { class: 'note' }, t('noVoice')) : null,
        el('h3', {}, '🔊 ' + t('sound')),
        el('div', { class: 'row wrap' },
          toggle(t('sound'), 'sound'),
          toggle(t('music'), 'music', (v) => { setMusic(v); if (v) unlockAudio(); }),
          toggle(t('voice'), 'voice', (v) => { if (!v) stopSpeech(); })),
        DEMO ? el('div', { class: 'demo-info' },
          el('h3', {}, '🧭 ' + t('fullGrownTitle')), el('p', { class: 'note' }, t('fullGrownText')),
          el('a', { class: 'btn3d green fv-buy', href: BUY_URL, target: '_top' }, el('span', { class: 'btn-label' }, t('fullBuy')))) : null,
        el('h3', {}, '📈 ' + t('learning')), summary,
        el('h3', {}, '🛡️ Privacy / Privasi'), el('p', { class: 'note' }, t('privacy')),
        !state.storageOk ? el('p', { class: 'note warn' }, t('storageWarn')) : null,
        btn(t('resetProgress'), async () => {
          if (!(await confirmDialog(t('confirmResetAll')))) return;
          state.reset();
          toast(t('progressCleared'));
          settings();
        }, { cls: 'red', icon: '🗑️' })));
  }

  gate();
  return () => { stopSpeech(); screen.remove(); };
}
