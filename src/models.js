// Cartoon 3D models built from simple primitives with toon shading (no external assets → fast loading).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json';

export const font = new FontLoader().parse(fontJson);

// 3-step gradient gives the "cartoon" toon-shaded look.
const gradientMap = (() => {
  const data = new Uint8Array([110, 190, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

const matCache = new Map();
export function toon(color, extra) {
  const key = extra ? null : (color && color.isColor ? '#' + color.getHexString() : String(color));
  if (key && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap, ...(extra || {}) });
  if (key) { m.userData.shared = true; matCache.set(key, m); }
  return m;
}

export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla","EmojiOne Color",sans-serif';
export const UI_FONT = '"Baloo 2","Comic Sans MS","Chalkboard SE","Trebuchet MS",sans-serif';

/** Free the GPU memory of an object that is gone for good. Cached resources (userData.shared) are kept. */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !o.isSprite && !o.geometry.userData.shared) o.geometry.dispose(); // all sprites share one geometry
    if (!o.material) return;
    const { map } = o.material;
    if (map && !map.userData.shared) map.dispose();
    if (!o.material.userData.shared) o.material.dispose();
  });
}

/** Remove and free every child of a group. */
export function clearGroup(group) {
  group.children.forEach(disposeTree);
  group.clear();
}

function mesh(geo, color, extra) {
  const m = new THREE.Mesh(geo, toon(color, extra));
  return m;
}

