// The single shared 3D world: sky, meadow, 3D main menu, adventure map islands and the activity stage.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  toon, Mascot, makeCloud, makeTree, makePine, makeHouse, makeLollipop, makeRocket, makePlanet, makeCastle,
  makePadlock, makeFlower, makeStar, makeText, makeEmojiTile, makeModel, makeShape, makeBalloon, canvasTexture,
  blobShadow, wrapText, disposeTree, clearGroup, EMOJI_FONT, UI_FONT,
} from './models.js';

const MAP_X = 80;    // map area offset
const STAGE_X = -80; // activity stage offset
const STUDIO_FRAME = 0.095; // seconds between frames when the 3D is only a background (about 10 per second)

function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

class Scene3D {
  constructor() {
    this.ok = false;
    this.frameHooks = new Set();
    this.mode = 'menu';
    this.pickHandlers = { menu: null, map: null, stage: null };
    this.clock = new THREE.Clock();
    this.lastFrame = 0;
  }

  init(canvas) {
    try {
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) throw new Error('WebGL not supported');
      this.renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.warn('3D unavailable:', e);
      this.ok = false;
      canvas.style.display = 'none';
      return false;
    }
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog('#bfe9ff', 60, 160);
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    this.camera.position.set(0, 2, 14);
    this.camTarget = new THREE.Vector3(0, 1, 0);
    this.camTween = null;

    // Lights
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#88b56a', 1.4));
    const sun = new THREE.DirectionalLight('#ffffff', 1.6);
    sun.position.set(5, 10, 7);
    this.scene.add(sun);

    this.buildSky();
    this.buildGround();
    this.mascot = new Mascot();
    this.scene.add(this.mascot.group);

    this.menuGroup = new THREE.Group();
    this.scene.add(this.menuGroup);
    this.mapGroup = new THREE.Group();
    this.mapGroup.position.x = MAP_X;
    this.scene.add(this.mapGroup);
    this.stageGroup = new THREE.Group();
    this.stageGroup.position.x = STAGE_X;
    this.scene.add(this.stageGroup);

