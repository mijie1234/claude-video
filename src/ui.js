// Small DOM helpers: element builder, toasts, dialogs, confetti, star bursts.
import { sfx } from './audio.js';
import { t } from './i18n.js';

export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const sk in v) { if (sk.startsWith('--')) e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; }
    }
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}

/** Big chunky 3D-looking button. */
export function btn(label, onClick, { cls = '', icon = null, color = null, sound = 'tap', title = null } = {}) {
  const b = el('button', { class: 'btn3d ' + cls, type: 'button', title: title || (typeof label === 'string' ? label : null), 'aria-label': title || (typeof label === 'string' ? label : null) },
    icon ? el('span', { class: 'btn-icon' }, icon) : null,
    label != null && label !== '' ? el('span', { class: 'btn-label' }, label) : null);
  if (color) b.style.setProperty('--c', color);
  b.addEventListener('click', (e) => {
    if (sound) sfx.play(sound);
    onClick && onClick(e);
  });
  return b;
}

let toastTimer = null;
export function toast(msg, ms = 2600) {
  let tEl = document.getElementById('toast');
  if (!tEl) { tEl = el('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.append(tEl); }
  tEl.textContent = msg;
  tEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => tEl.classList.remove('show'), ms);
}

/** Modal dialog. Returns {close}. */
export function modal(content, { onClose = null, cls = '', closable = true } = {}) {
  const back = el('div', { class: 'modal-back' });
  const box = el('div', { class: 'modal ' + cls, role: 'dialog' });
  const close = () => { back.classList.add('hide'); setTimeout(() => back.remove(), 200); onClose && onClose(); };
  if (closable) box.append(btn('', close, { cls: 'modal-x round', icon: '✖', title: t('close') }));
  box.append(content);
  back.append(box);
  if (closable) back.addEventListener('click', (e) => { if (e.target === back) close(); });
  document.body.append(back);
  return { close, box };
}

export function confirmDialog(msg) {
  return new Promise((resolve) => {
    let m;
    const done = (v) => { m.close(); resolve(v); };
    m = modal(el('div', { class: 'confirm' },
      el('p', { class: 'confirm-msg' }, msg),
      el('div', { class: 'row' },
        btn(t('yes'), () => done(true), { cls: 'green', icon: '✔' }),
        btn(t('no'), () => done(false), { cls: 'red', icon: '✖' }))), { closable: false });
  });
}

export function confetti(n = 90) {
  const layer = el('div', { class: 'confetti-layer' });
  const colors = ['#ff4d4d', '#ffd23f', '#3ecf5a', '#3d8bff', '#ff7ec4', '#a45cff', '#ff9a2e'];
  for (let i = 0; i < n; i++) {
    const p = el('i', { class: 'confetti' });
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.animationDuration = 2 + Math.random() * 1.6 + 's';
    p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
    p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    if (i % 3 === 0) p.style.borderRadius = '50%';
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 4200);
}

export function starBurst(x, y) {
  const layer = el('div', { class: 'burst', style: { left: x + 'px', top: y + 'px' } });
  for (let i = 0; i < 8; i++) {
    const s = el('span', {}, '⭐');
    s.style.setProperty('--a', (i * 45) + 'deg');
    layer.append(s);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 900);
}

export function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
