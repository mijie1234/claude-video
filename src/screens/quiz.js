// Generic question runner used by ABC, Math practice and Adventure Map missions.
import { el, btn, confetti, sleep, starBurst } from '../ui.js';
import { t, numberWord } from '../i18n.js';
import { speak, sfx, stopSpeech } from '../audio.js';
import { makeQuestion } from '../questions.js';
import { createStage } from '../stage.js';
import { state } from '../state.js';
import { BADGES } from '../data.js';

/**
 * opts: { title, type, qopts, total, color, onExit(), onComplete(result) -> {buttons:[{label,icon,cls,action}], badges:[]} }
 */
export function runQuiz(root, opts) {
  const { title, type, qopts = {}, total = 5 } = opts;
  let index = 0;
  let mistakes = 0;
  let q = null;
  let tries = 0;
  let locked = false;
  let destroyed = false;
  let counted = new Set();
  let spellPos = 0;

  const screen = el('div', { class: 'screen quiz' });
  const dots = el('div', { class: 'dots' });
  const top = el('div', { class: 'topbar' },
    btn('', () => { cleanup(); opts.onExit(); }, { cls: 'round back', icon: '⬅', title: t('back') }),
    el('div', { class: 'top-title' }, title),
    dots);
  const promptText = el('div', { class: 'prompt-text' });
  const speaker = btn('', () => q && speak(q.speech), { cls: 'round speaker', icon: '🔊', title: t('voice') });
  const promptBox = el('div', { class: 'prompt-box' }, speaker, promptText);
  const slots = el('div', { class: 'slots' });
  const hint = el('div', { class: 'hint' });
  const answers = el('div', { class: 'answers' });
  const bubble = el('div', { class: 'feedback' });
  const stageHost = el('div', { class: 'stage-host' });
  screen.append(top, promptBox, slots, stageHost, hint, answers, bubble);
  root.append(screen);
  if (opts.color) screen.style.setProperty('--theme', opts.color);

  const stage = createStage(stageHost);
  stage.onPick(onPick);

  function renderDots() {
    dots.innerHTML = '';
    for (let i = 0; i < total; i++) dots.append(el('span', { class: 'dot' + (i < index ? ' done' : i === index ? ' now' : '') }, i < index ? '⭐' : ''));
  }

  async function next() {
    if (destroyed) return;
    if (index >= total) { finish(); return; }
    renderDots();
    tries = 0;
    locked = false;
    counted = new Set();
    spellPos = 0;
    try {
      q = makeQuestion(type, qopts);
    } catch (e) {
      console.error(e);
      q = makeQuestion('count', {});
    }
    window.__lewQ = q; // exposed for automated tests
    promptText.innerHTML = q.prompt;
    hint.textContent = q.hint || '';
    bubble.className = 'feedback';
    // slots (spelling)
    slots.innerHTML = '';
    if (q.slots) q.slots.forEach((c) => slots.append(el('span', { class: 'slot' + (c === '_' ? ' empty' : '') }, c === '_' ? '' : c)));
    slots.style.display = q.slots ? '' : 'none';
    // answers
    answers.innerHTML = '';
    if (q.answers) {
      for (const a of q.answers) {
        const b = btn(a.label, () => onButton(a, b), { cls: 'answer ' + (a.cls || ''), sound: 'pop' });
        b.dataset.value = String(a.value);
        answers.append(b);
      }
    }
    answers.style.display = q.answers ? '' : 'none';
    const bottom = q.answers ? (window.innerHeight < 560 ? 0.3 : 0.26) : 0.06;
    const topFrac = q.slots ? 0.34 : 0.24;
    stage.show(q.items, { layout: q.layout, bottom, top: topFrac });
    await sleep(350);
    if (destroyed) return;
    speak(q.speech);
    if (q.flyAway) {
      // subtraction: show the group, then some fly away
      await sleep(1800);
      if (destroyed) return;
      q.flyAway.forEach((id, i) => setTimeout(() => { stage.anim(id, 'flyaway'); sfx.play('whoosh'); }, i * 220));
      q.items = q.items.filter((it) => !q.flyAway.includes(it.id));
    }
  }

  function onPick(spec, id) {
    if (locked || !q) return;
    if (q.answerKey && spec[q.answerKey] !== undefined) {
      stage.anim(id, 'pop');
      check(spec[q.answerKey], { itemId: id });
      return;
    }
    if (q.countTap && spec.countable) {
      if (!counted.has(id)) {
        counted.add(id);
        stage.label(id, counted.size);
        sfx.play('count');
        speak(numberWord(counted.size), { rate: 1 });
      }
      stage.anim(id, 'pop');
      return;
    }
    stage.anim(id, 'pop');
    sfx.play('pop');
    if (spec.speak) speak(spec.speak);
  }

  function onButton(a, b) {
    if (locked || !q) return;
    if (q.kind === 'spell') {
      if (a.value === q.word[spellPos]) {
        b.disabled = true;
        b.classList.add('used');
        slots.children[spellPos].textContent = a.value;
        slots.children[spellPos].classList.remove('empty');
        slots.children[spellPos].classList.add('filled');
        spellPos++;
        sfx.play('count');
        speak(a.speak, { rate: 1 });
        if (spellPos >= q.word.length) success(null, b);
      } else {
        wrong(b);
      }
      return;
    }
    check(a.value, { button: b });
  }

  function check(value, { itemId = null, button = null } = {}) {
    if (value === q.correct) success(itemId, button);
    else wrong(button, itemId);
  }

  function correctItemIds() {
    if (!q.answerKey) return [];
    return q.items.filter((it) => it[q.answerKey] === q.correct).map((it) => it.id);
  }

  async function success(itemId, button) {
    locked = true;
    state.data.stats.correct = (state.data.stats.correct || 0) + 1;
    sfx.play('correct');
    if (button) {
      button.classList.add('right');
      const r = button.getBoundingClientRect();
      starBurst(r.left + r.width / 2, r.top + r.height / 2);
    }
    const ids = itemId ? [itemId] : correctItemIds();
    ids.forEach((id) => { stage.anim(id, 'correct'); stage.sparkle(id); });
    if (q.fillSlot != null) {
      const s = slots.children[q.fillSlot];
      s.textContent = q.correct; s.classList.remove('empty'); s.classList.add('filled');
    }
    if (q.revealAt) {
      const items = q.items.map((it) => (it.id === q.revealAt ? { ...it, value: q.correct, tileColor: '#c9ffcf' } : it));
      stage.show(items, { layout: q.layout, bottom: 0.26, top: 0.24 });
    }
    stage.mascot('jump');
    const great = t('great');
    bubble.innerHTML = '';
    bubble.append(el('span', { class: 'fb-big' }, '🌟 ' + great), q.praise ? el('span', { class: 'fb-small' }, q.praise) : '');
    bubble.className = 'feedback show good';
    index++;
    renderDots();
    const t0 = performance.now();
    await speak(great + (q.praiseSpeech ? '. ' + q.praiseSpeech : ''));
    const wait = Math.max(0, 1500 - (performance.now() - t0));
    await sleep(wait);
    if (!destroyed) next();
  }

  function wrong(button, itemId) {
    tries++;
    mistakes++;
    sfx.play('gentle');
    if (button) { button.classList.remove('shake'); void button.offsetWidth; button.classList.add('shake'); if (q.kind !== 'spell') { button.disabled = true; button.classList.add('dim'); } }
    if (itemId) stage.anim(itemId, 'wrong');
    stage.mascot('think');
    const msg = t('tryAgain');
    bubble.innerHTML = '';
    bubble.append(el('span', { class: 'fb-big' }, '💪 ' + msg));
    bubble.className = 'feedback show soft';
    speak(msg);
    if (tries >= 2) {
      // help: gently highlight the right answer
      correctItemIds().forEach((id) => stage.highlight(id, true));
      if (q.kind === 'spell') {
        const need = q.word[spellPos];
        [...answers.children].find((b) => !b.disabled && b.dataset.value === need)?.classList.add('glow');
      } else {
        [...answers.children].forEach((b) => { if (b.dataset.value === String(q.correct)) b.classList.add('glow'); });
      }
    }
    setTimeout(() => { if (!locked) bubble.className = 'feedback'; }, 2200);
  }

  function finish() {
    locked = true;
    renderDots();
    const stars = mistakes <= 2 ? 3 : 2; // never punishing: finishing always earns stars
    const result = { stars, mistakes, total };
    const extra = opts.onComplete ? opts.onComplete(result) : {};
    stage.mascot('celebrate');
    sfx.play('fanfare');
    confetti();
    showResult(result, extra || {});
  }

  function showResult(result, extra) {
    const starsRow = el('div', { class: 'result-stars' });
    for (let i = 0; i < 3; i++) starsRow.append(el('span', { class: 'rs' + (i < result.stars ? ' on' : '') }, '⭐'));
    const panel = el('div', { class: 'result-panel' },
      el('div', { class: 'result-title' }, t('roundDone')),
      starsRow,
      el('div', { class: 'result-sub' }, `${t('youEarned')} ${result.stars} ${t('stars')}!`),
      extra.message ? el('div', { class: 'result-msg' }, extra.message) : null,
      (extra.badges || []).length ? el('div', { class: 'result-badges' },
        el('div', { class: 'rb-title' }, t('newBadge')),
        ...(extra.badges.map((id) => {
          const bd = BADGES.find((x) => x.id === id);
          return bd ? el('div', { class: 'badge on pop' }, el('span', { class: 'badge-icon' }, bd.icon), el('span', { class: 'badge-name' }, t(bd.name))) : null;
        }))) : null,
      el('div', { class: 'row result-buttons' }, ...(extra.buttons || []).map((b) => btn(b.label, () => { cleanup(); b.action(); }, { icon: b.icon, cls: b.cls || '' }))));
    const back = el('div', { class: 'result-back' }, panel);
    screen.append(back);
    [...starsRow.children].forEach((s, i) => setTimeout(() => { s.classList.add('show'); if (i < result.stars) sfx.play('star'); }, 400 + i * 350));
    speak(t('roundDone') + ' ' + `${t('youEarned')} ${result.stars} ${t('stars')}!` + (extra.message ? ' ' + extra.message : ''));
  }

  function cleanup() {
    if (destroyed) return;
    destroyed = true;
    stopSpeech();
    stage.destroy();
    screen.remove();
  }

  next();
  return cleanup;
}
