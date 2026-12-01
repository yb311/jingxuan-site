// Detour City — Jingxuan Zhou's portfolio as a drivable 3D city.
// A car plans routes with A* over the street graph; roads close at random and it re-plans.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { STOPS } from './content.js';
import { DEMOS } from './demos.js';

const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 820px)').matches;
const rand = (a, b) => a + Math.random() * (b - a);

/* ====================================================================
   renderer / scene
   ==================================================================== */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  location.replace('classic.html');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('#stage').appendChild(renderer.domElement);

const labels = new CSS2DRenderer();
labels.setSize(innerWidth, innerHeight);
Object.assign(labels.domElement.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: 5 });
document.body.appendChild(labels.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.FogExp2(0x05070a, 0.0095);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.5, 900);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 16;
controls.maxDistance = 140;
controls.maxPolarAngle = 1.22;
controls.minPolarAngle = 0.35;

scene.add(new THREE.HemisphereLight(0x5a6b8c, 0x05070a, 0.7));
const moon = new THREE.DirectionalLight(0x8fa8ff, 0.7);
moon.position.set(-40, 80, 30);
scene.add(moon);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.9, 0.55, 0.16);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ====================================================================
   street graph
   ==================================================================== */
const N = 14;            // blocks per side
const B = 10;            // block size (world units)
const ROAD = 2.6;
const NN = (N + 1) * (N + 1);
const half = (N * B) / 2;
const nid = (i, j) => j * (N + 1) + i;
const nodePos = Array.from({ length: NN }, (_, k) => new THREE.Vector3((k % (N + 1)) * B - half, 0, Math.floor(k / (N + 1)) * B - half));
const blocked = new Set();
const ekey = (a, b) => (a < b ? a * 10000 + b : b * 10000 + a);

function neighbors(c) {
  const i = c % (N + 1), j = Math.floor(c / (N + 1)), out = [];
  if (i > 0) out.push(c - 1);
  if (i < N) out.push(c + 1);
  if (j > 0) out.push(c - (N + 1));
  if (j < N) out.push(c + (N + 1));
  return out;
}

function astar(from, to) {
  const t0 = performance.now();
  const g = new Float32Array(NN).fill(Infinity), prev = new Int32Array(NN).fill(-1), closed = new Uint8Array(NN);
  const ti = to % (N + 1), tj = Math.floor(to / (N + 1));
  const h = (c) => Math.abs((c % (N + 1)) - ti) + Math.abs(Math.floor(c / (N + 1)) - tj);
  const open = [from], explored = [];
  g[from] = 0;
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) {
      const fa = g[open[k]] + h(open[k]), fb = g[open[bi]] + h(open[bi]);
      if (fa < fb || (fa === fb && g[open[k]] > g[open[bi]])) bi = k;
    }
    const c = open.splice(bi, 1)[0];
    if (closed[c]) continue;
    closed[c] = 1; explored.push(c);
    if (c === to) break;
    for (const nb of neighbors(c)) {
      if (closed[nb] || blocked.has(ekey(c, nb))) continue;
      if (g[c] + 1 < g[nb]) { g[nb] = g[c] + 1; prev[nb] = c; open.push(nb); }
    }
  }
  let path = null;
  if (prev[to] !== -1 || from === to) {
    path = [to];
    while (path[0] !== from) path.unshift(prev[path[0]]);
  }
  return { path, explored, ms: performance.now() - t0 };
}

/* ====================================================================
   city geometry
   ==================================================================== */
