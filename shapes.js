// What the character cloud turns into for each section.
// build(c) sets targets once; tick(c, dt) moves them every frame.
// size is how much room the shape needs, [width, height] in cloud units; mid is where its middle sits.
// c.t = xyz target per character, c.want = glyph, size, accent (0-1), alpha.

import { GLYPHS, LATIN_N, HAN_AT } from './cloud.js';
import { LAND } from './land.js';

const { sin, cos, PI, sqrt, abs, floor, random, min, max, exp, hypot } = Math;
export const tall = () => innerWidth <= 600 || (innerWidth <= 900 && innerHeight > innerWidth); // one column; matches style.css
const TAU = PI * 2, HAN_N = GLYPHS.length - HAN_AT;
const latin = (r) => floor(r * LATIN_N), han = (r) => HAN_AT + floor(r * HAN_N);
const digit = (r) => 52 + floor(r * 10);
const any = (r) => floor(r * GLYPHS.length);
const put = (c, i, x, y, z) => { c.t[i * 3] = x; c.t[i * 3 + 1] = y; c.t[i * 3 + 2] = z; };
const dress = (c, i, g, size, accent, alpha) => { const j = i * 4; c.want[j] = g; c.want[j + 1] = size; c.want[j + 2] = accent; c.want[j + 3] = alpha; };
const dust = (c, i, spread = 2.4) => {
  const a = c.rnd[i] * 997 % 1 * TAU, u = (c.rnd[i] * 7919 % 1) * 2 - 1, r = spread * (0.5 + (c.rnd[i] * 104729 % 1) * 0.6), q = sqrt(1 - u * u);
  put(c, i, r * q * cos(a), r * u * 0.7, r * q * sin(a) - 0.5);
  dress(c, i, any(c.rnd[i]), 0.02, 0, 0.28);
};

// Sample evenly spread points inside drawn text. Returns [x, y] pairs in cloud units.
const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
export function textPoints(lines, width, { weight = 800, lead = 1.08, maxSize = 1 } = {}) {
  const F = 120, font = `${weight} ${F}px "Unbounded","Arial Black",sans-serif`;
  pen.font = font;
  const w = Math.ceil(max(1, ...lines.map((l) => pen.measureText(l).width))), h = Math.ceil(F * lead * lines.length);
  pen.canvas.width = w; pen.canvas.height = h;
  pen.font = font; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  lines.forEach((l, i) => pen.fillText(l, w / 2, F * lead * (i + 0.5)));
  const d = pen.getImageData(0, 0, w, h).data, out = [], k = min(width / w, maxSize / F);
  const step = w * h > 400000 ? 3 : 2;
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 128) out.push([(x - w / 2) * k, (h / 2 - y) * k]);
  for (let i = out.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.length ? out : [[0, 0]];
}

// ---------------------------------------------------------------- opening: the name
export const name = {
  pull: 24, size: [2.15, 0.95],
  build(c) {
    const pts = textPoints(['JINGXUAN', 'ZHOU'], 2.05).sort((a, b) => a[0] - b[0]), used = floor(c.N * 0.86);
    for (let i = 0; i < c.N; i++) {
      if (i >= used) { dust(c, i); continue; }
      // colour follows c.rnd, so picking by c.rnd runs the palette across the letters
      const q = pts[min(pts.length - 1, floor(min(0.999, max(0, c.rnd[i] + (random() - 0.5) * 0.09)) * pts.length))];
      put(c, i, q[0] + (random() - 0.5) * 0.008, q[1] + (random() - 0.5) * 0.008, (c.rnd[i] - 0.5) * 0.16);
      dress(c, i, any(c.rnd[i]), 0.021 + c.rnd[i] * 0.012, 0, 0.95);
    }
  },
};

