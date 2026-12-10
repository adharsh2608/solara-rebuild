import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ------------------------------------------------------------------ */
/* Procedural textures (shared across all viewers)                     */
/* ------------------------------------------------------------------ */

function canvasTexture(size, draw, { srgb = false, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Woven acoustic mesh: alternating over/under threads with fibre noise.
function drawWeave(ctx, s) {
  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, s, s);
  const cell = s / 32;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const horizontal = (x + y) % 2 === 0;
      const g = ctx.createLinearGradient(
        x * cell, y * cell,
        horizontal ? x * cell : (x + 1) * cell,
        horizontal ? (y + 1) * cell : y * cell,
      );
      const base = 170 + Math.random() * 40;
      g.addColorStop(0, `rgb(${base * 0.55},${base * 0.55},${base * 0.55})`);
      g.addColorStop(0.5, `rgb(${base},${base},${base})`);
      g.addColorStop(1, `rgb(${base * 0.55},${base * 0.55},${base * 0.55})`);
      ctx.fillStyle = g;
      ctx.fillRect(x * cell + 0.6, y * cell + 0.6, cell - 1.2, cell - 1.2);
    }
  }
  const img = ctx.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// Knurled crown edge: fine vertical ridges.
function drawKnurl(ctx, s) {
  for (let x = 0; x < s; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? '#ffffff' : '#555555';
    ctx.fillRect(x, 0, 4, s);
  }
}