// ground
const ground = new THREE.Mesh(new THREE.PlaneGeometry(N * B + 400, N * B + 400), new THREE.MeshStandardMaterial({ color: 0x07090d, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// roads + dashed centre lines
(() => {
  const len = N * B + ROAD;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x10141b, roughness: 0.95 });
  const dc = document.createElement('canvas'); dc.width = 4; dc.height = 64;
  const dx = dc.getContext('2d'); dx.fillStyle = '#fff'; dx.fillRect(0, 0, 4, 30);
  const dashTex = new THREE.CanvasTexture(dc);
  dashTex.wrapT = THREE.RepeatWrapping; dashTex.repeat.set(1, len / 3);
  const dashMat = new THREE.MeshBasicMaterial({ map: dashTex, color: 0x2c3545, transparent: true, depthWrite: false });
  const roadGeo = new THREE.PlaneGeometry(ROAD, len), dashGeo = new THREE.PlaneGeometry(0.14, len);
  for (let k = 0; k <= N; k++) {
    const p = k * B - half;
    for (const vertical of [true, false]) {
      const r = new THREE.Mesh(roadGeo, roadMat), d = new THREE.Mesh(dashGeo, dashMat);
      for (const m of [r, d]) {
        m.rotation.x = -Math.PI / 2;
        if (!vertical) m.rotation.z = Math.PI / 2;
        m.position.set(vertical ? p : 0, m === r ? 0.01 : 0.02, vertical ? 0 : p);
        scene.add(m);
      }
    }
  }
})();

// window texture for buildings
function windowTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#06080c'; x.fillRect(0, 0, 64, 256);
  const lit = ['#ffd27a', '#ffe7b0', '#9fd4ff', '#c9e6ff'];
  for (let yy = 4; yy < 256; yy += 9) for (let xx = 4; xx < 64; xx += 9) {
    if (Math.random() < 0.3) { x.globalAlpha = rand(0.35, 1); x.fillStyle = lit[(Math.random() * lit.length) | 0]; }
    else { x.globalAlpha = 1; x.fillStyle = '#0d1119'; }
    x.fillRect(xx, yy, 5, 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const isLandmarkBlock = new Set(STOPS.map((s) => s.block[0] * 100 + s.block[1]));
(() => {
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const side = new THREE.MeshStandardMaterial({ color: 0x141a24, roughness: 0.8, metalness: 0.2, emissive: 0xffffff, emissiveMap: windowTexture(), emissiveIntensity: 0.75 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.9 });
  const lots = [];
  const inner = B - ROAD - 0.8, lot = inner / 2;
  for (let bx = 0; bx < N; bx++) for (let bz = 0; bz < N; bz++) {
    if (isLandmarkBlock.has(bx * 100 + bz)) continue;
    const ox = bx * B - half + ROAD / 2 + 0.4, oz = bz * B - half + ROAD / 2 + 0.4;
    const centre = 1.35 - (Math.hypot(bx - N / 2 + 0.5, bz - N / 2 + 0.5) / (N / 2)) * 0.75;
    for (let lx = 0; lx < 2; lx++) for (let lz = 0; lz < 2; lz++) {
      if (Math.random() < 0.18) continue;
      const w = rand(lot * 0.7, lot * 0.92), d = rand(lot * 0.7, lot * 0.92);
      const h = (2 + Math.pow(Math.random(), 2.3) * 16) * centre;
      lots.push([ox + lx * lot + lot / 2, oz + lz * lot + lot / 2, w, h, d]);
    }
  }
  const mesh = new THREE.InstancedMesh(geo, [side, side, roof, roof, side, side], lots.length);
  const m = new THREE.Matrix4();
  lots.forEach(([x, z, w, h, d], k) => { m.makeScale(w, h, d); m.setPosition(x, 0, z); mesh.setMatrixAt(k, m); });
  scene.add(mesh);
})();

// stars
(() => {
  const n = 1400, p = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const th = Math.random() * Math.PI * 2, ph = rand(0.05, 0.9), r = 420;
    p.set([Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r], k * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8aa0c8, size: 1.3, sizeAttenuation: false, fog: false })));
})();

/* ====================================================================
   landmarks
   ==================================================================== */
const towers = [];      // raycast targets
const landmarkFx = [];  // per-frame animation
function iconGeometry(shape) {
  switch (shape) {
    case 'stack': return new THREE.BoxGeometry(1.8, 1.8, 1.8);
    case 'ring': return new THREE.TorusGeometry(1.4, 0.32, 12, 40);
    case 'trophy': return new THREE.OctahedronGeometry(1.6);
    case 'knot': return new THREE.TorusKnotGeometry(0.95, 0.28, 90, 12);
    case 'cone': return new THREE.ConeGeometry(1.3, 2.4, 6);
    case 'ico': return new THREE.IcosahedronGeometry(1.5);
    case 'column': return new THREE.CylinderGeometry(0.9, 0.9, 2.4, 10);
    case 'sphere': return new THREE.SphereGeometry(1.3, 24, 16);
    default: return new THREE.OctahedronGeometry(1.5, 0);
  }
}