// ---------------------------------------------------------------- OCRFlow: loose letters scanned into a page
export const page = {
  yaw: -0.42, pitch: 0.12, scan: 0, size: [2.1, 1.95], mid: [0.12, 0.02],
  enter() { this.scan = 0; },
  act() { this.scan = 0; },
  build(c) {
    const slots = [], R = 40, C = 38, W = 1.16, H = 1.62;
    for (let s = 0; s < 4; s++) for (let r = 0; r < R; r++) {
      const head = r < 2, gap = r === 2 || r === 13 || r === 24 || r === 25 || r === 35;
      if (gap) continue;
      const table = r > 25 && r < 35, end = r === 12 || r === 23 || r === 39 ? C * 0.55 : head ? C * 0.62 : C;
      let word = 3 + floor(random() * 6);
      for (let q = 0; q < end; q++) {
        if (table ? q % 10 > 6 : !word--) { if (!table) word = 2 + floor(random() * 8); continue; }
        slots.push([(q / (C - 1) - 0.5) * W + s * 0.2, (0.5 - r / (R - 1)) * H + s * 0.06, -s * 0.42, head, table, s]);
      }
    }
    this.slots = slots; this.home = new Float32Array(c.N * 3);
    for (let i = 0; i < c.N; i++) {
      const a = random() * TAU, r = 0.3 + random() * 0.85;
      this.home.set([cos(a) * r, (random() - 0.5) * 2.1, sin(a) * r * 0.8], i * 3);
    }
  },
  tick(c, dt) {
    this.scan = c.still ? 9 : this.scan + dt;
    const y = 1.0 - max(0, this.scan - 0.7) * 0.62, { slots, home } = this, n = slots.length;
    for (let i = 0; i < c.N; i++) {
      const s = slots[i], j = i * 3;
      if (i < n && s[1] > y) {
        put(c, i, s[0], s[1], s[2]);
        const hot = max(0, 1 - (s[1] - y) * 6) * (y > -1.1);
        dress(c, i, s[4] ? digit(c.rnd[i]) : latin(c.rnd[i]), (s[3] ? 0.05 : 0.036) + hot * 0.03, max(hot, s[3] ? 1 : 0), s[5] ? 0.42 / s[5] : 1);
      } else if (i >= n && i < n + 700 && y > -1) { // the scanning beam
        put(c, i, (c.rnd[i] - 0.5) * 1.7, y, 0.06); dress(c, i, any(c.rnd[i]), 0.02, 1, 1);
      } else {
        const a = c.time * 0.12 * (c.rnd[i] - 0.3), x = home[j], z = home[j + 2], far = i < n ? 1 : 1.3;
        put(c, i, (x * cos(a) - z * sin(a)) * far, home[j + 1] * far * 0.9, (x * sin(a) + z * cos(a)) * far - (i < n ? 0 : 0.9));
        dress(c, i, any(c.rnd[i]), 0.026, 0, i < n ? 0.8 : 0.16);
      }
    }
  },
};

// ---------------------------------------------------------------- daily-brief: a globe with stories flying between cities
const bits = Uint8Array.from(atob(LAND), (q) => q.charCodeAt(0));
const isLand = (lon, lat) => { const k = min(89, floor((90 - lat) / 2)) * 180 + min(179, floor((lon + 180) / 2)); return bits[k >> 3] >> (k & 7) & 1; };
const onGlobe = (lon, lat, r) => { const a = lon * PI / 180, b = lat * PI / 180; return [r * cos(b) * sin(a), r * sin(b), r * cos(b) * cos(a)]; };
const CITIES = [[-84, 34], [-74, 41], [0, 51], [2, 49], [116, 40], [140, 36], [77, 29], [31, 30], [-47, -23], [151, -34], [37, -1], [103, 1]];
export const globe = {
  size: [2.1, 2.1], yaw: 1.3, pitch: 0.28, spin: 0.16, zh: false, flip: 9,
  act() { this.zh = !this.zh; this.flip = 0; },
  build(c) {
    const R = 0.86; this.land = []; this.arcs = [];
    while (this.land.length < c.N * 0.72) {
      const u = random() * 2 - 1, lat = Math.asin(u) * 180 / PI, lon = random() * 360 - 180, l = isLand(lon, lat);
      if (l || random() < 0.045) this.land.push([...onGlobe(lon, lat, R), l]);
    }
    for (let k = 0; k < 14; k++) {
      const a = CITIES[k % CITIES.length], b = CITIES[(k * 5 + 3) % CITIES.length];
      this.arcs.push([onGlobe(...a, R), onGlobe(...b, R), random()]);
    }
    for (let i = 0; i < c.N; i++) {
      const s = this.land[i];
      if (s) { put(c, i, s[0], s[1], s[2]); dress(c, i, 0, s[3] ? 0.031 : 0.016, 0, s[3] ? 1 : 0.5); } else if (i > c.N * 0.86) dust(c, i, 2.6);
    }
  },
  tick(c, dt) {
    this.flip += dt;
    const line = 1 - this.flip * 1.7, a0 = this.land.length, a1 = floor(c.N * 0.86);
    for (let i = 0; i < a0; i++) {
      const y = c.t[i * 3 + 1], done = y > line, zh = done ? this.zh : !this.zh;
      c.want[i * 4] = zh ? han(c.rnd[i]) : latin(c.rnd[i]);
      c.want[i * 4 + 2] = abs(y - line) < 0.12 ? 1 : 0;
    }
    for (let i = a0; i < a1; i++) {
      const [a, b, o] = this.arcs[i % this.arcs.length], head = (c.time * 0.22 + o) % 1.4, f = head - c.rnd[i] * 0.4;
      const g = min(1, max(0, f)), h = 1 + sin(g * PI) * 0.42;
      let x = a[0] * (1 - g) + b[0] * g, y = a[1] * (1 - g) + b[1] * g, z = a[2] * (1 - g) + b[2] * g; const l = 0.86 / (hypot(x, y, z) || 1);
      x *= l * h; y *= l * h; z *= l * h;
      put(c, i, x, y, z); dress(c, i, latin(c.rnd[i]), 0.028, 1, f > 0 && f < 1 ? 1 : 0);
      if (f < 0 || f >= 1) { c.p[i * 3] = x; c.p[i * 3 + 1] = y; c.p[i * 3 + 2] = z; }
    }
  },
};