// ---------- Canvas textures ----------
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function wrapText(g, text, maxW) {
  const words = String(text).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

let blobTex = null;
export function blobShadow(radius = 0.6, opacity = 0.28) {
  if (!blobTex) {
    blobTex = canvasTexture(128, 128, (g) => {
      const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      grd.addColorStop(0, 'rgba(0,0,0,0.9)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 128, 128);
    });
    blobTex.userData.shared = true;
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

// ---------- Mascot: Pip the little explorer ----------
export class Mascot {
  constructor() {
    const g = new THREE.Group();
    this.group = g;
    const root = new THREE.Group(); // bounces
    g.add(root);
    this.root = root;

    const skin = '#ffd2a8';
    // legs + shoes
    for (const s of [-1, 1]) {
      const leg = mesh(new THREE.CapsuleGeometry(0.11, 0.25, 6, 12), '#3b6fd8');
      leg.position.set(0.17 * s, 0.3, 0);
      root.add(leg);
      const shoe = mesh(new THREE.SphereGeometry(0.15, 16, 12), '#7a4a2a');
      shoe.scale.set(1, 0.7, 1.4);
      shoe.position.set(0.17 * s, 0.1, 0.06);
      root.add(shoe);
    }
    // body (shirt) + explorer vest
    const body = mesh(new THREE.SphereGeometry(0.5, 24, 18), '#ff7a59');
    body.scale.set(1, 1.05, 0.9);
    body.position.y = 0.78;
    root.add(body);
    const vest = mesh(new THREE.SphereGeometry(0.52, 24, 18, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.5), '#e9b949');
    vest.scale.set(1, 1.05, 0.92);
    vest.position.y = 0.78;
    root.add(vest);
    // belt
    const belt = mesh(new THREE.TorusGeometry(0.46, 0.05, 8, 32), '#7a4a2a');
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.6;
    belt.scale.set(1, 0.9, 1);
    root.add(belt);
    // backpack
    const pack = mesh(new RoundedBoxGeometry(0.62, 0.62, 0.3, 3, 0.1), '#3cb371');
    pack.position.set(0, 0.85, -0.45);
    root.add(pack);
    const flap = mesh(new RoundedBoxGeometry(0.64, 0.25, 0.34, 3, 0.08), '#2e9a5e');
    flap.position.set(0, 1.08, -0.45);
    root.add(flap);

    // arms (pivot at shoulder)
    this.arms = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(0.47 * s, 1.0, 0);
      const arm = mesh(new THREE.CapsuleGeometry(0.09, 0.3, 6, 12), '#ff7a59');
      arm.position.y = -0.22;
      pivot.add(arm);
      const hand = mesh(new THREE.SphereGeometry(0.11, 14, 10), skin);
      hand.position.y = -0.45;
      pivot.add(hand);
      pivot.rotation.z = 0.35 * s;
      root.add(pivot);
      this.arms.push(pivot);
    }

    // head
    const head = new THREE.Group();
    head.position.y = 1.55;
    root.add(head);
    this.head = head;
    const face = mesh(new THREE.SphereGeometry(0.5, 32, 24), skin);
    head.add(face);
    // ears
    for (const s of [-1, 1]) {
      const ear = mesh(new THREE.SphereGeometry(0.11, 12, 10), skin);
      ear.position.set(0.48 * s, 0, 0);
      head.add(ear);
    }
    // eyes
    this.eyes = [];
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(0.17 * s, 0.06, 0.42);
      const white = mesh(new THREE.SphereGeometry(0.12, 16, 12), '#ffffff');
      white.scale.set(1, 1.15, 0.6);
      eye.add(white);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: '#2a1a12' }));
      pupil.position.set(0, -0.01, 0.06);
      pupil.scale.set(1, 1.15, 0.6);
      eye.add(pupil);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      shine.position.set(0.025, 0.035, 0.1);
      eye.add(shine);
      head.add(eye);
      this.eyes.push(eye);
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: '#ff9aa2', transparent: true, opacity: 0.7 }));
      cheek.position.set(0.3 * s, -0.12, 0.4);
      cheek.lookAt(cheek.position.clone().multiplyScalar(2));
      head.add(cheek);
    }
    // smile
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: '#8a2a1a' }));
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.12, 0.46);
    head.add(smile);
    this.smile = smile;
    // nose
    const nose = mesh(new THREE.SphereGeometry(0.05, 10, 8), '#ffb98a');
    nose.position.set(0, -0.02, 0.5);
    head.add(nose);
    // explorer hat
    const brim = mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.05, 32), '#c8914b');
    brim.position.y = 0.3;
    brim.rotation.x = -0.12;
    head.add(brim);
    const dome = mesh(new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#d9a35b');
    dome.position.y = 0.3;
    dome.rotation.x = -0.12;
    dome.scale.y = 0.85;
    head.add(dome);
    const band = mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.08, 32, 1, true), '#e2463c');
    band.position.y = 0.35;
    band.rotation.x = -0.12;
    head.add(band);

    const shadow = blobShadow(0.7);
    shadow.position.y = 0.01;
    g.add(shadow);
    this.shadow = shadow;

    this.action = null;
    this.blinkAt = 2;
  }

  play(name, dur) {
    const d = { wave: 1.6, jump: 0.9, celebrate: 2.2, think: 1.4, nod: 0.8, shake: 0.9 }[name] || 1;
    this.action = { name, t0: performance.now() / 1000, dur: dur || d };
  }

  update(t, dt) {
    const r = this.root;
    // idle breathing / bobbing
    r.position.y = Math.abs(Math.sin(t * 2.2)) * 0.05;
    r.rotation.set(0, 0, 0);
    r.scale.set(1, 1 + Math.sin(t * 4.4) * 0.015, 1);
    this.head.rotation.set(Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.5) * 0.25, Math.sin(t * 1.1) * 0.04);
    this.arms[0].rotation.set(0, 0, -0.35 - Math.sin(t * 2.2) * 0.05);
    this.arms[1].rotation.set(0, 0, 0.35 + Math.sin(t * 2.2) * 0.05);

    // blink
    this.blinkAt -= dt;
    const blink = this.blinkAt < 0.12 && this.blinkAt > 0;
    if (this.blinkAt < 0) this.blinkAt = 2 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = blink ? 0.1 : 1;

    const a = this.action;
    if (a) {
      const p = (t - a.t0) / a.dur;
      if (p >= 1) { this.action = null; } else {
        switch (a.name) {
          case 'wave':
            this.arms[1].rotation.z = 2.6 + Math.sin(p * Math.PI * 8) * 0.35;
            this.head.rotation.z = -0.12;
            break;
          case 'jump': {
            const h = Math.sin(p * Math.PI);
            r.position.y = h * 0.9;
            r.scale.set(1 + (1 - h) * 0.08 * (p < 0.15 ? 1 : 0), 1, 1);
            this.arms[0].rotation.z = -0.35 - h * 2.2;
            this.arms[1].rotation.z = 0.35 + h * 2.2;
            break;
          }
          case 'celebrate': {
            const k = (p * 3) % 1;
            r.position.y = Math.sin(k * Math.PI) * 0.8;
            r.rotation.y = p * Math.PI * 4;
            this.arms[0].rotation.z = -2.5 + Math.sin(t * 20) * 0.3;
            this.arms[1].rotation.z = 2.5 - Math.sin(t * 20) * 0.3;
            break;
          }
          case 'think':
            this.head.rotation.z = 0.25 * Math.sin(p * Math.PI);
            this.arms[1].rotation.z = 2.0 * Math.sin(p * Math.PI);
            this.arms[1].rotation.x = -0.6 * Math.sin(p * Math.PI);
            break;
          case 'nod':
            this.head.rotation.x = Math.sin(p * Math.PI * 4) * 0.25;
            break;
          case 'shake':
            this.head.rotation.y = Math.sin(p * Math.PI * 6) * 0.35;
            break;
          default: break;
        }
      }
    }
  }
}

