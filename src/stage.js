// Activity stage: shows question items in 3D, or as big DOM tiles when WebGL is unavailable.
import { scene3d } from './scene3d.js';
import { el } from './ui.js';

const SHAPE_EMOJI = { circle: '⚪', square: '⬜', triangle: '🔺', star: '⭐', heart: '❤️', rectangle: '▬', oval: '⬭', diamond: '🔷' };
const MODEL_EMOJI = { apple: '🍎', ball: '⚽', star: '⭐', fish: '🐟', duck: '🦆', flower: '🌸', cupcake: '🧁', block: '🟦', balloon: '🎈' };

export function createStage(container) {
  let pickFn = null;
  const use3d = scene3d.ok;
  let dom = null;
  const domItems = new Map();

  if (use3d) {
    scene3d.setMode('stage');
    scene3d.pickHandlers.stage = (spec, id) => pickFn && pickFn(spec, id);
  } else {
    dom = el('div', { class: 'stage2d' });
    container.append(dom);
  }

  function renderDom(specs, layout) {
    dom.innerHTML = '';
    domItems.clear();
    dom.className = 'stage2d layout-' + layout;
    let groupEl = null; let lastGroup = null;
    for (const s of specs) {
      let content;
      if (s.kind === 'letter' || s.kind === 'number' || s.kind === 'symbol') content = el('span', { class: 'big-text', style: { color: s.color || '#fff' } }, String(s.value));
      else if (s.kind === 'emoji') content = el('span', { class: 'emo' }, s.value, s.caption ? el('small', {}, s.caption) : null);
      else if (s.kind === 'shape') content = el('span', { class: 'shape2d shape-' + s.value, style: { background: s.color } });
      else if (s.kind === 'balloon') content = el('span', { class: 'emo', style: { filter: `drop-shadow(0 0 0 ${s.color})` } }, el('span', { class: 'balloon2d', style: { background: s.color } }));
      else content = el('span', { class: 'emo' }, MODEL_EMOJI[s.value] || SHAPE_EMOJI[s.value] || '⭐');
      const item = el('button', { class: 'item2d' + (s.hero ? ' hero' : '') + (s.pick === false ? ' nopick' : ''), type: 'button' }, content);
      if (s.pick !== false) item.addEventListener('click', () => pickFn && pickFn(s, s.id));
      domItems.set(s.id, item);
      if (layout === 'groups') {
        if (s.group !== lastGroup) { groupEl = el('div', { class: 'group2d' }); dom.append(groupEl); lastGroup = s.group; }
        groupEl.append(item);
      } else dom.append(item);
    }
  }

  return {
    show(specs, opts = {}) {
      if (use3d) { scene3d.setStageItems(specs, opts); scene3d.stageMascot(); } else renderDom(specs, opts.layout || 'row');
    },
    onPick(fn) { pickFn = fn; },
    anim(id, type) {
      if (use3d) { scene3d.animItem(id, type); return; }
      const it = domItems.get(id);
      if (!it) return;
      it.classList.remove('a-pop', 'a-correct', 'a-wrong', 'a-flyaway');
      void it.offsetWidth;
      it.classList.add('a-' + type);
    },
    highlight(id, on = true) {
      if (use3d) { scene3d.highlightItem(id, on); return; }
      domItems.get(id)?.classList.toggle('glow', on);
    },
    label(id, text) {
      if (use3d) { scene3d.labelItem(id, text); return; }
      const it = domItems.get(id);
      if (!it) return;
      it.querySelector('.count-badge')?.remove();
      it.append(el('b', { class: 'count-badge' }, text));
    },
    sparkle(id) { if (use3d) scene3d.stageSparkle(id); },
    mascot(action) { if (use3d) scene3d.mascot.play(action); },
    destroy() {
      pickFn = null;
      if (use3d) { scene3d.pickHandlers.stage = null; scene3d.clearStage(); } else dom?.remove();
    },
  };
}