STOPS.forEach((stop, idx) => {
  const [bx, bz] = stop.block;
  stop.node = nid(bx, bz);
  const cx = bx * B - half + B / 2, cz = bz * B - half + B / 2;
  const col = new THREE.Color(stop.color);
  const h = stop.height;
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, h, 4.4), new THREE.MeshStandardMaterial({ color: 0x0b0f16, metalness: 0.7, roughness: 0.25 }));
  body.position.y = h / 2; body.userData.stop = idx; g.add(body); towers.push(body);

  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(1.6), toneMapped: false }));
  edges.position.y = h / 2; g.add(edges);

  const bandMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.2), toneMapped: false });
  for (let y = 2.5; y < h - 1; y += 3) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.09, 4.5), bandMat); band.position.y = y; g.add(band);
  }
  // pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(B - ROAD - 0.6, 0.12, B - ROAD - 0.6), new THREE.MeshStandardMaterial({ color: 0x0c1017, roughness: 0.6 }));
  pad.position.y = 0.06; g.add(pad);

  const icon = new THREE.Mesh(iconGeometry(stop.shape), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2, roughness: 0.3, flatShading: true }));
  icon.position.y = h + 3.2; g.add(icon);

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 90, 8, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  beam.position.y = h + 45; g.add(beam);

  const ring = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.8, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.15; g.add(ring);

  const el = document.createElement('div');
  el.className = 'lm-label'; el.style.setProperty('--c', stop.color);
  el.innerHTML = `<i>${idx + 1}</i>${stop.label}`;
  el.addEventListener('click', (e) => { e.stopPropagation(); goTo(idx); });
  const lbl = new CSS2DObject(el); lbl.position.set(0, h + 6.6, 0); g.add(lbl);
  stop.labelEl = el;

  landmarkFx.push({ icon, ring, beam, phase: idx * 0.7 });
});

/* ====================================================================
   the car
   ==================================================================== */
const ACCENT = new THREE.Color('#39ff9c');
const car = new THREE.Group();
(() => {
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 2.5), new THREE.MeshStandardMaterial({ color: 0x0a120e, emissive: ACCENT, emissiveIntensity: 0.9, roughness: 0.4 }));
  body.position.y = 0.45; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 1.2), new THREE.MeshStandardMaterial({ color: 0x06090c, metalness: 0.8, roughness: 0.2 }));
  cabin.position.set(0, 0.9, -0.15); car.add(cabin);
  const white = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.6), toneMapped: false });
  const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.2, 0.3), toneMapped: false });
  for (const s of [-0.42, 0.42]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.05), white); hl.position.set(s, 0.5, 1.27); car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), red); tl.position.set(s, 0.5, -1.27); car.add(tl);
  }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  cone.rotation.x = -Math.PI / 2; cone.position.set(0, 0.5, 5.7); car.add(cone);
  const glow = new THREE.PointLight(0x39ff9c, 40, 16, 2); glow.position.y = 2; car.add(glow);
})();
scene.add(car);

// trail
const TRAIL = 90;
const trailPos = new Float32Array(TRAIL * 3);
const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: ACCENT.clone().multiplyScalar(1.5), transparent: true, opacity: 0.7, toneMapped: false }));
trail.frustumCulled = false; scene.add(trail);
let trailN = 0;