// ---------- Small objects ----------
export function makeApple() {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.5, 24, 18), '#ff3b3b');
  body.scale.set(1.05, 0.95, 1.05);
  g.add(body);
  const stem = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.25, 8), '#7a4a2a');
  stem.position.y = 0.52;
  stem.rotation.z = 0.2;
  g.add(stem);
  const leaf = mesh(new THREE.SphereGeometry(0.14, 12, 8), '#3ecf5a');
  leaf.scale.set(1.4, 0.35, 0.7);
  leaf.position.set(0.15, 0.58, 0);
  leaf.rotation.z = 0.5;
  g.add(leaf);
  return g;
}

let ballMat = null;
export function makeBall(colors) {
  if (!ballMat) {
    const ballTex = canvasTexture(256, 128, (g) => {
      const cs = colors || ['#ff4d4d', '#ffffff', '#3d8bff', '#ffffff', '#ffd23f', '#ffffff'];
      cs.forEach((c, i) => { g.fillStyle = c; g.fillRect((i * 256) / cs.length, 0, 256 / cs.length + 1, 128); });
    });
    ballTex.userData.shared = true;
    ballMat = toon('#ffffff', { map: ballTex });
    ballMat.userData.shared = true;
  }
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), ballMat);
  return m;
}

function starShape(outer = 0.55, inner = 0.25, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r; const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function extrude(shape, depth = 0.25) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 24 });
  geo.center();
  return geo;
}

export function makeStar(color = '#ffd23f') {
  return mesh(extrude(starShape()), color);
}

export function makeFish(color = '#ff9a2e') {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.45, 24, 16), color);
  body.scale.set(1.15, 0.8, 0.45);
  g.add(body);
  const tail = mesh(new THREE.ConeGeometry(0.3, 0.4, 3), color);
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.6;
  tail.scale.z = 0.4;
  g.add(tail);
  const fin = mesh(new THREE.ConeGeometry(0.15, 0.3, 3), '#ffd23f');
  fin.position.set(0, 0.38, 0);
  fin.scale.z = 0.3;
  g.add(fin);
  for (const s of [-1, 1]) {
    const eye = mesh(new THREE.SphereGeometry(0.09, 12, 10), '#ffffff');
    eye.position.set(0.3, 0.08, 0.17 * s);
    g.add(eye);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#222' }));
    p.position.set(0.34, 0.08, 0.21 * s);
    g.add(p);
  }
  g.rotation.y = -0.5;
  return g;
}

export function makeDuck() {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.42, 24, 16), '#ffd23f');
  body.scale.set(1.2, 0.85, 0.95);
  body.position.y = -0.1;
  g.add(body);
  const tail = mesh(new THREE.ConeGeometry(0.15, 0.3, 12), '#ffd23f');
  tail.position.set(-0.5, 0.0, 0);
  tail.rotation.z = 1.0;
  g.add(tail);
  const head = mesh(new THREE.SphereGeometry(0.27, 20, 16), '#ffd23f');
  head.position.set(0.3, 0.35, 0);
  g.add(head);
  const beak = mesh(new THREE.ConeGeometry(0.1, 0.25, 12), '#ff8c1a');
  beak.rotation.z = -Math.PI / 2;
  beak.scale.set(1, 1, 0.6);
  beak.position.set(0.6, 0.3, 0);
  g.add(beak);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#222' }));
    eye.position.set(0.45, 0.42, 0.17 * s);
    g.add(eye);
  }
  const wing = mesh(new THREE.SphereGeometry(0.22, 12, 10), '#ffc21a');
  wing.scale.set(1.2, 0.6, 0.5);
  wing.position.set(-0.05, -0.02, 0.36);
  g.add(wing);
  g.rotation.y = -0.6;
  return g;
}