// ---------------------------------------------------------------- personal-newsroom: a storm of noise, one sentence out
export const storm = {
  size: [2.3, 2.3], mid: [0, -0.06], pitch: 0.2, text: 'what changed today?', pull: 60, damp: 9,
  act(v) { this.text = v.trim().slice(0, 60) || 'what changed today?'; this.lay(); },
  lay() {
    const words = this.text.split(/\s+/), lines = [''];
    for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + w).length > 15) lines.push(w); else lines[lines.length - 1] = l ? l + ' ' + w : w; }
    this.pts = textPoints(lines, 1.7, { maxSize: min(0.2, 0.8 / lines.length) });
  },
  build(c) {
    this.lay(); this.s = [];
    for (let i = 0; i < c.N; i++) this.s.push([random() * TAU, random(), random()]);
  },
  tick(c, dt) {
    const words = floor(c.N * 0.36), ca = cos(this.pitch), sa = sin(this.pitch);
    for (let i = 0; i < c.N; i++) {
      if (i < words) {
        const q = this.pts[i % this.pts.length], y = q[1] - 0.66;
        put(c, i, q[0], y * ca + 0.25 * sa, 0.25 * ca - y * sa);
        dress(c, i, latin(c.rnd[i]), 0.024, 1, 1); continue;
      }
      const s = this.s[i]; s[1] += dt * (0.05 + s[2] * 0.07);
      const reborn = s[1] > 1; if (reborn) s[1] = 0;
      const h = s[1], r = 0.05 + (1 - h) ** 2.1 * 1.25 * (0.55 + s[2] * 0.6);
      s[0] += dt * min(7, 0.75 / (r + 0.08));
      const x = cos(s[0]) * r, y = 1.02 - h * 1.3 + sin(s[0] * 2 + h * 9) * 0.03, z = sin(s[0]) * r;
      put(c, i, x, y, z); dress(c, i, any(s[2]), 0.02 + (1 - h) * 0.018, h > 0.86 ? 1 : 0, min(1, h * 9) * 0.9);
      if (reborn) { c.p[i * 3] = x; c.p[i * 3 + 1] = y; c.p[i * 3 + 2] = z; c.look[i * 4 + 3] = 0; }
    }
  },
};