// planned-route ribbon
const MAXSEG = 400;
const ribPos = new Float32Array(MAXSEG * 18);
const ribGeo = new THREE.BufferGeometry(); ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
const ribbon = new THREE.Mesh(ribGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#5ab8ff').multiplyScalar(1.4), transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }));
ribbon.frustumCulled = false; scene.add(ribbon);
function setRibbon(pts) {
  let o = 0; const w = 0.22;
  for (let k = 0; k < pts.length - 1 && k < MAXSEG; k++) {
    const a = pts[k], b = pts[k + 1];
    let dx = b.x - a.x, dz = b.z - a.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const nx = -dz * w, nz = dx * w, ax = a.x - dx * w, az = a.z - dz * w, bx = b.x + dx * w, bz = b.z + dz * w, y = 0.06;
    ribPos.set([ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz, ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz], o); o += 18;
  }
  ribGeo.setDrawRange(0, o / 3); ribGeo.attributes.position.needsUpdate = true;
}

// goal marker
const goalRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.5, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#5ab8ff').multiplyScalar(2), transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
goalRing.rotation.x = -Math.PI / 2; goalRing.position.y = 0.08; goalRing.visible = false; scene.add(goalRing);

/* ====================================================================
   A* exploration pillars, traffic, roadblocks
   ==================================================================== */
const pillarGeo = new THREE.CylinderGeometry(0.32, 0.32, 1, 8); pillarGeo.translate(0, 0.5, 0);
const pillars = new THREE.InstancedMesh(pillarGeo, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), NN);
pillars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
pillars.frustumCulled = false; scene.add(pillars);
for (let k = 0; k < NN; k++) pillars.setColorAt(k, new THREE.Color(0, 0, 0));
pillars.count = 0;
let flash = null; // {list, t0}
const _m = new THREE.Matrix4(), _c = new THREE.Color(), PCOL = new THREE.Color('#5ab8ff');
function updatePillars(now) {
  if (!flash) return;
  let alive = false;
  flash.list.forEach((node, k) => {
    const age = now - flash.t0 - k * 14;
    const grow = Math.min(1, Math.max(0, age / 260)), fade = Math.max(0, 1 - Math.max(0, age) / 1400);
    if (fade > 0) alive = true;
    const p = nodePos[node];
    _m.makeScale(1, 0.01 + grow * 7 * (1 - (1 - fade) * 0.5), 1); _m.setPosition(p.x, 0, p.z);
    pillars.setMatrixAt(k, _m);
    pillars.setColorAt(k, _c.copy(PCOL).multiplyScalar(age < 0 ? 0 : fade * 1.6));
  });
  pillars.count = flash.list.length;
  pillars.instanceMatrix.needsUpdate = true; pillars.instanceColor.needsUpdate = true;
  if (!alive) { flash = null; pillars.count = 0; }
}

// ambient traffic
const TRAFFIC = mobile ? 26 : 48;
const traffic = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.3, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), TRAFFIC);
traffic.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(traffic);
const cars = Array.from({ length: TRAFFIC }, (_, k) => {
  const along = Math.random() < 0.5, dir = Math.random() < 0.5 ? 1 : -1;
  const line = (((Math.random() * (N + 1)) | 0) * B - half) + dir * 0.65;
  const col = dir > 0 ? new THREE.Color(2.4, 2.2, 1.8) : new THREE.Color(2.6, 0.25, 0.3);
  traffic.setColorAt(k, col);
  return { along, dir, line, t: rand(-half, half), v: rand(5, 10) };
});
function updateTraffic(dt) {
  cars.forEach((c, k) => {
    c.t += c.dir * c.v * dt;
    if (c.t > half + 4) c.t = -half - 4; if (c.t < -half - 4) c.t = half + 4;
    _m.makeRotationY(c.along ? 0 : Math.PI / 2);
    _m.setPosition(c.along ? c.line : c.t, 0.3, c.along ? c.t : c.line);
    traffic.setMatrixAt(k, _m);
  });
  traffic.instanceMatrix.needsUpdate = true;
}

// roadblocks
const stripe = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 16; const x = c.getContext('2d');
  for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#ff2a4a'; x.beginPath(); x.moveTo(k * 8, 0); x.lineTo(k * 8 + 8, 0); x.lineTo(k * 8, 16); x.lineTo(k * 8 - 8, 16); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const barrierMat = new THREE.MeshBasicMaterial({ map: stripe, color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false });