export function makeFlower(color = '#ff7ec4') {
  const g = new THREE.Group();
  const stem = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 8), '#3ecf5a');
  stem.position.y = -0.3;
  g.add(stem);
  const center = mesh(new THREE.SphereGeometry(0.15, 16, 12), '#ffd23f');
  center.position.y = 0.1;
  center.scale.z = 0.6;
  g.add(center);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = mesh(new THREE.SphereGeometry(0.15, 12, 10), color);
    petal.scale.set(1.2, 0.8, 0.4);
    petal.position.set(Math.cos(a) * 0.24, 0.1 + Math.sin(a) * 0.24, -0.02);
    petal.rotation.z = a;
    g.add(petal);
  }
  const leaf = mesh(new THREE.SphereGeometry(0.12, 10, 8), '#3ecf5a');
  leaf.scale.set(1.4, 0.5, 0.4);
  leaf.position.set(0.12, -0.35, 0);
  leaf.rotation.z = 0.5;
  g.add(leaf);
  return g;
}

export function makeCupcake() {
  const g = new THREE.Group();
  const cup = mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.45, 16), '#ff7ec4');
  cup.position.y = -0.22;
  g.add(cup);
  const f1 = mesh(new THREE.SphereGeometry(0.44, 20, 14), '#fff3f8');
  f1.scale.y = 0.55;
  f1.position.y = 0.05;
  g.add(f1);
  const f2 = mesh(new THREE.SphereGeometry(0.3, 18, 12), '#fff3f8');
  f2.scale.y = 0.6;
  f2.position.y = 0.25;
  g.add(f2);
  const cherry = mesh(new THREE.SphereGeometry(0.11, 14, 10), '#ff2f4f');
  cherry.position.y = 0.48;
  g.add(cherry);
  const sprinkleColors = ['#3d8bff', '#ffd23f', '#3ecf5a', '#a45cff'];
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    const s = mesh(new THREE.CapsuleGeometry(0.018, 0.05, 2, 4), sprinkleColors[i % 4]);
    s.position.set(Math.cos(a) * 0.3, 0.12 + (i % 3) * 0.06, Math.sin(a) * 0.3);
    s.rotation.set(a, a * 2, 0);
    g.add(s);
  }
  return g;
}

export function makeBlock(color = '#3d8bff') {
  return mesh(new RoundedBoxGeometry(0.85, 0.85, 0.85, 3, 0.12), color);
}

export function makeBalloon(color = '#ff4d4d') {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.45, 24, 18), color);
  b.scale.set(1, 1.2, 1);
  b.position.y = 0.2;
  g.add(b);
  const knot = mesh(new THREE.ConeGeometry(0.08, 0.12, 10), color);
  knot.position.y = -0.38;
  knot.rotation.x = Math.PI;
  g.add(knot);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
  shine.scale.set(0.8, 1.4, 0.5);
  shine.position.set(-0.18, 0.42, 0.36);
  g.add(shine);
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(Math.sin(i * 0.9) * 0.05, -0.44 - i * 0.08, 0));
  const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#666' }));
  g.add(string);
  return g;
}

export function shapeGeometry(kind) {
  const s = new THREE.Shape();
  switch (kind) {
    case 'circle': s.absarc(0, 0, 0.5, 0, Math.PI * 2, false); break;
    case 'square': s.moveTo(-0.45, -0.45); s.lineTo(0.45, -0.45); s.lineTo(0.45, 0.45); s.lineTo(-0.45, 0.45); s.closePath(); break;
    case 'rectangle': s.moveTo(-0.65, -0.35); s.lineTo(0.65, -0.35); s.lineTo(0.65, 0.35); s.lineTo(-0.65, 0.35); s.closePath(); break;
    case 'triangle': s.moveTo(0, 0.55); s.lineTo(0.55, -0.42); s.lineTo(-0.55, -0.42); s.closePath(); break;
    case 'oval': s.absellipse(0, 0, 0.62, 0.38, 0, Math.PI * 2, false, 0); break;
    case 'diamond': s.moveTo(0, 0.6); s.lineTo(0.42, 0); s.lineTo(0, -0.6); s.lineTo(-0.42, 0); s.closePath(); break;
    case 'heart':
      s.moveTo(0, -0.5);
      s.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.18);
      s.bezierCurveTo(-0.6, 0.45, -0.35, 0.55, -0.2, 0.52);
      s.bezierCurveTo(-0.08, 0.5, 0, 0.4, 0, 0.3);
      s.bezierCurveTo(0, 0.4, 0.08, 0.5, 0.2, 0.52);
      s.bezierCurveTo(0.35, 0.55, 0.6, 0.45, 0.6, 0.18);
      s.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5);
      break;
    case 'star': return extrude(starShape(0.6, 0.27));
    default: s.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
  }
  return extrude(s);
}