// ---------------------------------------------------------------- unit-converter: a surface you can swap the formula of
const SURF = {
  ripple: (x, y, t) => { const r = hypot(x, y) * 7; return sin(r - t * 2.4) / (1 + r * 0.35) * 0.55; },
  waves: (x, y, t) => sin(x * 4 + t) * cos(y * 4 - t * 0.7) * 0.24,
  saddle: (x, y, t) => (x * x - y * y) * 0.5 * cos(t * 0.7),
  bell: (x, y, t) => exp(-(x * x + y * y) * 3.2) * (0.85 + 0.15 * sin(t * 2)) - 0.25,
};
export const surface = {
  size: [3.25, 2.5], mid: [0, -0.1], pitch: 0.62, yaw: 0.5, spin: 0.12, f: 'ripple', pull: 44,
  act(v) { this.f = v; },
  build(c) { this.side = floor(sqrt(c.N)); },
  tick(c) {
    const n = this.side, f = SURF[this.f];
    for (let i = 0; i < c.N; i++) {
      if (i >= n * n) { dust(c, i); continue; }
      const x = ((i % n) / (n - 1) - 0.5) * 2.1, z = (floor(i / n) / (n - 1) - 0.5) * 2.1, y = f(x, z, c.time);
      put(c, i, x, y, z);
      dress(c, i, i % 3 ? digit(c.rnd[i]) : LATIN_N + floor(c.rnd[i] * 18), 0.02 + max(0, y) * 0.03, min(1, max(0, y * 3.2)), 0.92);
    }
  },
};

// ---------------------------------------------------------------- time-elapsed: a working clock
export const clock = {
  size: [2.45, 2.45],
  from: Date.parse('2025-12-14T07:03:39Z'), yaw: -0.16,
  act(v) { const d = new Date(v + 'T00:00'); if (!isNaN(d)) { this.from = +d; this.last = ''; } },
  build(c) {
    this.chars = {}; for (const ch of '0123456789:') this.chars[ch] = textPoints([ch], 9, { maxSize: 0.36 });
    this.words = textPoints(['days'], 0.5, { maxSize: 0.13 }); this.last = '';
    this.per = floor(c.N * 0.052);
  },
  tick(c) {
    const calm = c.since > 1.4; this.pull = calm ? 170 : 30; this.damp = calm ? 17 : 6.5; // digits must settle well within a second
    const s = floor(abs(Date.now() - this.from) / 1000), two = (n) => String(n).padStart(2, '0');
    const days = String(floor(s / 86400)).slice(-5), hms = `${two(floor(s / 3600) % 24)}:${two(floor(s / 60) % 60)}:${two(s % 60)}`;
    const key = days + '|' + hms; if (key === this.last) return;
    const old = this.last; this.last = key;
    let i = 0;
    const row = (str, y, k, gap, prev, accentAll) => [...str].forEach((ch, q) => {
      const pts = this.chars[ch], x0 = (q - (str.length - 1) / 2) * gap, changed = prev && prev[q] !== ch, size = floor(this.per * (ch === ':' ? 0.35 : 1));
      for (let m = 0; m < size; m++, i++) {
        const w = pts[m % pts.length];
        put(c, i, x0 + w[0] * k, y + w[1] * k, (c.rnd[i] - 0.5) * 0.1);
        dress(c, i, digit(c.rnd[i]), 0.026, accentAll ? 1 : 0, 1);
        if (changed && !c.still) { c.v[i * 3 + 1] += (random() - 0.2) * 1.2; c.v[i * 3 + 2] += random() * 2; }
      }
    });
    const [od, oh] = old.split('|');
    row(days, 0.24, 1.3, 0.4, od?.length === days.length ? od : null, true);
    row(hms, -0.22, 0.62, 0.185, oh);
    for (const q of this.words) { if (i >= c.N * 0.7) break; put(c, i, q[0], q[1] - 0.46, 0); dress(c, i, latin(c.rnd[i]), 0.016, 0, 0); i++; }
    const start = i, left = c.N - i, sec = s % 60;
    for (; i < c.N; i++) { // a ring of sixty ticks
      const tick = (i - start) % 60, big = tick % 5 === 0, a = PI / 2 - tick / 60 * TAU, on = tick <= sec;
      const r = 1.0 + ((i - start) / left) * (big ? 0.15 : 0.09) + (tick === sec ? 0.06 : 0), w = (c.rnd[i] - 0.5) * (big ? 0.04 : 0.024);
      put(c, i, cos(a) * r - sin(a) * w, sin(a) * r + cos(a) * w, (c.rnd[i] - 0.5) * 0.14);
      dress(c, i, digit(c.rnd[i]), on ? 0.028 : 0.02, tick === sec ? 1 : 0, on ? 1 : 0.35);
    }
  },
};