    this.buildMapScenery();
    this.buildStage();

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    canvas.addEventListener('pointerdown', (e) => this.onPointer(e));
    canvas.addEventListener('pointermove', (e) => this.onHover(e));

    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.ok = true;
    this.renderer.setAnimationLoop(() => this.tick());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.renderer.setAnimationLoop(null);
      else { this.clock.getDelta(); this.renderer.setAnimationLoop(() => this.tick()); }
    });
    return true;
  }

  // ---------- world ----------
  buildSky() {
    const geo = new THREE.SphereGeometry(300, 32, 16);
    const colors = [];
    const top = new THREE.Color('#5ec4ff');
    const bottom = new THREE.Color('#dff6ff');
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 300;
      const c = bottom.clone().lerp(top, Math.max(0, Math.min(1, y * 1.6 + 0.1)));
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const sky = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    this.scene.add(sky);

    // sun
    const sunTex = canvasTexture(256, 256, (g) => {
      const grd = g.createRadialGradient(128, 128, 30, 128, 128, 128);
      grd.addColorStop(0, 'rgba(255,240,150,1)');
      grd.addColorStop(0.45, 'rgba(255,220,90,1)');
      grd.addColorStop(0.5, 'rgba(255,230,120,0.5)');
      grd.addColorStop(1, 'rgba(255,230,120,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 256, 256);
    });
    this.sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, fog: false, depthWrite: false }));
    this.sunSprite.scale.set(14, 14, 1);
    this.sunSprite.position.set(-30, 32, -90);
    this.scene.add(this.sunSprite);

    this.clouds = [];
    for (let i = 0; i < 16; i++) {
      const c = makeCloud();
      const s = 1.2 + Math.random() * 1.8;
      c.scale.set(s, s * 0.8, s * 0.8);
      c.position.set(-150 + Math.random() * 300, 12 + Math.random() * 14, -40 - Math.random() * 50);
      c.userData.speed = 0.4 + Math.random() * 0.6;
      this.scene.add(c);
      this.clouds.push(c);
    }
  }

  buildGround() {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), toon('#8fdc6a'));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    this.scene.add(ground);
    // rolling hills behind
    const hillColors = ['#7fd35d', '#6cc94f', '#9be37a'];
    for (let i = 0; i < 24; i++) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(8 + Math.random() * 10, 20, 12), toon(hillColors[i % 3]));
      h.scale.y = 0.45;
      h.position.set(-180 + i * 15 + Math.random() * 6, -4, -40 - Math.random() * 20);
      this.scene.add(h);
    }
    // menu meadow decorations
    const deco = new THREE.Group();
    const spots = [[-9, -6], [9.5, -5], [-12, -9], [12, -10], [-7, -12], [6, -13], [15, -4], [-15, -4]];
    spots.forEach(([x, z], i) => {
      const t = i % 3 === 0 ? makePine(1.6 + Math.random()) : makeTree(1.4 + Math.random());
      t.position.set(x, -2, z);
      deco.add(t);
    });
    const flowerColors = ['#ff7ec4', '#ffd23f', '#ff4d4d', '#a45cff', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const f = makeFlower(flowerColors[i % flowerColors.length]);
      f.scale.setScalar(0.6);
      const a = Math.random() * Math.PI * 2;
      const r = 6 + Math.random() * 10;
      f.position.set(Math.cos(a) * r, -1.65, -2 + Math.sin(a) * r * 0.5);
      deco.add(f);
    }
    const house = makeHouse('#fff2d6', '#ff6b5a');
    house.scale.setScalar(2);
    house.position.set(-13, -2, -14);
    house.rotation.y = 0.4;
    deco.add(house);
    const house2 = makeHouse('#e6f4ff', '#3d8bff');
    house2.scale.setScalar(1.7);
    house2.position.set(13, -2, -15);
    house2.rotation.y = -0.4;
    deco.add(house2);
    this.scene.add(deco);
  }

  // ---------- main menu ----------
  buildMenu(items, onPick) {
    // items: [{id, label, emoji, color}]
    clearGroup(this.menuGroup);
    this.menuButtons = [];
    this.pickHandlers.menu = onPick;
    items.forEach((it, i) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(new RoundedBoxGeometry(2.7, 2.3, 0.6, 5, 0.3), toon(it.color));
      g.add(box);
      const rim = new THREE.Mesh(new RoundedBoxGeometry(2.9, 2.5, 0.4, 5, 0.3), toon(new THREE.Color(it.color).multiplyScalar(0.75)));
      rim.position.z = -0.15;
      g.add(rim);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.1), new THREE.MeshBasicMaterial({ transparent: true }));
      face.position.z = 0.31;
      g.add(face);
      g.userData = { id: it.id, face, phase: i * 1.3, press: 0, hover: 0 };
      const sh = blobShadow(1.3, 0.2);
      sh.position.set(0, -1.9, 0.4);
      g.add(sh);
      g.userData.shadow = sh;
      this.menuGroup.add(g);
      this.menuButtons.push(g);
    });
    this.updateMenuLabels(items);
    this.layoutMenu();
  }

  updateMenuLabels(items) {
    if (!this.menuButtons) return;
    items.forEach((it, i) => {
      const g = this.menuButtons[i];
      if (!g) return;
      const tex = canvasTexture(512, 430, (c, w, h) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = `190px ${EMOJI_FONT}`;
        c.fillText(it.emoji, w / 2, 150);
        c.font = `800 64px ${UI_FONT}`;
        const lines = wrapText(c, it.label, 470);
        c.lineJoin = 'round';
        lines.forEach((ln, k) => {
          const y = h - 70 - (lines.length - 1 - k) * 66;
          c.lineWidth = 14;
          c.strokeStyle = 'rgba(40,20,80,0.55)';
          c.strokeText(ln, w / 2, y);
          c.fillStyle = '#ffffff';
          c.fillText(ln, w / 2, y);
        });
      });
      const old = g.userData.face.material.map;
      g.userData.face.material.map = tex;
      g.userData.face.material.needsUpdate = true;
      if (old) old.dispose();
    });
  }

  layoutMenu() {
    if (!this.menuButtons) return;
    const aspect = this.aspect || 1;
    const portrait = aspect < 0.85;
    const pos = portrait
      ? [[-1.55, 3.9], [1.55, 3.9], [-1.55, 1.3], [1.55, 1.3]]
      : aspect < 1.5
        ? [[-0.2, 1.6], [3.0, 1.6], [-0.2, -1.0], [3.0, -1.0]]
        : [[-3.0, 0.4], [0.1, 0.4], [3.2, 0.4], [6.3, 0.4]];
    this.menuButtons.forEach((g, i) => {
      g.userData.base = new THREE.Vector3(pos[i][0], pos[i][1], 0);
      g.position.copy(g.userData.base);
      g.userData.shadow.position.y = -2 - pos[i][1] + 0.03 + 0;
      g.userData.shadow.visible = !portrait || i >= 2;
    });
    // mascot placement + camera framing
    let mascotPos; let box;
    if (portrait) {
      mascotPos = new THREE.Vector3(0, -2, 1.2);
      box = { minX: -3.1, maxX: 3.1, minY: -2.4, maxY: 5.2 };
    } else if (aspect < 1.5) {
      mascotPos = new THREE.Vector3(-3.8, -2, 0.8);
      box = { minX: -5.2, maxX: 4.6, minY: -2.4, maxY: 2.9 };
    } else {
      mascotPos = new THREE.Vector3(-6.2, -2, 0.8);
      box = { minX: -7.6, maxX: 8.0, minY: -2.4, maxY: 2.4 };
    }
    this.menuMascotPos = mascotPos;
    this.menuFrame = box;
    if (this.mode === 'menu') {
      this.placeMascot(mascotPos, portrait ? 1.15 : 1.5);
      this.frameMenu(false);
    }
  }

  frameMenu(animate = true) {
    const b = this.menuFrame;
    const { pos, target } = this.fitStraight(b, { top: 0.2, bottom: 0.04, z: 0 });
    this.moveCamera(pos, target, animate ? 1.1 : 0);
  }

  // ---------- adventure map ----------
  buildMapScenery() {
    const sea = new THREE.Mesh(new THREE.CircleGeometry(60, 48), toon('#5cc8f0'));
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -1.95;
    this.mapGroup.add(sea);
    this.mapSea = sea;
    this.waves = [];
    for (let i = 0; i < 30; i++) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.4 + Math.random() * 0.4, 0.04, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
      w.rotation.x = -Math.PI / 2;
      w.position.set(-20 + Math.random() * 40, -1.9, -18 + Math.random() * 36);
      w.userData.phase = Math.random() * 6;
      this.mapGroup.add(w);
      this.waves.push(w);
    }
    this.islandGroup = new THREE.Group();
    this.mapGroup.add(this.islandGroup);
  }

  buildIsland(theme, color, locked) {
    const g = new THREE.Group();
    const soft = (c) => (locked ? new THREE.Color(c).lerp(new THREE.Color('#d5daea'), 0.5) : new THREE.Color(c));
    const topColor = soft(color);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.0, 0.5, 28), toon(topColor.getHex()));
    top.position.y = 0;
    g.add(top);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.8, 28), toon(soft('#b08a5a').getHex()));
    rock.rotation.x = Math.PI;
    rock.position.y = -1.15;
    g.add(rock);
    const deco = new THREE.Group();
    deco.position.y = 0.25;
    g.add(deco);
    const add = (obj, x, z, s = 1, ry = 0) => { obj.position.set(x, 0, z); obj.scale.setScalar(s); obj.rotation.y = ry; deco.add(obj); return obj; };
    switch (theme) {
      case 'village':
        add(makeHouse('#fff2d6', '#ff6b5a'), -0.6, -0.3, 0.9, 0.3);
        add(makeHouse('#e6f4ff', '#3d8bff'), 0.8, -0.6, 0.75, -0.3);
        add(makeTree(0.6), 1.2, 0.7);
        add(makeTree(0.5), -1.4, 0.6);
        break;
      case 'forest':
        add(makePine(0.9), -0.8, -0.5);
        add(makePine(1.1), 0.3, -0.9);
        add(makeTree(0.7, '#2fa84f'), 1.1, 0.2);
        add(makePine(0.7), -1.3, 0.6);
        add(makeTree(0.55, '#5bd36d'), 0.1, 0.9);
        break;
      case 'candy':
        add(makeLollipop('#ff4fa3'), -0.7, -0.4, 0.9);
        add(makeLollipop('#3d8bff', '#ffd23f'), 0.6, -0.7, 1.1);
        add(makeLollipop('#3ecf5a'), 1.1, 0.6, 0.7);
        [['#ff4d4d', -1.2, 0.7], ['#ffd23f', 0.1, 0.9], ['#a45cff', -0.2, 0.2]].forEach(([c, x, z]) => {
          const gd = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(c));
          add(gd, x, z);
        });
        break;
      case 'space': {
        add(makeRocket(), 0.4, -0.3, 0.9);
        const pl = makePlanet('#ff9a2e');
        pl.position.set(-0.9, 1.6, -0.4);
        pl.scale.setScalar(0.7);
        deco.add(pl);
        g.userData.spin = pl;
        for (let i = 0; i < 4; i++) {
          const s = makeStar('#ffe066');
          s.scale.setScalar(0.35);
          s.position.set(-1.4 + i * 0.9, 0.3 + (i % 2) * 0.2, 0.8);
          deco.add(s);
        }
        break;
      }
      case 'castle':
        add(makeCastle(), 0, -0.3, 0.8);
        add(makeTree(0.45), 1.4, 0.7);
        add(makeTree(0.45), -1.4, 0.7);
        break;
      default: break;
    }
    if (locked) {
      // soften the decorations but keep their colours, so children can see what is waiting for them
      deco.traverse((o) => { if (o.isMesh) o.material = toon(soft(o.material.color)); });
      const lock = makePadlock();
      lock.position.set(0, 2.4, 0.6);
      lock.scale.setScalar(1.1);
      g.add(lock);
      g.userData.lock = lock;
    }
    const sh = blobShadow(2.4, 0.18);
    sh.position.y = -1.93;
    g.add(sh);
    return g;
  }

  /** worlds: [{id, theme, color, locked, current}] */
  buildMap(worlds, onPick) {
    this.pickHandlers.map = onPick;
    clearGroup(this.islandGroup);
    this.islands = [];
    worlds.forEach((w, i) => {
      const isl = this.buildIsland(w.theme, w.color, w.locked);
      isl.userData = { ...isl.userData, id: w.id, index: i, locked: w.locked, phase: i * 1.1 };
      this.islandGroup.add(isl);
      this.islands.push(isl);
    });
    // current world marker arrow
    if (!this.marker) {
      this.marker = new THREE.Group();
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 16), toon('#ff4d4d'));
      cone.rotation.x = Math.PI;
      this.marker.add(cone);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), toon('#ff4d4d'));
      ball.position.y = 0.45;
      this.marker.add(ball);
    }
    this.mapGroup.add(this.marker);
    this.currentWorld = Math.max(0, worlds.findIndex((w) => w.current));
    this.layoutMap();
  }

  layoutMap() {
    if (!this.islands) return;
    const portrait = (this.aspect || 1) < 0.9;
    const n = this.islands.length;
    this.pathDots?.forEach((d) => { this.mapGroup.remove(d); disposeTree(d); });
    this.pathDots = [];
    const pts = [];
    for (let i = 0; i < n; i++) {
      const k = i - (n - 1) / 2;
      const p = portrait
        ? new THREE.Vector3((i % 2 === 0 ? -3.1 : 3.1), 0, -k * 6.4)
        : new THREE.Vector3(k * 5.2, 0, (i % 2 === 0 ? 1.4 : -1.4));
      pts.push(p);
      this.islands[i].position.copy(p);
      this.islands[i].userData.base = p.clone();
    }
    // dotted path between islands
    const dotMat = toon('#fff7d6');
    for (let i = 0; i < n - 1; i++) {
      for (let s = 1; s < 6; s++) {
        const p = pts[i].clone().lerp(pts[i + 1], s / 6);
        const d = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), dotMat);
        d.position.set(p.x, -1.88, p.z);
        this.mapGroup.add(d);
        this.pathDots.push(d);
      }
    }
    const cur = this.islands[this.currentWorld];
    this.marker.position.copy(cur.position).add(new THREE.Vector3(0, 3.4, 0));
    if (this.mode === 'map') {
      this.placeMascotOnIsland(this.currentWorld, false);
      this.frameMap(false);
    }
  }

  placeMascotOnIsland(i, animate = true) {
    const isl = this.islands?.[i];
    if (!isl) return;
    const to = new THREE.Vector3(MAP_X + isl.position.x + 0.9, 0.25, isl.position.z + 1.1);
    if (animate) this.hopMascotTo(to, 0.65); else this.placeMascot(to, 0.65);
  }

  frameMap(animate = true) {
    const pts = this.islands.map((i) => i.position.clone().add(new THREE.Vector3(MAP_X, 0, 0)));
    const extra = [];
    pts.forEach((p) => { extra.push(p.clone().add(new THREE.Vector3(-2.2, -1, 2.2)), p.clone().add(new THREE.Vector3(2.2, 3.6, -2.2))); });
    const center = pts.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    const portrait = (this.aspect || 1) < 0.9;
    const dir = portrait ? new THREE.Vector3(0, 0.8, 1).normalize() : new THREE.Vector3(0, 1.0, 1.05).normalize();
    const { pos, target } = this.fitPoints(extra, center, dir, { top: 0.16, bottom: portrait ? 0.09 : 0.04 });
    this.moveCamera(pos, target, animate ? 1.3 : 0);
  }

  islandScreenPos(i) {
    const isl = this.islands?.[i];
    if (!isl) return null;
    const p = isl.position.clone().add(new THREE.Vector3(MAP_X, -1.2, 1.9));
    return this.toScreen(p);
  }

  // ---------- activity stage ----------
  buildStage() {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.4, 0.8, 48), toon('#ffe7a8'));
    base.position.set(0, -2.2, -1);
    this.stageGroup.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(9.1, 0.25, 10, 64), toon('#ffb84d'));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, -1.8, -1);
    this.stageGroup.add(rim);
    // backdrop arch of trees and balloons
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.1 + (i / 8) * 0.8);
      const t = i % 2 ? makeTree(1.6 + (i % 3) * 0.3) : makePine(1.8);
      t.position.set(Math.cos(a) * 13, -2, -6 - Math.sin(a) * 5);
      this.stageGroup.add(t);
    }
    this.stageItems = new THREE.Group();
    this.stageGroup.add(this.stageItems);
    this.stageList = [];
  }

  clearStage() {
    clearGroup(this.stageItems);
    this.stageList = [];
    this.stageFloaters = [];
  }

  /**
   * Show question items on the stage.
   * specs: [{id, kind, value, color, group, pick, hero, caption, scale}]
   * layout: 'row' | 'grid' | 'groups' | 'hero'
   */
  setStageItems(specs, { layout = 'row', bottom = 0.3, top = 0.2 } = {}) {
    this.clearStage();
    const objs = specs.map((s) => {
      const obj = this.makeItem(s);
      obj.userData = { ...obj.userData, spec: s, id: s.id, phase: Math.random() * 6, anim: null, baseScale: s.scale || 1 };
      obj.scale.setScalar(0.001);
      obj.userData.appear = performance.now() / 1000 + this.stageList.length * 0.06;
      this.stageItems.add(obj);
      this.stageList.push(obj);
      return obj;
    });
    // layout
    const cell = 1.6;
    let minX = Infinity; let maxX = -Infinity; let minY = Infinity; let maxY = -Infinity;
    const place = (o, x, y) => {
      o.position.set(x, y, 0);
      o.userData.base = new THREE.Vector3(x, y, 0);
      const r = 0.75 * (o.userData.baseScale || 1);
      minX = Math.min(minX, x - r); maxX = Math.max(maxX, x + r);
      minY = Math.min(minY, y - r); maxY = Math.max(maxY, y + r);
    };
    const aspect = this.aspect || 1;
    const gridPlace = (list, cx, cy, cols) => {
      const rows = Math.ceil(list.length / cols);
      list.forEach((o, i) => {
        const r = Math.floor(i / cols);
        const inRow = Math.min(cols, list.length - r * cols);
        const c = i % cols;
        place(o, cx + (c - (inRow - 1) / 2) * cell, cy - (r - (rows - 1) / 2) * cell);
      });
      return { w: Math.min(cols, list.length) * cell, h: rows * cell };
    };
    if (layout === 'hero') {
      const heroes = objs.filter((o) => o.userData.spec.hero);
      const rest = objs.filter((o) => !o.userData.spec.hero);
      heroes.forEach((o, i) => place(o, (i - (heroes.length - 1) / 2) * 2.8, rest.length ? 1.5 : 0));
      const cols = aspect < 0.8 ? Math.min(rest.length, 3) : rest.length;
      gridPlace(rest, 0, rest.length > cols ? -1.6 : -1.0, Math.max(1, cols));
    } else if (layout === 'groups') {
      const groups = [];
      objs.forEach((o) => {
        const gi = o.userData.spec.group ?? 0;
        (groups[gi] = groups[gi] || []).push(o);
      });
      const maxCols = aspect < 0.8 ? 2 : 3;
      const sizes = groups.map((g) => {
        const isSym = g.length === 1 && g[0].userData.spec.kind === 'symbol';
        const cols = isSym ? 1 : Math.min(maxCols, Math.ceil(Math.sqrt(g.length)) || 1);
        return { cols, w: (isSym ? 0.8 : cols) * cell };
      });
      const gap = 0.9;
      const total = sizes.reduce((a, s) => a + s.w, 0) + gap * (groups.length - 1);
      let x = -total / 2;
      groups.forEach((g, gi) => {
        const cx = x + sizes[gi].w / 2;
        gridPlace(g, cx, 0, sizes[gi].cols);
        x += sizes[gi].w + gap;
      });
    } else if (layout === 'grid') {
      const n = objs.length;
      let cols = Math.ceil(Math.sqrt(n * Math.max(0.6, Math.min(2.2, aspect)) * 1.1));
      cols = Math.max(1, Math.min(cols, aspect < 0.8 ? 4 : 7));
      gridPlace(objs, 0, 0, cols);
    } else { // row (wraps on narrow screens)
      const cols = aspect < 0.8 ? Math.min(objs.length, 3) : objs.length;
      gridPlace(objs, 0, 0, Math.max(1, cols));
    }
    if (!objs.length) { minX = -2; maxX = 2; minY = -1; maxY = 1; }
    // leave room for Pip beside the items on wide screens
    const pad = aspect >= 0.8 ? Math.max(2.4, 3.2 - (maxX - minX) / 2) : 0.3;
    this.stageFrame = { minX: minX - pad, maxX: maxX + pad, minY: minY - 0.3, maxY: maxY + 0.4, top, bottom, itemsMinX: minX };
    this.frameStage(true);
    return objs;
  }

  frameStage(animate = true) {
    const f = this.stageFrame || { minX: -3, maxX: 3, minY: -2, maxY: 2, top: 0.2, bottom: 0.3 };
    const b = { minX: f.minX + STAGE_X, maxX: f.maxX + STAGE_X, minY: f.minY, maxY: f.maxY };
    // never zoom in too close (keeps small sets from looking huge)
    const minW = 6; const w = b.maxX - b.minX;
    if (w < minW) { const c = (b.maxX + b.minX) / 2; b.minX = c - minW / 2; b.maxX = c + minW / 2; }
    const minH = 4.5; const h = b.maxY - b.minY;
    if (h < minH) { const c = (b.maxY + b.minY) / 2; b.minY = c - minH / 2; b.maxY = c + minH / 2; }
    const { pos, target } = this.fitStraight(b, { top: f.top, bottom: f.bottom, z: 0 });
    this.moveCamera(pos, target, animate ? 0.7 : 0);
  }

  makeItem(s) {
    const color = s.color || '#ff4d4d';
    let obj;
    switch (s.kind) {
      case 'letter':
      case 'number':
        obj = new THREE.Group();
        obj.add(makeText(String(s.value), color, String(s.value).length > 1 ? 0.85 : 1.1));
        break;
      case 'symbol':
        obj = new THREE.Group();
        obj.add(makeText(String(s.value), color || '#ffffff', 0.9));
        break;
      case 'emoji':
        obj = makeEmojiTile(s.value, { color: s.tileColor || '#ffffff', caption: s.caption });
        break;
      case 'shape':
        obj = new THREE.Group();
        obj.add(makeShape(s.value, color));
        obj.children[0].scale.setScalar(1.15);
        break;
      case 'balloon':
        obj = makeBalloon(color);
        obj.scale.setScalar(1);
        break;
      case 'model':
      default:
        obj = new THREE.Group();
        obj.add(makeModel(s.value, s.color));
        break;
    }
    const wrap = new THREE.Group();
    wrap.add(obj);
    wrap.userData.inner = obj;
    return wrap;
  }

  stageObj(id) { return this.stageList.find((o) => o.userData.id === id); }

  animItem(id, type) {
    const o = this.stageObj(id);
    if (!o) return;
    o.userData.anim = { type, t0: performance.now() / 1000 };
  }
  highlightItem(id, on = true) {
    const o = this.stageObj(id);
    if (!o) return;
    o.userData.highlight = on;
  }
  /** Floating label (e.g. count number) above an item. */
  labelItem(id, text, color = '#ff4d4d') {
    const o = this.stageObj(id);
    if (!o) return;
    if (o.userData.label) { o.remove(o.userData.label); disposeTree(o.userData.label); }
    const tex = canvasTexture(128, 128, (c) => {
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2); c.fill();
      c.lineWidth = 8; c.strokeStyle = color; c.stroke();
      c.fillStyle = color;
      c.font = `800 72px ${UI_FONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(text), 64, 70);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    sp.scale.set(0.7, 0.7, 1);
    sp.position.set(0, 0.85, 0.5);
    sp.renderOrder = 10;
    o.add(sp);
    o.userData.label = sp;
  }

  stageSparkle(id) {
    const o = this.stageObj(id);
    if (!o) return;
    for (let i = 0; i < 10; i++) {
      const s = makeStar(['#ffd23f', '#ff7ec4', '#7fd3ff', '#3ecf5a'][i % 4]);
      s.scale.setScalar(0.22);
      s.position.copy(o.position);
      const a = (i / 10) * Math.PI * 2;
      s.userData.vel = new THREE.Vector3(Math.cos(a) * 3, Math.sin(a) * 3 + 2, 1);
      s.userData.life = 0.9;
      this.stageItems.add(s);
      this.stageFloaters.push(s);
    }
  }

  // ---------- mascot helpers ----------
  placeMascot(pos, scale = 1) {
    this.mascot.group.position.copy(pos);
    this.mascot.group.scale.setScalar(scale);
    this.mascotHop = null;
  }
  hopMascotTo(pos, scale) {
    this.mascotHop = { from: this.mascot.group.position.clone(), to: pos.clone(), t0: performance.now() / 1000, dur: 0.8, scale };
  }
  stageMascot(show = true) {
    if (!show) return;
    const f = this.stageFrame;
    const aspect = this.aspect || 1;
    if (aspect < 0.8) { this.mascot.group.visible = false; return; }
    this.mascot.group.visible = true;
    const x = STAGE_X + (f ? f.itemsMinX - 1.3 : -5);
    this.placeMascot(new THREE.Vector3(Math.max(STAGE_X - 8, x), -1.8, 0), 1.2);
  }

  // ---------- camera ----------
  /** Straight-on camera fitting a rectangle on plane z, leaving top/bottom fractions of the screen free for UI. */
  fitStraight(b, { top = 0.15, bottom = 0.05, z = 0 } = {}) {
    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const tan = Math.tan(fov / 2);
    const aspect = this.aspect || 1;
    const w = b.maxX - b.minX; const h = b.maxY - b.minY;
    const safe = 1 - top - bottom; // fraction of screen height usable
    const dH = (h / 2) / (tan * safe);
    const dW = (w / 2) / (tan * aspect * 0.94);
    const d = Math.max(dH, dW, 4);
    const half = d * tan;
    // shift so that the box center lands in the middle of the safe zone
    const ndcCenter = (bottom - top); // in [-1,1] units: (−1+2*bottom + 1−2*top)/2
    const cy = (b.maxY + b.minY) / 2 - ndcCenter * half;
    const cx = (b.maxX + b.minX) / 2;
    return { pos: new THREE.Vector3(cx, cy + 0.6, z + d), target: new THREE.Vector3(cx, cy, z) };
  }

  /** Fit a set of points looking along -dir from target, using binary search on distance. */
  fitPoints(points, center, dir, { top = 0.15, bottom = 0.05 } = {}) {
    const cam = this.camera.clone();
    cam.aspect = this.aspect || 1;
    cam.updateProjectionMatrix();
    const lo = -1 + 2 * bottom; const hi = 1 - 2 * top;
    let best = null;
    // allow vertical shift of target to centre within safe zone
    let a = 4; let b = 120;
    for (let it = 0; it < 30; it++) {
      const d = (a + b) / 2;
      cam.position.copy(center).addScaledVector(dir, d);
      cam.lookAt(center);
      cam.updateMatrixWorld();
      let minY = Infinity; let maxY = -Infinity; let fitsX = true;
      for (const p of points) {
        const v = p.clone().project(cam);
        if (Math.abs(v.x) > 0.94 || v.z > 1) fitsX = false;
        minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
      }
      const fits = fitsX && (maxY - minY) <= (hi - lo);
      if (fits) { b = d; best = { d, minY, maxY }; } else a = d;
    }
    const d = best ? best.d : b;
    const pos = center.clone().addScaledVector(dir, d);
    // vertical correction: shift both so that projected middle hits the safe-zone middle
    let target = center.clone();
    if (best) {
      const mid = (best.minY + best.maxY) / 2; const want = (lo + hi) / 2;
      const half = d * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2);
      const up = new THREE.Vector3(0, 1, 0).sub(dir.clone().multiplyScalar(dir.y)).normalize();
      const shift = up.multiplyScalar((mid - want) * half);
      pos.add(shift); target = target.add(shift);
    }
    return { pos, target };
  }

  moveCamera(pos, target, dur = 1) {
    if (dur <= 0) {
      this.camera.position.copy(pos);
      this.camTarget.copy(target);
      this.camera.lookAt(this.camTarget);
      this.camTween = null;
      return;
    }
    this.camTween = {
      fromP: this.camera.position.clone(), fromT: this.camTarget.clone(),
      toP: pos.clone(), toT: target.clone(), t0: performance.now() / 1000, dur,
    };
  }

  setMode(mode) {
    this.mode = mode;
    if (!this.ok) return;
    this.menuGroup.visible = mode === 'menu';
    this.mascot.group.visible = true;
    this.mascot.group.rotation.y = 0;
    if (mode === 'menu') {
      this.layoutMenu();
      this.placeMascot(this.menuMascotPos, (this.aspect || 1) < 0.85 ? 1.15 : 1.5);
      this.frameMenu(true);
      this.mascot.play('wave');
    } else if (mode === 'map') {
      this.layoutMap();
      this.placeMascotOnIsland(this.currentWorld, false);
      this.frameMap(true);
    } else if (mode === 'stage') {
      this.clearStage();
      this.stageFrame = null;
      this.frameStage(true);
      this.stageMascot();
    } else if (mode === 'studio') {
      // calm view of the meadow for colouring / progress screens
      this.mascot.group.visible = false;
      this.moveCamera(new THREE.Vector3(0, 6, 22), new THREE.Vector3(0, 3, 0), 1.0);
    }
  }

  // ---------- input ----------
  pickables() {
    if (this.mode === 'menu') return this.menuButtons || [];
    if (this.mode === 'map') return this.islands || [];
    if (this.mode === 'stage') return this.stageList.filter((o) => o.userData.spec?.pick !== false);
    return [];
  }

  hit(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const roots = this.pickables();
    const hits = this.raycaster.intersectObjects(roots, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !roots.includes(o)) o = o.parent;
    return o;
  }

  onPointer(e) {
    if (!this.ok) return;
    if (this.camTween && this.mode !== 'stage') return;
    const o = this.hit(e);
    if (!o) {
      // tapping the mascot makes it jump
      const hits = this.raycaster.intersectObject(this.mascot.group, true);
      if (hits.length && this.onMascotTap) this.onMascotTap();
      return;
    }
    const h = this.pickHandlers[this.mode];
    if (this.mode === 'menu') {
      o.userData.press = performance.now() / 1000;
      setTimeout(() => h && h(o.userData.id), 260);
    } else if (this.mode === 'map') {
      h && h(o.userData.id, o.userData.index);
    } else if (this.mode === 'stage') {
      h && h(o.userData.spec, o.userData.id);
    }
  }

  onHover(e) {
    if (!this.ok || e.pointerType === 'touch') return;
    const o = this.hit(e);
    this.renderer.domElement.style.cursor = o ? 'pointer' : 'default';
    this.hovered = o;
  }

  toScreen(v) {
    const p = v.clone().project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return { x: (p.x * 0.5 + 0.5) * rect.width, y: (-p.y * 0.5 + 0.5) * rect.height, visible: p.z < 1 };
  }

  onFrame(fn) { this.frameHooks.add(fn); return () => this.frameHooks.delete(fn); }

  resize() {
    const w = window.innerWidth; const h = window.innerHeight;
    this.aspect = w / h;
    if (!this.renderer) return;
    this.renderer.setSize(w, h, false);
    this.lastFrame = 0; // resizing blanks the canvas, so draw again at once
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    if (this.mode === 'menu') this.layoutMenu();
    else if (this.mode === 'map') this.layoutMap();
    else if (this.mode === 'stage' && this.stageFrame) { this.frameStage(false); this.stageMascot(); }
  }

  // ---------- loop ----------
  tick() {
    const now = performance.now() / 1000;
    const slow = this.mode === 'studio' && !this.camTween;
    if (slow && now - this.lastFrame < STUDIO_FRAME) return;
    this.lastFrame = now;
    const dt = Math.min(this.clock.getDelta(), slow ? 0.15 : 0.05);
    const t = this.clock.elapsedTime;

    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 160) c.position.x = -160;
    }

    if (this.camTween) {
      const tw = this.camTween;
      const p = Math.min(1, (now - tw.t0) / tw.dur);
      const e = easeInOut(p);
      this.camera.position.lerpVectors(tw.fromP, tw.toP, e);
      // arc upward when travelling between areas
      const far = tw.fromP.distanceTo(tw.toP) > 30;
      if (far) this.camera.position.y += Math.sin(p * Math.PI) * 12;
      this.camTarget.lerpVectors(tw.fromT, tw.toT, e);
      if (p >= 1) this.camTween = null;
    }
    this.camera.lookAt(this.camTarget);

    // mascot
    if (this.mascotHop) {
      const m = this.mascotHop;
      const p = Math.min(1, (now - m.t0) / m.dur);
      this.mascot.group.position.lerpVectors(m.from, m.to, p);
      this.mascot.group.position.y += Math.sin(p * Math.PI) * 2.2;
      this.mascot.group.scale.setScalar(m.scale);
      if (p >= 1) this.mascotHop = null;
    }
    this.mascot.update(t, dt);
    // mascot looks toward the camera
    if (this.mascot.group.visible) {
      const mp = this.mascot.group.position;
      const ang = Math.atan2(this.camera.position.x - mp.x, this.camera.position.z - mp.z);
      this.mascot.group.rotation.y += (ang - this.mascot.group.rotation.y) * 0.1;
    }

    if (this.mode === 'menu' && this.menuButtons) {
      for (const g of this.menuButtons) {
        const u = g.userData;
        const hover = this.hovered === g ? 1 : 0;
        u.hover += (hover - u.hover) * 0.15;
        const pressP = u.press ? Math.min(1, (now - u.press) / 0.35) : 1;
        const press = pressP < 1 ? Math.sin(pressP * Math.PI) : 0;
        g.position.y = u.base.y + Math.sin(t * 1.6 + u.phase) * 0.12 + u.hover * 0.15;
        g.rotation.y = Math.sin(t * 0.9 + u.phase) * 0.12;
        g.rotation.x = Math.sin(t * 1.2 + u.phase) * 0.04 - u.hover * 0.08;
        const s = 1 + u.hover * 0.06 - press * 0.12;
        g.scale.set(s, s, s);
      }
    }

    if (this.mode === 'map' && this.islands) {
      this.islands.forEach((isl) => {
        const u = isl.userData;
        isl.position.y = Math.sin(t * 1.2 + u.phase) * 0.12;
        if (u.spin) u.spin.rotation.y += dt * 0.8;
        if (u.lock) u.lock.rotation.y = Math.sin(t * 2 + u.phase) * 0.3;
      });
      if (this.marker) {
        const cur = this.islands[this.currentWorld];
        if (cur) this.marker.position.set(cur.position.x, 3.4 + Math.abs(Math.sin(t * 3)) * 0.4, cur.position.z);
        this.marker.rotation.y += dt * 2;
      }
      this.waves.forEach((w) => { w.material.opacity = 0.35 + 0.35 * Math.sin(t * 1.5 + w.userData.phase); });
    }

    if (this.mode === 'stage') {
      for (const o of this.stageList) {
        const u = o.userData;
        const bs = u.baseScale || 1;
        let s = bs;
        if (u.appear && now < u.appear + 0.45) {
          const p = Math.max(0, (now - u.appear) / 0.45);
          s = bs * (p < 1 ? 1 + Math.sin(p * Math.PI) * 0.25 * (1 - p) : 1) * Math.min(1, p * 1.3);
        }
        const inner = u.inner;
        const kind = u.spec.kind;
        o.position.copy(u.base);
        o.position.y += Math.sin(t * 1.8 + u.phase) * (kind === 'balloon' ? 0.18 : 0.07);
        inner.rotation.set(0, Math.sin(t * 0.9 + u.phase) * (kind === 'emoji' || kind === 'shape' ? 0.22 : 0.4), Math.sin(t * 1.3 + u.phase) * 0.04);
        if (u.highlight) s *= 1 + Math.sin(t * 6) * 0.08;
        const a = u.anim;
        if (a) {
          const p = (now - a.t0);
          if (a.type === 'pop') {
            if (p < 0.35) s *= 1 + Math.sin((p / 0.35) * Math.PI) * 0.3; else u.anim = null;
          } else if (a.type === 'correct') {
            if (p < 1.0) {
              o.position.y += Math.sin(Math.min(1, p / 0.6) * Math.PI) * 0.9;
              inner.rotation.y = p * Math.PI * 4;
              s *= 1.15;
            } else { u.anim = null; }
          } else if (a.type === 'wrong') {
            if (p < 0.6) o.position.x += Math.sin(p * 40) * 0.15 * (1 - p / 0.6); else u.anim = null;
          } else if (a.type === 'flyaway') {
            o.position.y += p * p * 6;
            o.position.x += p * 1.5;
            s *= Math.max(0.001, 1 - p * 0.7);
            if (p > 1.6) { o.visible = false; }
          }
        }
        o.scale.setScalar(Math.max(0.001, s));
      }
      for (let i = this.stageFloaters.length - 1; i >= 0; i--) {
        const f = this.stageFloaters[i];
        f.userData.life -= dt;
        f.userData.vel.y -= 6 * dt;
        f.position.addScaledVector(f.userData.vel, dt);
        f.rotation.z += dt * 6;
        if (f.userData.life <= 0) { this.stageItems.remove(f); disposeTree(f); this.stageFloaters.splice(i, 1); }
      }
    }

    for (const fn of this.frameHooks) fn(t, dt);
    this.renderer.render(this.scene, this.camera);
  }
}

export const scene3d = new Scene3D();
export { MAP_X, STAGE_X };
