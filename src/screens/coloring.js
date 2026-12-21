// Coloring World: pick a page, tap-to-fill, eraser, reset, save to gallery, view & download artwork.
import { el, btn, toast, confirmDialog, modal, confetti } from '../ui.js';
import { t, u, join, nm } from '../i18n.js';
import { speak, sfx, stopSpeech } from '../audio.js';
import { PAGES, PALETTE } from '../coloring-pages.js';
import { allowed, showFullVersion } from '../edition.js';
import { state } from '../state.js';
import { checkBadges } from '../rewards.js';
import { scene3d } from '../scene3d.js';
import { BADGES } from '../data.js';

const MAX_GALLERY = 24;
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Build an SVG element for a page with given fills (inline styles so it can be exported). */
export function buildSvg(page, fills = {}, { interactive = false } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 400');
  svg.setAttribute('xmlns', SVG_NS);
  svg.innerHTML = page.svg;
  svg.querySelectorAll('[data-r]').forEach((n) => {
    n.setAttribute('fill', fills[n.dataset.r] || '#ffffff');
    n.setAttribute('stroke', '#2b2340');
    n.setAttribute('stroke-width', n.dataset.r === 'bg' ? '0' : '5');
    n.setAttribute('stroke-linejoin', 'round');
    if (interactive) n.style.cursor = 'pointer';
  });
  svg.querySelectorAll('.k').forEach((n) => { n.setAttribute('fill', '#2b2340'); n.style.pointerEvents = 'none'; });
  svg.querySelectorAll('.s').forEach((n) => {
    n.setAttribute('fill', 'none'); n.setAttribute('stroke', '#2b2340'); n.setAttribute('stroke-width', '5');
    n.setAttribute('stroke-linecap', 'round'); n.style.pointerEvents = 'none';
  });
  return svg;
}

// Inside the claude.ai artifact viewer a page may not start downloads itself: files go through the
// `downloads` capability. Elsewhere (local / normal hosting) a plain download link is used.
const inArtifact = typeof window.claude?.use === 'function';
const artifactDownloads = inArtifact ? Promise.resolve(window.claude.use('downloads')).catch(() => null) : Promise.resolve(null);

function svgToPngBlob(svg) {
  return new Promise((resolve, reject) => {
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1000; c.height = 1000;
      const g = c.getContext('2d');
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 1000, 1000);
      g.drawImage(img, 0, 0, 1000, 1000);
      c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
    };
    img.onerror = () => reject(new Error('image load failed'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  });
}