// ---------------------------------------------------------------- chart-ai: real commit counts, three ways
export const chart = {
  size: [2.25, 2.15], pitch: 0.2, yaw: -0.4, kind: 'bars', data: [1],
  act(v, c) { this.kind = v; this.build(c); },
  build(c) {
    const d = this.data, top = max(...d), sum = d.reduce((a, b) => a + b, 0), n = d.length, N = c.N;
    const X = (k) => (k - (n - 1) / 2) * (1.9 / n), Y = (v) => -0.75 + 0.06 + v / top * 1.5;
    const ends = []; d.reduce((a, b, k) => (ends[k] = a + b / sum), 0);
    const area = d.map((v) => v / top + 0.12), at = area.reduce((a, b) => a + b, 0), cut = []; area.reduce((a, b, k) => (cut[k] = a + b / at), 0);
    for (let i = 0; i < N; i++) {
      const r = random(), q = random(), w = random();
      if (this.kind === 'donut') {
        const k = max(0, ends.findIndex((e) => r <= e)), a = PI / 2 - r * TAU, mid = PI / 2 - (ends[k] - d[k] / sum / 2) * TAU, out = k === 0 ? 0.12 : 0;
        const rr = 0.5 + q * 0.42;
        put(c, i, cos(a) * rr + cos(mid) * out, sin(a) * rr + sin(mid) * out, (w - 0.5) * 0.28);
        dress(c, i, digit(c.rnd[i]), 0.028, k === 0 ? 1 : 0, 1 - (k % 4) * 0.21);
      } else if (this.kind === 'line') {
        const f = r * (n - 1), k = min(n - 2, floor(f)), g = f - k, s = g * g * (3 - 2 * g), y = Y(d[k] * (1 - s) + d[k + 1] * s), ridge = q < 0.45;
        put(c, i, X(f), ridge ? y + (w - 0.5) * 0.04 : -0.75 + (y + 0.75) * w, (random() - 0.5) * (ridge ? 0.1 : 0.04));
        dress(c, i, digit(c.rnd[i]), ridge ? 0.034 : 0.02, ridge ? 1 : 0, ridge ? 1 : 0.5);
      } else {
        const k = max(0, cut.findIndex((e) => r <= e)), hw = 0.7 / n, h = Y(d[k]) + 0.75, face = floor(q * 5), u = w * 2 - 1, e = random();
        let x = u, y = e * h, z = 1;
        if (face === 1) z = -1; else if (face === 2) { x = 1; z = u; } else if (face === 3) { x = -1; z = u; } else if (face === 4) { y = h; z = e * 2 - 1; }
        put(c, i, X(k) + x * hw, -0.75 + y, z * hw);
        dress(c, i, digit(c.rnd[i]), 0.028, k === 0 ? 1 : 0, face === 1 ? 0.4 : 1);
      }
    }
  },
};

// ---------------------------------------------------------------- OmniVideo AI: sound you can see
export const sound = {
  size: [2.6, 1.5], pitch: 0.16, yaw: -0.5, pull: 70, damp: 10, level: new Float32Array(96), analyser: null,
  act() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const x = this.audio || (this.audio = new A()); x.resume();
    if (!this.analyser) { this.analyser = x.createAnalyser(); this.analyser.fftSize = 512; this.analyser.smoothingTimeConstant = 0.72; this.analyser.connect(x.destination); this.bins = new Uint8Array(256); }
    if (this.until > x.currentTime) return;
    const notes = [0, 4, 7, 11, 12, 11, 7, 4, 5, 9, 12, 16, 14, 12, 7, 12], t0 = x.currentTime + 0.05;
    notes.forEach((n, k) => {
      for (const [mul, type, vol] of [[1, 'triangle', 0.16], [2, 'sine', 0.05], [0.5, 'sine', k % 4 ? 0 : 0.16]]) {
        if (!vol) continue;
        const o = x.createOscillator(), g = x.createGain(), t = t0 + k * 0.2; o.type = type; o.frequency.value = 261.63 * mul * 2 ** (n / 12);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
        o.connect(g).connect(this.analyser); o.start(t); o.stop(t + 1);
      }
    });
    this.until = t0 + notes.length * 0.2 + 0.9;
  },
  build() {},
  tick(c) {
    const live = this.until > (this.audio?.currentTime ?? 0), n = 96; if (live) this.analyser.getByteFrequencyData(this.bins);
    for (let k = 0; k < n; k++) {
      const m = abs(k - n / 2) / (n / 2);
      const idle = 0.1 + 0.34 * abs(sin(k * 0.21 + c.time * 1.5) * sin(k * 0.067 - c.time * 0.8)) * (1 - m * m);
      const to = live ? 0.05 + this.bins[2 + floor(m * 60)] / 255 * 0.85 : idle;
      this.level[k] += (to - this.level[k]) * (live ? 0.4 : 0.12);
    }
    for (let i = 0; i < c.N; i++) {
      const k = i % n, a = c.rnd[i] * TAU, l = this.level[k], r = l * (i % 5 ? 1 : 0.35 + 0.65 * (c.rnd[i] * 13 % 1));
      put(c, i, (k / (n - 1) - 0.5) * 2.3, sin(a) * r, cos(a) * r);
      dress(c, i, i % 3 ? latin(c.rnd[i]) : han(c.rnd[i]), 0.018 + l * 0.03, l > 0.36 ? min(1, (l - 0.36) * 4) : 0, 0.95);
    }
  },
};