const postMat = new THREE.MeshStandardMaterial({ color: 0x222831 });
const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.3, 0.4), toneMapped: false });
const barriers = [];
function placeBarrier(a, b) {
  blocked.add(ekey(a, b));
  const pa = nodePos[a], pb = nodePos[b];
  const g = new THREE.Group();
  g.position.set((pa.x + pb.x) / 2, 0, (pa.z + pb.z) / 2);
  if (Math.abs(pa.x - pb.x) > 0.1) g.rotation.y = Math.PI / 2;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 0.12), barrierMat); bar.position.y = 0.9; g.add(bar);
  for (const s of [-1.2, 1.2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), postMat); p.position.set(s, 0.45, 0); g.add(p); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMat); lamp.position.y = 1.3; g.add(lamp);
  const el = document.createElement('div'); el.innerHTML = '<span class="block-label">ROAD CLOSED</span>';
  const lbl = new CSS2DObject(el); lbl.position.y = 2.6; g.add(lbl);
  setTimeout(() => { g.remove(lbl); lbl.element.remove(); }, 1900);
  g.scale.setScalar(0.01); g.userData = { born: performance.now(), lamp, key: ekey(a, b) };
  scene.add(g); barriers.push(g);
  if (barriers.length > 7) { const old = barriers.shift(); blocked.delete(old.userData.key); scene.remove(old); }
}

/* ====================================================================
   driving state machine
   ==================================================================== */
const state = {
  node: STOPS[0].node, path: null, seg: 0, s: 0, driving: false, target: -1, goal: -1,
  blocksLeft: 0, nextBlockAt: 0, tripStart: 0, detours: 0, heading: 0, tour: false, current: -1,
};
car.position.copy(nodePos[state.node]);
const SPEED = reduced ? 32 : 17;

function plan(from, to) {
  let r = astar(from, to);
  if (!r.path) { barriers.forEach((b) => { blocked.delete(b.userData.key); scene.remove(b); }); barriers.length = 0; r = astar(from, to); }
  if (r.path) { const t0 = performance.now(); for (let k = 0; k < 40; k++) astar(from, to); r.ms = (performance.now() - t0) / 40; }
  flash = { list: r.explored, t0: performance.now() };
  tele.explored.textContent = r.explored.length;
  tele.time.textContent = r.ms < 1 ? Math.max(1, Math.round(r.ms * 1000)) + ' µs' : r.ms.toFixed(1) + ' ms';
  return r;
}

function goTo(idx, nodeOverride) {
  const goal = nodeOverride ?? STOPS[idx].node;
  if (idx >= 0) setActive(idx);
  if (!state.driving && state.node === goal) { if (idx >= 0) openPanel(idx); return; }
  closePanel();
  const from = state.driving ? state.path[state.seg + 1] : state.node;
  const r = plan(from, goal);
  state.path = state.driving ? [state.path[state.seg], ...r.path] : r.path;
  if (!state.driving) { state.seg = 0; state.s = 0; state.tripStart = performance.now(); }
  else state.seg = 0;
  state.driving = true; state.target = idx; state.goal = goal;
  const long = state.path.length > 6;
  state.blocksLeft = long ? (Math.random() < 0.55 ? 2 : 1) : 0;
  state.nextBlockAt = performance.now() + rand(700, 1300);
  tele.route.textContent = state.path.length - 1;
  goalRing.position.set(nodePos[goal].x, 0.08, nodePos[goal].z); goalRing.visible = true;
  hideHint();
}

function maybeCloseRoad(now) {
  if (state.blocksLeft <= 0 || now < state.nextBlockAt) return;
  const remaining = state.path.length - 1 - state.seg;
  if (remaining < 4) { state.blocksLeft = 0; return; }
  const k = state.seg + 2 + Math.floor(Math.random() * Math.min(2, remaining - 3));
  const a = state.path[k], b = state.path[k + 1];
  if (b === undefined || b === state.goal) return;
  placeBarrier(a, b);
  const r = plan(state.path[state.seg + 1], state.goal);
  state.path = [state.path[state.seg], ...r.path];
  state.seg = 0;
  state.detours++;
  state.blocksLeft--;
  state.nextBlockAt = now + rand(1300, 2200);
  tele.detours.textContent = state.detours;
  tele.route.textContent = state.path.length - 1;
  flashTele();
  toast(`<b>⛔ Road closed.</b> Re-planning with A* · ${r.explored.length} nodes · ${tele.time.textContent}`);
}

