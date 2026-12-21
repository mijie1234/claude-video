// Demo vs full edition. `VITE_EDITION=demo` builds the free demo: World 1 of the map plus a sample of each
// activity. Locked items show a child-friendly "ask a grown-up" screen; the purchase link only appears after
// the grown-up gate, never directly to the child.
import { el, btn, modal, shuffle, rand } from './ui.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';

export const DEMO = import.meta.env.VITE_EDITION === 'demo';
// Where the grown-up is sent to buy: the sales page's buy section (the demo is served from /demo/).
export const BUY_URL = import.meta.env.VITE_BUY_URL || '../#buy';

const ALLOWED = {
  abc: new Set(['learn', 'matchPicture']),
  math: new Set(['count', 'findNumber', 'shape']),
  coloring: new Set(['cat', 'car', 'fruits', 'pip']),
  world: new Set([0]),
};

/** Is this activity playable in this edition? kind: abc | math | coloring | world */
export function allowed(kind, id) {
  return !DEMO || ALLOWED[kind].has(id);
}

export function showFullVersion() {
  sfx.play('gentle');
  const body = el('div', { class: 'full-version' });
  const m = modal(body, { cls: 'full-modal' });

  function kid() {
    body.innerHTML = '';
    body.append(
      el('div', { class: 'fv-icon' }, '🔒✨'),
      el('h2', {}, t('fullTitle')),
      el('p', {}, t('fullAsk')),
      btn(t('parentGate'), gate, { cls: 'small', icon: '👪' }));
  }

  function gate() {
    body.innerHTML = '';
    const a = rand(3, 9); const b = rand(3, 9); const ans = a * b;
    const msg = el('div', { class: 'gate-msg' });
    body.append(
      el('div', { class: 'fv-icon' }, '🔐'),
      el('p', {}, t('parentQ', { A: a, B: b })),
      el('div', { class: 'row wrap' }, ...[...new Set(shuffle([ans, ans + rand(1, 5), Math.max(1, ans - rand(1, 5)), ans + 10]))]
        .map((v) => btn(String(v), () => (v === ans ? grownUp() : (msg.textContent = t('parentWrong'), setTimeout(kid, 1200))), { cls: 'answer small' }))),
      msg);
  }

  function grownUp() {
    body.innerHTML = '';
    body.append(
      el('div', { class: 'fv-icon' }, '🧭'),
      el('h2', {}, t('fullGrownTitle')),
      el('p', {}, t('fullGrownText')),
      el('a', { class: 'btn3d green fv-buy', href: BUY_URL, target: '_top' }, el('span', { class: 'btn-label' }, t('fullBuy'))));
  }

  kid();
  return m;
}

/** Small corner badge so grown-ups can tell the demo apart. */
export function demoBadge() {
  return DEMO ? el('div', { class: 'demo-badge' }, t('demoBadge')) : null;
}