// ---------------------------------------------------------------- Lumiere: landmarks
const LANDMARK = {
  eiffel() {
    const h = random() ** 1.25, half = (t) => 0.5 * exp(-t * 3.1) + 0.014, y = -0.98 + h * 2.02;
    if (random() < 0.13) { const l = [0.2, 0.42, 0.9][floor(random() * 3)], w = half(l) + 0.035, s = floor(random() * 4), u = (random() * 2 - 1) * w; return [s < 2 ? u : (s - 2.5) * 2 * w, -0.98 + l * 2.02 + (random() - 0.5) * 0.035, s < 2 ? (s - 0.5) * 2 * w : u, 1]; }
    if (h < 0.2 && random() < 0.16) { const u = random() * 2 - 1, s = floor(random() * 4), w = half(0.1); const q = [u * w, -0.98 + 0.36 * sqrt(1 - u * u * 0.96), w]; return s % 2 ? [q[0], q[1], (s - 2) * q[2], 0] : [(s - 1) * q[2], q[1], q[0], 0]; }
    const w = half(h), leg = h < 0.42 ? w * (0.3 + h * 0.9) : w, sx = random() < 0.5 ? -1 : 1, sz = random() < 0.5 ? -1 : 1, kind = random();
    let a, b;
    if (kind < 0.4) { a = w - (random() < 0.5 ? 0 : leg); b = w - (random() < 0.5 ? 0 : leg); } else { const f = (h * 26 * (1 + h)) % 1, g = random() < 0.5 ? f : 1 - f; a = w - leg * g; b = w - (random() < 0.5 ? 0 : leg); if (random() < 0.5) [a, b] = [b, a]; }
    return [sx * a, y, sz * b, h > 0.965 ? 1 : 0];
  },
  pyramid() {
    const layers = 24, l = floor((1 - sqrt(random())) * layers), w = 0.98 * (1 - l / layers), s = floor(random() * 4), u = (random() * 2 - 1) * w, y = -0.72 + l * 0.054, top = random() < 0.3, e = top ? w - random() * 0.04 : w;
    const q = [u, y + (top ? 0.054 : random() * 0.054), e];
    return [...(s === 0 ? q : s === 1 ? [q[0], q[1], -q[2]] : s === 2 ? [q[2], q[1], q[0]] : [-q[2], q[1], q[0]]), l > 20 ? 1 : 0];
  },
  pagoda() {
    const f = floor(random() * 5), w = 0.52 - f * 0.07, y0 = -0.95 + f * 0.36, roof = random() < 0.62;
    if (random() < 0.03) return [(random() - 0.5) * 0.03, 0.85 + random() * 0.3, (random() - 0.5) * 0.03, 1];
    const s = floor(random() * 4), u = random() * 2 - 1, v = random(); let a, y, b;
    if (roof) { const e = w * (1.42 - v * 0.75); a = u * e; b = e; y = y0 + 0.2 + v * 0.15 + (1 - v) * abs(u) ** 5 * 0.1; } else { a = (random() < 0.5 ? Math.round(u * 3) / 3 : u) * w * 0.74; b = w * 0.74; y = y0 + v * 0.22; }
    return [...(s === 0 ? [a, y, b] : s === 1 ? [a, y, -b] : s === 2 ? [b, y, a] : [-b, y, a]), roof && v < 0.08 ? 1 : 0];
  },
};
export const landmark = {
  spin: 0.28, pitch: 0.06, which: 'eiffel',
  get size() { return { eiffel: [1.5, 2.5], pyramid: [2.9, 2], pagoda: [2.1, 2.35] }[this.which]; },
  get mid() { return [0, { eiffel: 0, pyramid: -0.2, pagoda: 0.08 }[this.which]]; },
  act(v, c) { this.which = v; this.build(c); },
  build(c) {
    const f = LANDMARK[this.which];
    for (let i = 0; i < c.N; i++) {
      if (i > c.N * 0.94) { dust(c, i); continue; }
      const q = f(); put(c, i, q[0], q[1], q[2]); dress(c, i, any(c.rnd[i]), 0.023, q[3], 0.95);
    }
  },
};