// Brushed radial top for the crown.
function drawBrushed(ctx, s) {
  ctx.fillStyle = '#999';
  ctx.fillRect(0, 0, s, s);
  for (let r = 2; r < s / 2; r += 1.5) {
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},0.06)`;
    ctx.beginPath(); ctx.arc(s / 2, s / 2, r, 0, Math.PI * 2); ctx.stroke();
  }
}

// Soft-touch polymer micro grain.
function drawGrain(ctx, s) {
  const img = ctx.createImageData(s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 40;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

let shared;
function textures() {
  if (shared) return shared;
  const weave = canvasTexture(512, drawWeave, { repeat: [7, 4] });
  shared = {
    weave,
    // ExtrudeGeometry side UVs are in world units, so repeat per unit length.
    weaveWorld: (() => { const t = weave.clone(); t.repeat.set(1.6, 1.6); t.needsUpdate = true; return t; })(),
    knurl: canvasTexture(256, drawKnurl, { repeat: [24, 1] }),
    brushed: canvasTexture(256, drawBrushed),
    grain: canvasTexture(256, drawGrain, { repeat: [6, 6] }),
  };
  return shared;
}

/* ------------------------------------------------------------------ */
/* Model                                                                */
/* ------------------------------------------------------------------ */

// Dimensions (scene units). A wide cabinet whose plan view is a rounded
// rectangle; body, cap and base share that footprint so they read as one shell.
const W = 2.2, D = 0.95, R = 0.3;

// Rounded-rectangle slab extruded along Y, with a soft bevel on its rims.
function slab(w, d, h, r, b) {
  const iw = w / 2 - b, id = d / 2 - b, ir = Math.max(0.01, r - b);
  const s = new THREE.Shape();
  s.moveTo(-iw + ir, -id);
  s.lineTo(iw - ir, -id); s.quadraticCurveTo(iw, -id, iw, -id + ir);
  s.lineTo(iw, id - ir); s.quadraticCurveTo(iw, id, iw - ir, id);
  s.lineTo(-iw + ir, id); s.quadraticCurveTo(-iw, id, -iw, id - ir);
  s.lineTo(-iw, -id + ir); s.quadraticCurveTo(-iw, -id, -iw + ir, -id);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 20,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -(h - 2 * b) / 2, 0);
  g.computeVertexNormals();
  return g;
}

export function createSpeaker() {
  const t = textures();
  const group = new THREE.Group();

  const mats = {
    mesh: new THREE.MeshStandardMaterial({ map: t.weaveWorld, bumpMap: t.weaveWorld, bumpScale: 3, roughness: 0.94, metalness: 0.0 }),
    cap: new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.05, bumpMap: t.grain, bumpScale: 0.25 }),
    base: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.0, bumpMap: t.grain, bumpScale: 0.5 }),
    crownSide: new THREE.MeshStandardMaterial({ bumpMap: t.knurl, bumpScale: 3, metalness: 0.9, roughness: 0.38 }),
    crownTop: new THREE.MeshStandardMaterial({ bumpMap: t.brushed, bumpScale: 0.6, metalness: 0.9, roughness: 0.3 }),
    led: new THREE.MeshStandardMaterial({ emissiveIntensity: 2.4, color: '#000000' }),
    pad: new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 }),
  };

  // Woven cabinet (y -0.5 .. 0.5). Top/bottom faces are hidden by cap/base.
  const body = new THREE.Mesh(slab(W, D, 1.0, R, 0.03), [mats.base, mats.mesh]);
  group.add(body);

  // Top cap — smooth polymer lid the crown sits in (y 0.42 .. 0.62).
  const cap = new THREE.Mesh(slab(W + 0.02, D + 0.02, 0.2, R + 0.01, 0.06), mats.cap);
  cap.position.y = 0.52;
  group.add(cap);

  // Silicone base band (y -0.64 .. -0.38).
  const base = new THREE.Mesh(slab(W + 0.02, D + 0.02, 0.26, R + 0.01, 0.08), mats.base);
  base.position.y = -0.51;
  group.add(base);

  // Crown control: recessed collar + knurled side + brushed face.
  const topY = 0.62;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 64), mats.base);
  collar.position.y = topY + 0.005;
  group.add(collar);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.225, 0.13, 96), [mats.crownSide, mats.crownTop, mats.crownTop]);
  crown.position.y = topY + 0.075;
  group.add(crown);

  // Control-plane buttons (volume -/+) on the cap.
  for (const x of [-0.62, 0.62]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.016, 0.13, 2, 0.006), mats.pad);
    b.position.set(x, topY + 0.002, 0);
    group.add(b);
  }

  // Passive-radiator pads on the flat end faces.
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.74, 0.5, 5, 0.028), mats.pad);
    pad.position.set(s * (W / 2 + 0.005), 0.02, 0);
    group.add(pad);
  }

  // Status LED on the front face, just above the base.
  const led = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.022, 0.02, 2, 0.008), mats.led);
  led.position.set(0, -0.3, D / 2 + 0.006);
  group.add(led);

  group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  function setFinish(f) {
    const c = f.colors;
    mats.mesh.color.set(c.mesh);
    mats.cap.color.set(c.cap);
    mats.base.color.set(c.base);
    mats.pad.color.set(c.cap).multiplyScalar(0.85);
    for (const m of [mats.crownSide, mats.crownTop]) {
      m.color.set(c.crown); m.metalness = c.crownMetal; m.roughness = c.crownRough;
    }
    mats.led.emissive.set(c.led);
  }

  return { group, setFinish };
}

/* ------------------------------------------------------------------ */
/* Scene setup shared by viewers and the still renderer                */
/* ------------------------------------------------------------------ */

function buildScene(renderer) {
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight('#fff4e6', 2.6);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  scene.add(key);

  const rim = new THREE.DirectionalLight('#9f8cff', 1.8);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);

  const fill = new THREE.HemisphereLight('#c9c4ff', '#0b0c0f', 0.5);
  scene.add(fill);

  const accent = new THREE.PointLight('#8e5cff', 6, 8, 1.6);
  accent.position.set(-2, -0.4, 2);
  scene.add(accent);

  // Shadow catcher.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.64;
  floor.receiveShadow = true;
  scene.add(floor);

  return { scene, accent, floor };
}

function makeRenderer(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, ...opts });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}

/* ------------------------------------------------------------------ */
/* Interactive viewer                                                   */
/* ------------------------------------------------------------------ */

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Viewer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ interactive?: HTMLElement, pose?: object, fov?: number }} opts
   *   interactive: element that receives drag + keyboard input.
   */
  constructor(canvas, { interactive, pose, fov = 30, idleSpin = 0 } = {}) {
    this.canvas = canvas;
    this.renderer = makeRenderer(canvas);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const { scene, accent } = buildScene(this.renderer);
    this.scene = scene;
    this.accent = accent;
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
    this.camera.position.set(0, 1.0, 7.2);
    this.camera.lookAt(0, 0, 0);

    this.speaker = createSpeaker();
    this.pivot = new THREE.Group();     // user rotation
    this.pivot.add(this.speaker.group);
    this.root = new THREE.Group();      // pose (position / base rotation / scale)
    this.root.add(this.pivot);
    scene.add(this.root);

    this.target = { pos: [0, 0, 0], rot: [0.12, -0.5, 0], scale: 1, ...(pose || {}) };
    this.current = structuredClone(this.target);
    this.user = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0 };
    this.idleSpin = idleSpin;
    this.visible = true;
    this.mobileShift = true;

    this._resize = this._resize.bind(this);
    new ResizeObserver(this._resize).observe(canvas);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '200px' }).observe(canvas);
    this._resize();
    if (interactive) this._bindInput(interactive);

    const loop = () => {
      requestAnimationFrame(loop);
      if (this.visible) this._frame();
    };
    loop();
  }

  setFinish(f) { this.speaker.setFinish(f); }
  setPose(p) { Object.assign(this.target, p); }
  setAccent(hex) { this.accent.color.set(hex); }
  rotateBy(dYaw, dPitch = 0) {
    this.user.tYaw += dYaw;
    this.user.tPitch = clamp(this.user.tPitch + dPitch, -0.6, 0.6);
  }
  reset() { this.user.tYaw = 0; this.user.tPitch = 0; }

  _bindInput(el) {
    let drag = null;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      this.rotateBy((e.clientX - drag.x) * 0.008, (e.clientY - drag.y) * 0.004);
      drag = { x: e.clientX, y: e.clientY };
    });
    const end = () => { drag = null; el.classList.remove('is-dragging'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', e => {
      const map = { ArrowLeft: [-0.35, 0], ArrowRight: [0.35, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] };
      if (map[e.key]) { e.preventDefault(); this.rotateBy(...map[e.key]); }
      else if (e.key === 'Home') { e.preventDefault(); this.reset(); }
    });
  }

  _resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Keep the object a similar on-screen size on narrow screens.
    this.camera.fov = w / h < 0.9 ? 44 : 30;
    this.camera.updateProjectionMatrix();
  }

  _frame() {
    const k = 0.08;
    const c = this.current, t = this.target;
    for (let i = 0; i < 3; i++) {
      c.pos[i] = lerp(c.pos[i], t.pos[i], k);
      c.rot[i] = lerp(c.rot[i], t.rot[i], k);
    }
    c.scale = lerp(c.scale, t.scale, k);
    this.user.tYaw += this.idleSpin;
    this.user.yaw = lerp(this.user.yaw, this.user.tYaw, 0.12);
    this.user.pitch = lerp(this.user.pitch, this.user.tPitch, 0.12);

    // On portrait screens, pull horizontally-offset poses toward centre.
    const narrow = this.camera.aspect < 0.9;
    this.root.position.set(narrow ? c.pos[0] * 0.15 : c.pos[0], narrow ? c.pos[1] - 0.6 : c.pos[1], c.pos[2]);
    this.root.rotation.set(c.rot[0], c.rot[1], c.rot[2]);
    this.root.scale.setScalar(c.scale);
    this.pivot.rotation.set(this.user.pitch, this.user.yaw, 0);
    this.renderer.render(this.scene, this.camera);
  }
}

/* ------------------------------------------------------------------ */
/* Still renders for the gallery (one offscreen pass, then disposed)   */
/* ------------------------------------------------------------------ */

const STILL_VIEWS = {
  top: { cam: [0.4, 3.2, 2.6], look: [0, 0.35, 0], rot: [0, -0.2, 0], bg: ['#4a3d4d', '#1d1a20'] },
  front: { cam: [0, 0.6, 3.6], look: [0, 0.25, 0], rot: [0, 0, 0], bg: ['#3b2f36', '#151317'] },
  'three-quarter': { cam: [2.0, 1.6, 2.6], look: [0, 0.3, 0], rot: [0, 0.1, 0], bg: ['#2a2950', '#121222'] },
};

export function renderStills(finish, views, width = 820, height = 940) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const renderer = makeRenderer(canvas, { preserveDrawingBuffer: true, alpha: false });
  renderer.setSize(width, height, false);
  const { scene, floor } = buildScene(renderer);
  floor.material.opacity = 0.6;
  const speaker = createSpeaker();
  speaker.setFinish(finish);
  scene.add(speaker.group);
  const cam = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
  const out = views.map(name => {
    const v = STILL_VIEWS[name];
    const g = document.createElement('canvas'); g.width = 4; g.height = 256;
    const gx = g.getContext('2d'); const grad = gx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, v.bg[0]); grad.addColorStop(1, v.bg[1]);
    gx.fillStyle = grad; gx.fillRect(0, 0, 4, 256);
    const bgTex = new THREE.CanvasTexture(g); bgTex.colorSpace = THREE.SRGBColorSpace;
    scene.background = bgTex;
    speaker.group.rotation.set(...v.rot);
    cam.position.set(...v.cam); cam.lookAt(...v.look);
    renderer.render(scene, cam);
    const url = canvas.toDataURL('image/webp', 0.86);
    bgTex.dispose();
    return url;
  });
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
}