export function makeShape(kind, color) {
  return mesh(shapeGeometry(kind), color);
}

const textGeoCache = new Map();
export function makeText(str, color = '#ff4d4d', size = 1) {
  const key = str + '|' + size;
  let geo = textGeoCache.get(key);
  if (!geo) {
    geo = new TextGeometry(str, {
      font, size, depth: size * 0.32, curveSegments: 8,
      bevelEnabled: true, bevelThickness: size * 0.06, bevelSize: size * 0.045, bevelSegments: 3,
    });
    geo.center();
    geo.userData.shared = true;
    textGeoCache.set(key, geo);
  }
  return mesh(geo, color);
}

/** A thick rounded tile showing an emoji (and optional caption) on its face. */
export function makeEmojiTile(emoji, { color = '#ffffff', caption = null, size = 1.3 } = {}) {
  const g = new THREE.Group();
  const h = caption ? size * 1.25 : size;
  const box = mesh(new RoundedBoxGeometry(size, h, 0.3, 4, 0.14), color);
  g.add(box);
  const tex = canvasTexture(256, Math.round(256 * (h / size)), (c, w, hh) => {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `170px ${EMOJI_FONT}`;
    c.fillText(emoji, w / 2, caption ? 118 : hh / 2 + 8);
    if (caption) {
      c.font = `700 54px ${UI_FONT}`;
      c.fillStyle = '#3a2a5a';
      c.fillText(caption, w / 2, hh - 42);
    }
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.92, h * 0.92), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  face.position.z = 0.16;
  g.add(face);
  return g;
}

export function makeModel(name, color) {
  switch (name) {
    case 'apple': return makeApple();
    case 'ball': return makeBall();
    case 'star': return makeStar(color);
    case 'fish': return makeFish(color);
    case 'duck': return makeDuck();
    case 'flower': return makeFlower(color);
    case 'cupcake': return makeCupcake();
    case 'block': return makeBlock(color);
    case 'balloon': return makeBalloon(color);
    default: return makeStar(color);
  }
}

// ---------- Scenery ----------
export function makeTree(scale = 1, color = '#3ecf5a') {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 8), '#8b5a2b');
  trunk.position.y = 0.4;
  g.add(trunk);
  const c1 = mesh(new THREE.SphereGeometry(0.6, 16, 12), color);
  c1.position.y = 1.15;
  g.add(c1);
  const c2 = mesh(new THREE.SphereGeometry(0.42, 14, 10), color);
  c2.position.set(0.35, 0.95, 0.15);
  g.add(c2);
  const c3 = mesh(new THREE.SphereGeometry(0.38, 14, 10), color);
  c3.position.set(-0.32, 1.0, -0.1);
  g.add(c3);
  g.scale.setScalar(scale);
  return g;
}

export function makePine(scale = 1, color = '#2fa84f') {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 8), '#8b5a2b');
  trunk.position.y = 0.25;
  g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const c = mesh(new THREE.ConeGeometry(0.6 - i * 0.15, 0.7, 10), color);
    c.position.y = 0.7 + i * 0.4;
    g.add(c);
  }
  g.scale.setScalar(scale);
  return g;
}

export function makeHouse(wall = '#fff2d6', roof = '#ff6b5a') {
  const g = new THREE.Group();
  const b = mesh(new RoundedBoxGeometry(1, 0.8, 0.9, 2, 0.06), wall);
  b.position.y = 0.4;
  g.add(b);
  const r = mesh(new THREE.ConeGeometry(0.85, 0.6, 4), roof);
  r.position.y = 1.1;
  r.rotation.y = Math.PI / 4;
  g.add(r);
  const door = mesh(new RoundedBoxGeometry(0.25, 0.4, 0.05, 2, 0.03), '#8b5a2b');
  door.position.set(0, 0.2, 0.46);
  g.add(door);
  const win = mesh(new RoundedBoxGeometry(0.2, 0.2, 0.05, 2, 0.03), '#7fd3ff');
  win.position.set(0.3, 0.5, 0.46);
  g.add(win);
  return g;
}

export function makeCloud() {
  const g = new THREE.Group();
  const m = toon('#ffffff');
  [[0, 0, 0, 1], [0.9, -0.1, 0, 0.75], [-0.9, -0.15, 0, 0.7], [0.4, 0.45, 0, 0.7], [-0.35, 0.35, 0.1, 0.6]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
    s.position.set(x, y, z);
    g.add(s);
  });
  return g;
}

