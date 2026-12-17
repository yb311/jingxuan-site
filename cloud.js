// The character cloud: one set of particles, each drawn as a real character,
// pulled by springs toward whatever shape the current section asks for.
// Plain WebGL2, no libraries. Shapes live in shapes.js.

const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const SIGNS = '+-×÷=≈√π∑∫%&?!#@$∞';
const HAN = '新闻今日时间文字世界人山水天地大小中国来去上下左右前后早晚东西南北春夏秋冬风雨花月书画语言声音看听说读写问答知学思想心手目口耳城市路车光影图表数学公式变化古今远近高低快慢多少开关明海火木金土石田';
export const GLYPHS = [...LATIN, ...SIGNS, ...HAN];
export const LATIN_N = LATIN.length;
export const HAN_AT = LATIN.length + SIGNS.length;
const CELLS = 16; // atlas is 16 x 16 characters

const VERT = `#version 300 es
in vec3 pos; in vec4 look; in vec3 own;
uniform mat3 rot; uniform vec2 off, asp; uniform float px, zoom, multi, fade; uniform vec3 edge;
uniform vec3 ink, accent;
flat out float g; out vec4 col;
void main(){
  vec3 p = rot * pos;
  float d = 3.4 - p.z;
  vec2 s = p.xy * zoom * 2.6 / max(d, .3);
  gl_Position = vec4(s * asp + off, 0., 1.);
  gl_PointSize = clamp(look.y * px * zoom * 2.6 / max(d, .3), 1.5, 90.);
  g = look.x;
  float near = smoothstep(4.9, 2.6, d);
  col = vec4(mix(mix(ink, own, multi), accent, look.z), look.w * mix(.16, 1., near) * fade);
  float y = gl_Position.y;
  col.a *= smoothstep(edge.z - .06, edge.z + .02, gl_Position.x);
  col.a *= (1. - smoothstep(edge.x - .1, edge.x, y)) * smoothstep(edge.y, edge.y + .1, y);
}`;
const FRAG = `#version 300 es
precision mediump float;
uniform sampler2D atlas; flat in float g; in vec4 col; out vec4 o;
void main(){
  vec2 cell = vec2(mod(g, ${CELLS}.), floor(g / ${CELLS}.));
  float a = texture(atlas, (cell + gl_PointCoord) / ${CELLS}.).a * col.a;
  if (a < .02) discard;
  o = vec4(col.rgb * a, a);
}`;

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function createCloud(canvas, { count, palette, still }) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const N = count;
  const c = {
    N, still,
    p: new Float32Array(N * 3),     // where each character is
    v: new Float32Array(N * 3),
    t: new Float32Array(N * 3),     // where it wants to be
    look: new Float32Array(N * 4),  // glyph, size, accent, alpha
    want: new Float32Array(N * 4),
    rnd: new Float32Array(N).map(Math.random),
    shape: null, time: 0, since: 0,
    yaw: 0, pitch: 0, dragYaw: 0, dragPitch: 0, spin: 0,
    pointer: { x: 0, y: 0, on: false }, off: [0, 0], offTo: [0, 0], carry: [0, 0], edge: [9, -9, -9], // top, bottom and left limits of the drawing zoom: 1, zoomTo: 1, fade: 1, fadeTo: 1,
  };
  for (let i = 0; i < N; i++) {
    const r = 2.5 + Math.random() * 2, a = Math.random() * 6.283, u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u);
    c.p.set([r * q * Math.cos(a), r * u, r * q * Math.sin(a)], i * 3);
    c.look[i * 4] = c.want[i * 4] = Math.floor(Math.random() * GLYPHS.length);
  }

  // ---- GL setup
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = {};
  for (const n of ['rot', 'off', 'asp', 'px', 'zoom', 'multi', 'fade', 'edge', 'ink', 'accent']) U[n] = gl.getUniformLocation(prog, n);
  const attr = (name, size, data, usage) => {
    const b = gl.createBuffer(), at = gl.getAttribLocation(prog, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    return b;
  };
  const own = new Float32Array(N * 3);
  const pal = palette.map(rgb);
  for (let i = 0; i < N; i++) own.set(pal[Math.floor(c.rnd[i] * pal.length)], i * 3);
  const bPos = attr('pos', 3, c.p, gl.DYNAMIC_DRAW);
  const bLook = attr('look', 4, c.look, gl.DYNAMIC_DRAW);
  attr('own', 3, own, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const A = 1024, cell = A / CELLS, at = document.createElement('canvas'); at.width = at.height = A;
  const x = at.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `700 ${cell * 0.8}px "Figtree","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;
  GLYPHS.forEach((ch, i) => x.fillText(ch, (i % CELLS + 0.5) * cell, (Math.floor(i / CELLS) + 0.54) * cell));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  // ---- colours ease between sections
  const now = { ink: [1, 1, 1], accent: [1, 1, 1], multi: 1 }, to = { ink: [1, 1, 1], accent: [1, 1, 1], multi: 1 };
  c.colors = (ink, accent, multi) => { to.ink = rgb(ink); to.accent = rgb(accent); to.multi = multi ? 1 : 0; };

  c.setShape = (shape) => {
    c.shape = shape; c.since = 0; c.dragYaw = c.dragPitch = 0; c.spin = 0;
    shape.enter?.(c); shape.build(c); shape.tick?.(c, 0);
    if (still) { c.p.set(c.t); c.look.set(c.want); return; }
    for (let i = 0; i < N; i++) { // a swirl, so the change reads as one gesture
      const j = i * 3, k = 1.6 + c.rnd[i] * 2.4;
      c.v[j] += -c.p[j + 2] * k + (Math.random() - 0.5) * 2;
      c.v[j + 1] += (Math.random() - 0.5) * 3;
      c.v[j + 2] += c.p[j] * k + (Math.random() - 0.5) * 2;
    }
  };

  const rot = new Float32Array(9);
  const setRot = () => {
    const s = c.shape || {};
    const a = c.yaw + c.dragYaw + c.spin + (s.yaw || 0), b = c.pitch + c.dragPitch + (s.pitch || 0);
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    rot.set([ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]); // column-major: pitch * yaw
  };

  // Pointer ray in the cloud's own space: origin o, direction d.
  let asp = [1, 1];
  const ray = () => {
    const q = c.pointer, z = c.zoom * 2.6;
    const vx = (q.x - c.off[0]) / asp[0] / z, vy = (q.y - c.off[1]) / asp[1] / z;
    const l = Math.hypot(vx, vy, 1), d = [vx / l, vy / l, -1 / l], o = [0, 0, 3.4];
    const back = (w) => [0, 1, 2].map((k) => rot[k * 3] * w[0] + rot[k * 3 + 1] * w[1] + rot[k * 3 + 2] * w[2]);
    return [back(o), back(d)];
  };
  const push = (radius, power) => {
    const [o, d] = ray(), r2 = radius * radius, { p, v } = c;
    for (let i = 0; i < N * 3; i += 3) {
      const x = p[i] - o[0], y = p[i + 1] - o[1], z = p[i + 2] - o[2], k = x * d[0] + y * d[1] + z * d[2];
      const a = x - d[0] * k, b = y - d[1] * k, e = z - d[2] * k, m = a * a + b * b + e * e;
      if (m < r2) { const f = power * (1 - m / r2) / (Math.sqrt(m) + 0.02); v[i] += a * f; v[i + 1] += b * f; v[i + 2] += e * f; }
    }
  };
  c.burst = () => { if (!still) push(0.95, 7); };

  c.resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const m = Math.min(w, h * 1.5); // the unit the shapes are measured in
    asp = [m / w, m / h]; c.unit = m * dpr / 2; c.w = w; c.h = h; c.m = m;
  };

  c.frame = (dt) => {
    dt = Math.min(dt, 0.034); c.time += dt; c.since += dt;
    const s = c.shape, { p, v, t, look, want, rnd } = c;
    if (!s) return;
    if (!still) c.spin += (s.spin || 0) * dt;
    s.tick?.(c, dt);
    setRot();
    if (still) { p.set(t); look.set(want); } else {
      if (c.pointer.on) push(0.2, 34 * dt);
      const damp = Math.exp(-(s.damp || 6.5) * dt), kk = s.pull || 30;
      for (let i = 0, j = 0; i < N; i++, j += 3) {
        const k = kk * (0.45 + rnd[i]) * dt;
        p[j] += (v[j] = (v[j] + (t[j] - p[j]) * k) * damp) * dt;
        p[j + 1] += (v[j + 1] = (v[j + 1] + (t[j + 1] - p[j + 1]) * k) * damp) * dt;
        p[j + 2] += (v[j + 2] = (v[j + 2] + (t[j + 2] - p[j + 2]) * k) * damp) * dt;
      }
      const e = 1 - Math.exp(-7 * dt);
      for (let j = 0; j < N * 4; j += 4) {
        look[j] = want[j];
        look[j + 1] += (want[j + 1] - look[j + 1]) * e;
        look[j + 2] += (want[j + 2] - look[j + 2]) * e;
        look[j + 3] += (want[j + 3] - look[j + 3]) * e;
      }
    }
    const e = still ? 1 : 1 - Math.exp(-4 * dt);
    for (let i = 0; i < 3; i++) { now.ink[i] += (to.ink[i] - now.ink[i]) * e; now.accent[i] += (to.accent[i] - now.accent[i]) * e; }
    now.multi += (to.multi - now.multi) * e;
    for (const k of [0, 1]) { c.carry[k] *= 1 - e; c.off[k] = c.offTo[k] + c.carry[k]; }
    c.zoom += (c.zoomTo - c.zoom) * e; c.fade += (c.fadeTo - c.fade) * Math.min(1, e * 2);

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(U.rot, false, rot); gl.uniform2fv(U.off, c.off); gl.uniform2fv(U.asp, asp);
    gl.uniform1f(U.px, c.unit); gl.uniform1f(U.zoom, c.zoom); gl.uniform1f(U.multi, now.multi); gl.uniform1f(U.fade, c.fade); gl.uniform3f(U.edge, c.edge[0], c.edge[1], c.edge[2] - 3 * Math.exp(-c.since * 2.5)); // the left limit closes once a change has settled
    gl.uniform3fv(U.ink, now.ink); gl.uniform3fv(U.accent, now.accent);
    gl.bindBuffer(gl.ARRAY_BUFFER, bPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p);
    gl.bindBuffer(gl.ARRAY_BUFFER, bLook); gl.bufferSubData(gl.ARRAY_BUFFER, 0, look);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  c.resize();
  return c;
}