async function downloadPng(svg, name) {
  const filename = `${name}.png`;
  let blob;
  try { blob = await svgToPngBlob(svg); } catch (e) { console.warn(e); toast('⚠️ ' + t('downloadFailed')); return; }
  if (inArtifact) {
    const downloads = await artifactDownloads;
    if (!downloads) { toast('⚠️ ' + t('downloadFailed')); return; }
    try {
      await downloads.save({ filename, data: blob });
      sfx.play('star');
      toast('✅ ' + t('downloadDone'));
    } catch (err) {
      const code = err?.code;
      if (code === 'declined') return; // the grown-up said no: nothing to do
      if (code === 'rate_limited') toast('⏳ ' + t('downloadWait'));
      else if (code === 'host_unavailable') toast('💻 ' + t('downloadBrowser'));
      else { console.warn('download failed', err); toast('⚠️ ' + t('downloadFailed')); }
    }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function mountColoring(root, { go }) {
  const screen = el('div', { class: 'screen coloring' });
  root.append(screen);
  if (scene3d.ok) scene3d.setMode('studio');
  let category = 'catAnimals';

  function showPicker() {
    screen.innerHTML = '';
    const cats = ['catAnimals', 'catVehicles', 'catFood', 'catCharacters'];
    const tabs = el('div', { class: 'tabs' });
    const grid = el('div', { class: 'page-grid' });
    const renderGrid = () => {
      grid.innerHTML = '';
      [...tabs.children].forEach((b) => b.classList.toggle('active', b.dataset.cat === category));
      PAGES.filter((p) => p.cat === category).forEach((p) => {
        const open = allowed('coloring', p.id);
        const card = btn(nm(p.name), () => (open ? openPage(p) : showFullVersion()), { cls: 'page-card' + (open ? '' : ' demo-locked'), icon: open ? null : '🔒', sound: open ? 'tap' : null });
        card.prepend(buildSvg(p));
        grid.append(card);
      });
    };
    cats.forEach((c) => {
      const b = btn(t(c), () => { category = c; renderGrid(); }, { cls: 'tab' });
      b.dataset.cat = c;
      tabs.append(b);
    });
    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => go('menu'), { cls: 'round back', icon: '🏠', title: t('home') }),
        el('div', { class: 'top-title' }, t('colorTitle')),
        btn(t('myArt'), () => showGallery(), { cls: 'pill', icon: '🖼️' })),
      el('div', { class: 'hub-sub' }, t('colorPick')),
      tabs, grid);
    renderGrid();
  }

  function openPage(page, existing = null) {
    screen.innerHTML = '';
    const fills = existing ? { ...existing.fills } : {};
    let color = PALETTE[0];
    let eraser = false;
    let dirty = false;
    const svg = buildSvg(page, fills, { interactive: true });
    const board = el('div', { class: 'board' }, svg);
    const current = el('span', { class: 'current-color' });
    const palette = el('div', { class: 'palette' });
    const setColor = (c) => {
      color = c; eraser = false;
      current.style.background = c;
      eraserBtn.classList.remove('active');
      [...palette.children].forEach((p) => p.classList.toggle('active', p.dataset.c === c));
    };
    PALETTE.forEach((c) => {
      const pot = el('button', { class: 'pot', type: 'button', 'aria-label': c, style: { '--pc': c } });
      pot.dataset.c = c;
      pot.addEventListener('click', () => { sfx.play('tap'); setColor(c); });
      palette.append(pot);
    });
    const eraserBtn = btn(t('eraser'), () => {
      eraser = !eraser;
      eraserBtn.classList.toggle('active', eraser);
      [...palette.children].forEach((p) => p.classList.toggle('active', !eraser && p.dataset.c === color));
    }, { cls: 'tool', icon: '🧽' });
    const resetBtn = btn(t('reset'), async () => {
      if (!(await confirmDialog(t('confirmReset')))) return;
      Object.keys(fills).forEach((k) => delete fills[k]);
      svg.querySelectorAll('[data-r]').forEach((n) => n.setAttribute('fill', '#ffffff'));
      sfx.play('whoosh');
    }, { cls: 'tool', icon: '🔄' });
    const saveBtn = btn(t('save'), () => save(), { cls: 'tool green', icon: '💾' });

    svg.addEventListener('click', (e) => {
      const n = e.target.closest('[data-r]');
      if (!n) return;
      const c = eraser ? '#ffffff' : color;
      n.setAttribute('fill', c);
      if (eraser) delete fills[n.dataset.r]; else fills[n.dataset.r] = c;
      dirty = true;
      sfx.play(eraser ? 'whoosh' : 'splash');
      // little splash ring where the child tapped
      const r = board.getBoundingClientRect();
      const ring = el('i', { class: 'paint-ring', style: { left: (e.clientX - r.left) + 'px', top: (e.clientY - r.top) + 'px', borderColor: c === '#ffffff' ? '#ccc' : c } });
      board.append(ring);
      setTimeout(() => ring.remove(), 600);
    });

    function save() {
      const d = state.data;
      const date = Date.now();
      if (existing) {
        const it = d.gallery.find((g) => g.id === existing.id);
        if (it) { it.fills = { ...fills }; it.date = date; }
      } else {
        existing = { id: 'a' + date, page: page.id, fills: { ...fills }, date };
        d.gallery.push(existing);
        if (d.gallery.length > MAX_GALLERY) { d.gallery.shift(); toast(t('galleryFull')); }
      }
      d.stats.artSaved = (d.stats.artSaved || 0) + 1;
      const ok = state.save();
      dirty = false;
      sfx.play('fanfare');
      confetti(50);
      toast(ok ? '✅ ' + t('saved') : '⚠️ ' + t('storageWarn'));
      speak(join(u('great'), u('saved')));
      const badges = checkBadges();
      badges.forEach((id) => {
        const b = BADGES.find((x) => x.id === id);
        if (b) setTimeout(() => toast(`${b.icon} ${t('newBadge')} ${t(b.name)}`, 3500), 1200);
      });
    }

    screen.append(
      el('div', { class: 'topbar' },
        btn('', async () => {
          if (dirty && Object.keys(fills).length && (await confirmDialog(t('save') + '?'))) save();
          showPicker();
        }, { cls: 'round back', icon: '⬅', title: t('back') }),
        el('div', { class: 'top-title' }, nm(page.name)),
        current),
      el('div', { class: 'color-layout' },
        board,
        el('div', { class: 'side' }, palette, el('div', { class: 'tools' }, eraserBtn, resetBtn, saveBtn))));
    setColor(PALETTE[0]);
    speak(u('colorTip'));
  }

  function showGallery() {
    screen.innerHTML = '';
    const grid = el('div', { class: 'page-grid gallery' });
    const items = [...state.data.gallery].reverse();
    if (!items.length) grid.append(el('div', { class: 'empty-note' }, '🎨 ' + t('noArt')));
    items.forEach((g) => {
      const page = PAGES.find((p) => p.id === g.page);
      if (!page) return;
      const card = btn(new Date(g.date).toLocaleDateString(), () => viewArt(g, page), { cls: 'page-card' });
      card.prepend(buildSvg(page, g.fills));
      grid.append(card);
    });
    screen.append(
      el('div', { class: 'topbar' },
        btn('', () => showPicker(), { cls: 'round back', icon: '⬅', title: t('back') }),
        el('div', { class: 'top-title' }, t('myArt'))),
      grid);
    speak(u('myArt'));
  }

  function viewArt(g, page) {
    const svg = buildSvg(page, g.fills);
    const dlBtn = btn(t('download'), () => downloadPng(svg, `little-explorer-${page.id}`), { icon: '⬇️' });
    // In the artifact viewer, only offer the button where saving is actually possible.
    if (inArtifact) {
      dlBtn.style.display = 'none';
      artifactDownloads.then((d) => { if (d) dlBtn.style.display = ''; });
    }
    let m;
    m = modal(el('div', { class: 'art-view' },
      el('div', { class: 'art-frame' }, svg),
      el('div', { class: 'row' },
        btn(t('edit'), () => { m.close(); openPage(page, g); }, { icon: '🖌️', cls: 'green' }),
        dlBtn,
        btn(t('del'), async () => {
          if (!(await confirmDialog(t('confirmDelete')))) return;
          state.data.gallery = state.data.gallery.filter((x) => x.id !== g.id);
          state.save();
          m.close();
          showGallery();
        }, { icon: '🗑️', cls: 'red' }))));
  }

  showPicker();
  speak(u('colorPick'));
  return () => { stopSpeech(); screen.remove(); };
}