export function makeLollipop(c1 = '#ff4fa3', c2 = '#ffffff') {
  const g = new THREE.Group();
  const stick = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), '#ffffff');
  stick.position.y = 0.5;
  g.add(stick);
  const candy = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 24), c1);
  candy.rotation.x = Math.PI / 2;
  candy.position.y = 1.15;
  g.add(candy);
  const swirl = mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 24), c2);
  swirl.position.set(0, 1.15, 0.075);
  g.add(swirl);
  const swirl2 = mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 24), c2);
  swirl2.position.set(0, 1.15, -0.075);
  g.add(swirl2);
  return g;
}

export function makeRocket() {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.3, 0.32, 1.1, 20), '#f5f5ff');
  body.position.y = 0.75;
  g.add(body);
  const nose = mesh(new THREE.ConeGeometry(0.3, 0.5, 20), '#ff4d4d');
  nose.position.y = 1.55;
  g.add(nose);
  const win = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 20), '#7fd3ff');
  win.rotation.x = Math.PI / 2;
  win.position.set(0, 0.95, 0.3);
  g.add(win);
  for (let i = 0; i < 3; i++) {
    const fin = mesh(new THREE.BoxGeometry(0.06, 0.4, 0.3), '#ff4d4d');
    const a = (i / 3) * Math.PI * 2;
    fin.position.set(Math.sin(a) * 0.32, 0.35, Math.cos(a) * 0.32);
    fin.rotation.y = a;
    g.add(fin);
  }
  const flame = mesh(new THREE.ConeGeometry(0.2, 0.45, 12), '#ffb020');
  flame.rotation.x = Math.PI;
  flame.position.y = 0.0;
  g.add(flame);
  return g;
}

export function makePlanet(color = '#ff9a2e', ring = '#ffe08a') {
  const g = new THREE.Group();
  const p = mesh(new THREE.SphereGeometry(0.55, 24, 18), color);
  g.add(p);
  const r = mesh(new THREE.TorusGeometry(0.85, 0.06, 8, 40), ring);
  r.rotation.x = Math.PI / 2.4;
  g.add(r);
  return g;
}

export function makeCastle() {
  const g = new THREE.Group();
  const wall = '#f3e3ff';
  const roof = '#a45cff';
  const main = mesh(new RoundedBoxGeometry(1.5, 1.0, 1, 2, 0.05), wall);
  main.position.y = 0.5;
  g.add(main);
  const door = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16, 1, false, 0, Math.PI), '#8b5a2b');
  door.rotation.x = Math.PI / 2;
  door.rotation.z = Math.PI / 2;
  door.position.set(0, 0.2, 0.51);
  g.add(door);
  const towers = [[-0.85, 0.5], [0.85, 0.5], [-0.85, -0.4], [0.85, -0.4]];
  towers.forEach(([x, z], i) => {
    const h = i < 2 ? 1.6 : 1.9;
    const tw = mesh(new THREE.CylinderGeometry(0.28, 0.3, h, 16), wall);
    tw.position.set(x, h / 2, z);
    g.add(tw);
    const cone = mesh(new THREE.ConeGeometry(0.38, 0.6, 16), roof);
    cone.position.set(x, h + 0.3, z);
    g.add(cone);
    const flag = mesh(new THREE.BoxGeometry(0.25, 0.14, 0.02), '#ffd23f');
    flag.position.set(x + 0.13, h + 0.75, z);
    g.add(flag);
    const pole = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), '#666');
    pole.position.set(x, h + 0.7, z);
    g.add(pole);
  });
  const keep = mesh(new THREE.CylinderGeometry(0.4, 0.42, 1.6, 16), wall);
  keep.position.set(0, 1.2, -0.1);
  g.add(keep);
  const keepRoof = mesh(new THREE.ConeGeometry(0.55, 0.8, 16), '#ff7ec4');
  keepRoof.position.set(0, 2.4, -0.1);
  g.add(keepRoof);
  return g;
}

export function makePadlock() {
  const g = new THREE.Group();
  const body = mesh(new RoundedBoxGeometry(0.7, 0.55, 0.3, 3, 0.08), '#ffc94d');
  g.add(body);
  const shackle = mesh(new THREE.TorusGeometry(0.22, 0.07, 10, 20, Math.PI), '#b0b0c0');
  shackle.position.y = 0.27;
  g.add(shackle);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), new THREE.MeshBasicMaterial({ color: '#5a3a1a' }));
  hole.position.set(0, 0.02, 0.16);
  g.add(hole);
  return g;
}