const _a = new THREE.Vector3();
function updateCar(dt, now) {
  if (state.driving) {
    const ramp = Math.min(1, (now - state.tripStart) / 600);
    state.s += (SPEED * (0.35 + 0.65 * ramp) * dt) / B;
    while (state.s >= 1) {
      state.s -= 1; state.seg++;
      if (state.seg >= state.path.length - 1) { arrive(); break; }
    }
    if (state.driving) {
      const a = nodePos[state.path[state.seg]], b = nodePos[state.path[state.seg + 1]];
      car.position.lerpVectors(a, b, state.s);
      const want = Math.atan2(b.x - a.x, b.z - a.z);
      let d = want - state.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      state.heading += d * Math.min(1, dt * 12);
      setRibbon([car.position, ...state.path.slice(state.seg + 1).map((n) => nodePos[n])]);
      maybeCloseRoad(now);
    }
  }
  car.rotation.y = state.heading;
  car.position.y = state.driving ? Math.sin(now / 60) * 0.02 : 0;
  // trail
  if (state.driving || trailN > 0) {
    trailPos.copyWithin(3, 0, (TRAIL - 1) * 3);
    trailPos.set(state.driving ? [car.position.x, 0.25, car.position.z] : trailPos.subarray(3, 6), 0);
    trailN = state.driving ? Math.min(TRAIL, trailN + 1) : Math.max(0, trailN - 2);
    trailGeo.setDrawRange(0, trailN); trailGeo.attributes.position.needsUpdate = true;
  }
}

function arrive() {
  state.driving = false;
  state.node = state.goal;
  car.position.copy(nodePos[state.node]);
  setRibbon([]);
  goalRing.visible = false;
  if (state.target >= 0) openPanel(state.target);
}

/* ====================================================================
   camera follow + intro swoop
   ==================================================================== */
const camOffset = new THREE.Vector3(34, 44, 40).multiplyScalar(mobile ? 1.25 : 1);
camera.position.copy(car.position).add(camOffset.clone().multiplyScalar(4.2));
controls.target.copy(car.position);
controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.35;
let swoop = null;
const _t = new THREE.Vector3(), _r = new THREE.Vector3();
function updateCamera(dt, now) {
  _t.copy(car.position);
  if (panel.classList.contains('open') && !mobile) {
    _r.setFromMatrixColumn(camera.matrixWorld, 0); _r.y = 0; _r.normalize();
    _t.addScaledVector(_r, controls.getDistance() * 0.28);
  } else if (panel.classList.contains('open') && mobile) {
    _r.set(camera.position.x - controls.target.x, 0, camera.position.z - controls.target.z).normalize();
    _t.addScaledVector(_r, -controls.getDistance() * 0.22);
  }
  const f = 1 - Math.exp(-dt * 3.2);
  _a.subVectors(_t, controls.target).multiplyScalar(f);
  controls.target.add(_a); camera.position.add(_a);
  if (swoop) {
    const p = Math.min(1, (now - swoop.t0) / swoop.dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const dir = _r.subVectors(camera.position, controls.target).normalize();
    const want = dir.lerp(camOffset.clone().normalize(), e * 0.25).normalize();
    camera.position.copy(controls.target).addScaledVector(want, swoop.from + (swoop.to - swoop.from) * e);
    if (p >= 1) swoop = null;
  }
}

/* ====================================================================
   UI: dock, panel, toast, telemetry
   ==================================================================== */
const tele = { explored: $('#tExplored'), route: $('#tRoute'), detours: $('#tDetours'), time: $('#tTime'), fps: $('#tFps') };
function flashTele() { [tele.detours, tele.route].forEach((e) => { e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 900); }); }

