// Little Explorer World — app entry: loading screen, first-run setup, router, error handling.
import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './style.css';
import { state } from './state.js';
import { t, u, lang } from './i18n.js';
import { el, btn, toast } from './ui.js';
import { unlockAudio, speak, sfx } from './audio.js';
import { demoBadge } from './edition.js';

const loadingFill = document.getElementById('loading-fill');
const loadingText = document.getElementById('loading-text');
const setLoad = (p, msg) => { if (loadingFill) loadingFill.style.width = Math.round(p * 100) + '%'; if (msg && loadingText) loadingText.textContent = msg; };

function fatal(err) {
  console.error(err);
  const l = document.getElementById('loading');
  if (l) l.remove();
  document.body.append(el('div', { class: 'fatal' },
    el('div', { style: { fontSize: '64px' } }, '🧭'),
    el('p', {}, 'Oops! Something went wrong. / Alamak! Ada masalah.'),
    el('button', { class: 'btn3d green', onclick: () => location.reload() }, '🔄 Reload / Muat semula')));
}

window.addEventListener('error', (e) => console.error('Error:', e.error || e.message));
window.addEventListener('unhandledrejection', (e) => console.error('Unhandled:', e.reason));

const ui = document.getElementById('ui');
let current = null;
let screens = null;
let scene3d = null;

function go(name, params = {}) {
  try {
    if (current) { current(); current = null; }
    document.querySelectorAll('.modal-back').forEach((m) => m.remove());
    ui.dataset.screen = name;
    const mount = screens[name] || screens.menu;
    current = mount(ui, { go, params });
  } catch (e) {
    console.error('Screen error', e);
    toast('⚠️ ' + (lang() === 'ms' ? 'Alamak! Cuba lagi.' : 'Oops! Please try again.'));
    if (name !== 'menu') go('menu');
  }
}

function welcome(onDone) {
  // First run: choose language and age (big buttons, minimal reading).
  const wrap = el('div', { class: 'screen welcome' });
  ui.append(wrap);
  const step1 = () => {
    wrap.innerHTML = '';
    wrap.append(el('div', { class: 'panel welcome-panel' },
      el('div', { class: 'wel-emoji' }, '🧭'),
      el('h1', { class: 'game-title small' }, el('span', { class: 'tw tw0' }, 'Little'), el('span', { class: 'tw tw1' }, 'Explorer'), el('span', { class: 'tw tw2' }, 'World')),
      el('h2', {}, 'Pilih bahasa · Choose a language'),
      el('div', { class: 'row' },
        btn('Bahasa Melayu', () => { unlockAudio(); state.set({ lang: 'ms' }); step2(); }, { cls: 'big', icon: '🇲🇾' }),
        btn('English', () => { unlockAudio(); state.set({ lang: 'en' }); step2(); }, { cls: 'big', icon: '🇬🇧' }))));
  };
  const step2 = () => {
    document.documentElement.lang = lang();
    wrap.innerHTML = '';
    wrap.append(el('div', { class: 'panel welcome-panel' },
      el('div', { class: 'wel-emoji' }, '🎂'),
      el('h2', {}, t('howOld')),
      el('div', { class: 'row age-row' }, ...[3, 4, 5, 6].map((a) =>
        btn(String(a), () => { state.set({ age: a }); sfx.play('correct'); wrap.remove(); onDone(); }, { cls: 'age-big', color: ['#ff6b6b', '#4d9bff', '#ffb020', '#3ecf5a'][a - 3] }))),
      el('p', { class: 'note' }, t('years'))));
    speak(u('howOld'));
  };
  step1();
}

function splash(onDone) {
  // Returning players: one tap to start (needed so the browser allows sound).
  const wrap = el('div', { class: 'screen splash' },
    el('h1', { class: 'game-title' }, ...t('title').split(' ').map((w, i) => el('span', { class: 'tw tw' + (i % 3) }, w))),
    btn(t('tapToStart'), () => { unlockAudio(); wrap.remove(); onDone(); }, { cls: 'big start pulse', icon: '▶' }));
  ui.append(wrap);
}

async function boot() {
  setLoad(0.1);
  state.load();
  document.documentElement.lang = state.data.lang || 'en';
  setLoad(0.25, state.data.lang ? t('loading') : 'Loading... / Memuatkan...');
  // Load the 3D engine + screens (code split keeps first paint fast).
  const [sceneMod, menu, abc, math, coloring, map, progress, parents] = await Promise.all([
    import('./scene3d.js'),
    import('./screens/menu.js'),
    import('./screens/abc.js'),
    import('./screens/math.js'),
    import('./screens/coloring.js'),
    import('./screens/map.js'),
    import('./screens/progress.js'),
    import('./screens/parents.js'),
  ]);
  setLoad(0.6);
  scene3d = sceneMod.scene3d;
  screens = {
    menu: menu.mountMenu, abc: abc.mountAbc, math: math.mountMath, coloring: coloring.mountColoring,
    map: map.mountMap, progress: progress.mountProgress, parents: parents.mountParents,
  };
  try { await document.fonts?.load('800 40px "Baloo 2"'); } catch { /* ignore */ }
  setLoad(0.75);
  const ok = scene3d.init(document.getElementById('scene'));
  if (!ok) document.body.classList.add('no3d');
  setLoad(1);
  await new Promise((r) => setTimeout(r, 250));
  const loading = document.getElementById('loading');
  loading.classList.add('done');
  setTimeout(() => loading.remove(), 600);
  if (!ok) setTimeout(() => toast(t('webglFail'), 4000), 800);
  if (!state.storageOk) setTimeout(() => toast(t('storageWarn'), 4500), 1500);

  // show the 3D menu behind the start overlay
  if (ok) {
    scene3d.buildMenu(menu.MENU_ITEMS(), () => {});
    scene3d.setMode('menu');
  }
  const start = () => {
    go('menu');
    const badge = demoBadge();
    if (badge) document.body.append(badge);
  };
  if (!state.data.lang) welcome(start); else splash(start);

  // Debug hook for automated testing only.
  window.__lew = { go, state, scene3d };
}

boot().catch(fatal);