// ---------------------------------------------------------------- close: everything, orbiting together
export const galaxy = {
  pitch: 0.85, pull: 24,
  build() {},
  tick(c) {
    for (let i = 0; i < c.N; i++) {
      const r = 0.62 + c.rnd[i] ** 0.8 * 1.1, arm = i % 4, q = (c.rnd[i] * 7919) % 1, a = arm / 4 * TAU + r * 2.6 + (q - 0.5) * 0.9 - c.time * 0.22 / (r + 0.3);
      put(c, i, cos(a) * r, ((c.rnd[i] * 104729 % 1) - 0.5) * 0.22 * exp(-r), sin(a) * r);
      dress(c, i, any(c.rnd[i]), 0.026, 0, 0.95);
    }
  },
};

// ---------------------------------------------------------------- a year on GitHub: one tower per day
export const year = {
  get yaw() { return tall() ? -0.8 : -0.2; }, pitch: 0.56,
  get size() { return tall() ? [2.35, 1.5] : [2.75, 1.05]; }, counts: [0], first: 0, hot: -1,
  set(y) { this.counts = y.counts; this.levels = y.levels; this.first = new Date(y.start + 'T00:00Z').getUTCDay(); this.hot = -1; },
  point(k, c) { if (k === this.hot) return; const old = this.hot; this.hot = k; for (const q of [old, k]) if (q >= 0) this.raise(q, c); },
  build(c) {
    const d = this.counts, top = max(1, ...d), weeks = Math.ceil((d.length + this.first) / 7), s = this.step = 2.5 / weeks;
    const area = d.map((v) => (v ? 0.9 + v / top * 9 : 0.22)), all = area.reduce((a, b) => a + b, 0);
    this.at = []; this.top = top; this.weeks = weeks; let i = 0, sum = 0;
    d.forEach((v, k) => { sum += area[k]; const end = floor(sum / all * c.N * 0.97); this.at[k] = [i, end]; i = end; this.raise(k, c); });
    for (; i < c.N; i++) dust(c, i);
  },
  raise(k, c) {
    const v = this.counts[k], s = this.step, n = k + this.first, on = k === this.hot;
    const h = (v ? 0.05 + sqrt(v / this.top) * 0.42 : 0.004) + (on ? 0.22 : 0), hw = s * 0.4;
    const x0 = (floor(n / 7) - (this.weeks - 1) / 2) * s, z0 = (n % 7 - 3) * s * 1.35, lit = +this.levels[k] / 4;
    for (let [i, end] = this.at[k]; i < end; i++) {
      const r = c.rnd[i], q = r * 7919 % 1, w = r * 104729 % 1, face = v || on ? floor(r * 331 % 1 * 5) : 4, u = q * 2 - 1;
      let x = u, y = w * h, z = 1;
      if (face === 1) z = -1; else if (face === 2) { x = 1; z = u; } else if (face === 3) { x = -1; z = u; } else if (face === 4) { y = h; z = w * 2 - 1; }
      put(c, i, x0 + x * hw, y - 0.25, z0 + z * hw * 1.35);
      dress(c, i, any(r), on ? 0.026 : v ? 0.019 : 0.015, on ? 1 : lit, on ? 1 : v ? 0.6 + lit * 0.4 : 0.3);
    }
  },
};