let toastTimer;
function toast(html) { const t = $('#toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }

let hintHidden = false;
function hideHint() { if (!hintHidden) { hintHidden = true; $('#hintBottom').style.opacity = 0; } }

const dock = $('#dock');
STOPS.forEach((s, i) => {
  const b = document.createElement('button');
  b.style.setProperty('--c', s.color);
  b.innerHTML = `<i>${i + 1}</i><span>${s.label}</span>`;
  b.addEventListener('click', () => { stopTour(); goTo(i); });
  dock.appendChild(b);
});
function setActive(idx) {
  state.current = idx;
  [...dock.children].forEach((b, i) => b.classList.toggle('active', i === idx));
  STOPS.forEach((s, i) => s.labelEl.classList.toggle('active', i === idx));
  if (mobile) dock.children[idx]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}

const panel = $('#panel');
let cleanupDemo = null, countdownTimer = null;
function openPanel(idx) {
  hideHint();
  const s = STOPS[idx];
  panel.style.setProperty('--c', s.color);
  $('#pKicker').textContent = s.kicker;
  $('#pTitle').textContent = s.title;
  $('#pBody').innerHTML = s.html;
  $('#pStep').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(STOPS.length).padStart(2, '0')}`;
  $('#prevBtn').style.visibility = idx === 0 ? 'hidden' : 'visible';
  $('#nextBtn').firstChild.textContent = idx === STOPS.length - 1 ? 'Back to start ↺' : 'Next stop →';
  cleanupDemo?.(); cleanupDemo = null;
  const demoEl = $('#pDemo'); demoEl.innerHTML = '';
  const photoEl = $('#pPhoto'); photoEl.innerHTML = '';
  if (s.demo && DEMOS[s.demo]) cleanupDemo = DEMOS[s.demo](demoEl);
  if (s.photo) {
    const img = new Image(); img.src = s.photo[0]; img.alt = s.photo[1];
    img.onerror = () => { photoEl.innerHTML = `<div class="placeholder"><span>📷 photo coming soon</span><small>${s.photo[1]}</small></div>`; };
    photoEl.appendChild(img);
  }
  $('#panelScroll').scrollTop = 0;
  panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false');
  countUp();
  if (state.tour) startCountdown();
}
function closePanel() {
  panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true');
  cleanupDemo?.(); cleanupDemo = null;
  cancelCountdown();
}
function countUp() {
  document.querySelectorAll('#pBody [data-count]').forEach((el) => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = (now) => { const p = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(2, -10 * p))).toLocaleString(); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const next = () => goTo((state.current + 1) % STOPS.length);
const prev = () => goTo((state.current - 1 + STOPS.length) % STOPS.length);
$('#nextBtn').addEventListener('click', () => { cancelCountdown(); if (state.current === STOPS.length - 1) stopTour(); next(); });
$('#prevBtn').addEventListener('click', () => { stopTour(); prev(); });
$('#panelClose').addEventListener('click', () => { stopTour(); closePanel(); });

// auto tour
const tourBtn = $('#tourBtn');
function startTour() { state.tour = true; tourBtn.classList.add('on'); tourBtn.textContent = '■ Stop tour'; if (state.current < 0 || (!state.driving && !panel.classList.contains('open'))) goTo(Math.max(0, state.current)); else if (panel.classList.contains('open')) startCountdown(); }
function stopTour() { state.tour = false; tourBtn.classList.remove('on'); tourBtn.textContent = '▶ Auto tour'; cancelCountdown(); }
tourBtn.addEventListener('click', () => (state.tour ? stopTour() : startTour()));
function startCountdown() {
  cancelCountdown();
  const bar = $('#countdown'); const dur = STOPS[state.current]?.demo ? 12000 : 8000;
  bar.style.transition = 'none'; bar.style.width = '0';
  requestAnimationFrame(() => { bar.style.transition = `width ${dur}ms linear`; bar.style.width = '100%'; });
  countdownTimer = setTimeout(() => { if (state.current === STOPS.length - 1) { stopTour(); return; } next(); }, dur);
}
function cancelCountdown() { clearTimeout(countdownTimer); const bar = $('#countdown'); bar.style.transition = 'none'; bar.style.width = '0'; }
panel.addEventListener('pointerdown', (e) => { if (!e.target.closest('#nextBtn')) cancelCountdown(); });
$('#panelScroll').addEventListener('wheel', () => cancelCountdown(), { passive: true });

$('#brandBtn').addEventListener('click', (e) => { e.preventDefault(); stopTour(); goTo(0); });

/* ====================================================================
   input: click towers / ground, hover, keys
   ==================================================================== */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let down = null;
function pick(e) {
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(towers, false)[0];
  if (hit) return { stop: hit.object.userData.stop };
  const g = ray.intersectObject(ground, false)[0];
  return g ? { point: g.point } : null;
}
renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; controls.autoRotate = false; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || document.body.classList.contains('intro-on')) return;
  const p = pick(e); if (!p) return;
  stopTour();
  if (p.stop !== undefined) { goTo(p.stop); return; }
  const i = Math.round((p.point.x + half) / B), j = Math.round((p.point.z + half) / B);
  if (i < 0 || j < 0 || i > N || j > N) return;
  setActive(-1);
  goTo(-1, nid(i, j));
});
let hoverT = 0;
renderer.domElement.addEventListener('pointermove', (e) => {
  if (performance.now() - hoverT < 60) return; hoverT = performance.now();
  const p = pick(e); renderer.domElement.style.cursor = p && p.stop !== undefined ? 'pointer' : 'crosshair';
});
addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea') || document.body.classList.contains('intro-on')) return;
  const d = parseInt(e.key, 10);
  if (d >= 1 && d <= STOPS.length) { stopTour(); goTo(d - 1); }
  else if (e.key === 't' || e.key === 'T') state.tour ? stopTour() : startTour();
  else if (e.key === 'Escape') { stopTour(); closePanel(); }
  else if (e.key === 'ArrowRight' && state.current >= 0) next();
  else if (e.key === 'ArrowLeft' && state.current > 0) prev();
});

/* ====================================================================
   intro
   ==================================================================== */
document.body.classList.add('intro-on');
(async () => {
  const boot = $('#boot');
  const lines = [
    ['> booting detour_city.js', ''],
    [`> generating ${N + 1}×${N + 1} street grid … ok`, ''],
    [`> placing ${STOPS.length} landmarks … ok`, ''],
    ['> road closed.', 'w'],
    ['> computing detour with A* … ok', ''],
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  let html = '';
  for (const [text, cls] of lines) {
    for (let i = 1; i <= text.length; i += 2) { boot.innerHTML = html + `<span class="${cls}">${text.slice(0, i)}</span>`; await wait(14); }
    html += `<span class="${cls}">${text}</span>\n`; boot.innerHTML = html; await wait(170);
  }
  $('#introTitle').classList.add('in');
  $('#startBtn').focus({ preventScroll: true });
})();
function start() {
  if (!document.body.classList.contains('intro-on')) return;
  document.body.classList.remove('intro-on');
  $('#intro').classList.add('gone');
  controls.autoRotate = false;
  swoop = { t0: performance.now(), dur: reduced ? 1 : 2600, from: controls.getDistance(), to: camOffset.length() };
  setTimeout(() => goTo(0), reduced ? 0 : 2300);
}
$('#startBtn').addEventListener('click', start);
addEventListener('keydown', (e) => { if (e.key === 'Enter' && document.body.classList.contains('intro-on')) start(); });

/* ====================================================================
   loop
   ==================================================================== */
const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0;
function loop() {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.05, clock.getDelta()), now = performance.now();
  updateCar(dt, now);
  updateCamera(dt, now);
  controls.update();
  updateTraffic(dt);
  updatePillars(now);
  landmarkFx.forEach((l) => {
    l.icon.rotation.y += dt * 0.8; l.icon.position.y += Math.sin(now / 700 + l.phase) * 0.004;
    const p = ((now / 2200 + l.phase) % 1); l.ring.scale.setScalar(1 + p * 0.8); l.ring.material.opacity = 1 - p;
  });
  const gp = (now / 900) % 1; goalRing.scale.setScalar(1 + gp * 1.2); goalRing.material.opacity = 1 - gp;
  barriers.forEach((b) => {
    const a = Math.min(1, (now - b.userData.born) / 280); b.scale.setScalar(a < 1 ? Math.max(0.01, a + Math.sin(a * Math.PI) * 0.35) : 1);
    b.userData.lamp.visible = Math.floor(now / 350) % 2 === 0;
  });
  composer.render();
  labels.render(scene, camera);
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 0.5) { tele.fps.textContent = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
}
loop();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  bloom.resolution.set(innerWidth, innerHeight); labels.setSize(innerWidth, innerHeight);
});

console.log('%c❯ detour_city', 'color:#39ff9c;font:600 16px monospace');
console.log('%cHand-written with three.js. The car runs A* on a (N+1)² street graph; closed roads are removed edges.\nSource: https://github.com/yb311/jingxuan-site', 'color:#8b95a5;font:12px monospace');
