// Interactive widgets mounted inside the stop panels. Each mount returns a cleanup function.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

/* ---------------- terminal ---------------- */
export function mountTerminal(el) {
  el.innerHTML = `<div class="term"><div class="term-bar"><i></i><i></i><i></i></div><pre></pre></div>`;
  const out = el.querySelector('pre');
  let alive = true;
  const script = [
    ['whoami', '<span class="c">jingxuan zhou</span> · student developer · class of 2027'],
    ['ls ~/projects', '<span class="c">daily-brief.app/  chat-to-pdf/  ios-companion/\nscreenshot-batch/  unit-converter/  games/</span>'],
    ['./usaco --division', '<span class="m">checking results…</span>\n<span class="g">★ GOLD</span>'],
    ['echo $USERS', '<span class="p">36,000+</span> <span class="m"># people who printed their chats with my tool</span>'],
    ['echo $NEXT', 'B.S. Computer Science → tools for people in other fields'],
  ];
  (async () => {
    let html = '';
    for (const [cmd, res] of script) {
      const pre = html + '<span class="p">❯</span> ';
      for (let i = 1; i <= cmd.length; i++) {
        if (!alive) return;
        out.innerHTML = pre + cmd.slice(0, i) + '<span class="caret"></span>';
        await sleep(35 + Math.random() * 40);
      }
      await sleep(240);
      html = pre + cmd + '\n' + res + '\n\n';
      if (!alive) return;
      out.innerHTML = html + '<span class="p">❯</span> <span class="caret"></span>';
      await sleep(420);
    }
  })();
  return () => { alive = false; };
}

/* ---------------- daily-brief ---------------- */
export function mountDailyBrief(el) {
  const items = [
    { en: 'City opens three new public libraries this weekend', zh: '本周末全市三座新公共图书馆开放', src: 3, h: 1 },
    { en: 'Researchers test faster charging for electric buses', zh: '研究人员测试电动公交车快速充电技术', src: 2, h: 2 },
    { en: 'High school robotics teams meet for regional finals', zh: '高中机器人队伍齐聚地区总决赛', src: 2, h: 3 },
  ];
  const tts = 'speechSynthesis' in window;
  let lang = 'en';
  const meta = (it) => (lang === 'en' ? `${it.src} outlets · ${it.h}h ago` : `${it.src} 家媒体 · ${it.h} 小时前`);
  el.innerHTML = `<div class="db">
    <div class="db-top"><b>daily-brief</b><div class="lang"><button class="on" data-l="en">EN</button><button data-l="zh">中文</button></div></div>
    <p class="note">demo headlines</p>
    <ul>${items.map((it, i) => `<li>${tts ? `<button class="play" data-i="${i}" aria-label="Read aloud">▶</button>` : ''}<div><div class="h">${it.en}</div><div class="meta">${meta(it)}</div></div></li>`).join('')}</ul>
  </div>`;
  const lis = [...el.querySelectorAll('li')];
  el.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.l === lang) return;
    lang = b.dataset.l;
    el.querySelectorAll('.lang button').forEach((x) => x.classList.toggle('on', x === b));
    lis.forEach((li, i) => setTimeout(() => {
      const h = li.querySelector('.h');
      h.classList.add('swap');
      setTimeout(() => { h.textContent = items[i][lang]; li.querySelector('.meta').textContent = meta(items[i]); h.classList.remove('swap'); }, 200);
    }, i * 90));
  }));
  const stop = () => { if (tts) speechSynthesis.cancel(); el.querySelectorAll('.play').forEach((b) => { b.classList.remove('on'); b.textContent = '▶'; }); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.play'); if (!b) return;
    const was = b.classList.contains('on'); stop(); if (was) return;
    const u = new SpeechSynthesisUtterance(items[b.dataset.i][lang]);
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    u.onend = u.onerror = () => { b.classList.remove('on'); b.textContent = '▶'; };
    b.classList.add('on'); b.textContent = '■';
    speechSynthesis.speak(u);
  });
  return stop;
}

/* ---------------- chat-to-PDF ---------------- */
export function mountChatPdf(el) {
  el.innerHTML = `<div class="cp">
    <div class="cp-controls">
      <label>columns <output>3</output><input type="range" min="1" max="5" value="3" data-k="cols"></label>
      <label><input type="checkbox" checked data-k="snap"> snap to gaps</label>
      <label><input type="checkbox" checked data-k="overlap"> overlap</label>
      <span class="cp-zoom">text size <b>1.0×</b></span>
    </div>
    <div class="cp-stage"><canvas class="cp-strip"></canvas><canvas class="cp-page"></canvas></div>
  </div>`;
  const stripCv = el.querySelector('.cp-strip'), pageCv = el.querySelector('.cp-page');
  const SW = 360, R = 2, OV = 40;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const items = [], gaps = []; let y = 16;
  const days = ['Mar 3, 9:41 PM', 'Mar 4, 8:12 AM', 'Mar 5, 6:30 PM', 'Mar 7, 11:05 AM', 'Mar 9, 7:48 PM', 'Mar 12, 2:16 PM'];
  let d = 0;
  for (let k = 0; k < 26; k++) {
    if (k % 5 === 0 && d < days.length) { items.push({ type: 'date', y, h: 20, text: days[d++] }); y += 20; gaps.push(y + 7); y += 14; }
    const lines = 1 + Math.floor(rnd() * 3), h = 18 + lines * 16;
    items.push({ type: 'msg', y, h, right: rnd() > 0.5, w: 120 + rnd() * 110, widths: Array.from({ length: lines }, (_, i) => (i === lines - 1 ? 0.35 + rnd() * 0.5 : 0.8 + rnd() * 0.2)) });
    y += h; gaps.push(y + 7); y += 14;
  }
  const SH = y; gaps.pop();

  const src = document.createElement('canvas');
  src.width = SW * R; src.height = SH * R;
  const s = src.getContext('2d'); s.scale(R, R);
  s.fillStyle = '#ededed'; s.fillRect(0, 0, SW, SH);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
  for (const it of items) {
    if (it.type === 'date') { s.fillStyle = '#9a9a9a'; s.font = '600 11px system-ui,sans-serif'; s.textAlign = 'center'; s.fillText(it.text, SW / 2, it.y + 14); continue; }
    const av = 28, ax = it.right ? SW - av - 10 : 10;
    s.fillStyle = it.right ? '#7aa6d6' : '#c9a27a'; rr(s, ax, it.y, av, av, 5);
    const bx = it.right ? ax - 8 - it.w : ax + av + 8;
    s.fillStyle = it.right ? '#95ec69' : '#fff'; rr(s, bx, it.y, it.w, it.h, 6);
    s.fillStyle = 'rgba(30,30,30,.55)';
    it.widths.forEach((f, i) => rr(s, bx + 10, it.y + 9 + i * 16, (it.w - 20) * f, 9, 4.5));
  }

  function layout(n, snap, overlap) {
    const cuts = [];
    for (let k = 1; k < n; k++) {
      let c = (SH * k) / n;
      if (snap) c = gaps.reduce((b, g) => (Math.abs(g - c) < Math.abs(b - c) ? g : b), gaps[0]);
      cuts.push(c);
    }
    const bounds = [0, ...cuts, SH];
    const segs = bounds.slice(0, -1).map((a, k) => [k > 0 && overlap ? a - OV : a, bounds[k + 1]]);
    const bad = cuts.map((c) => items.some((it) => c > it.y + 1 && c < it.y + it.h - 1));
    const PW = 850, PH = 1100, m = 56, g = 26, head = 34;
    const colW = (PW - 2 * m - (n - 1) * g) / n;
    const scale = Math.min(colW / SW, (PH - 2 * m - head) / Math.max(...segs.map(([a, b]) => b - a)));
    const base = Math.min((PW - 2 * m) / SW, (PH - 2 * m - head) / SH);
    const rects = segs.map(([a, b], k) => ({ a, b, x: m + k * (colW + g) + (colW - SW * scale) / 2, y: m + head, w: SW * scale, h: (b - a) * scale }));
    return { n, cuts, bad, rects, scale, zoom: scale / base, overlap };
  }

  const fit = (cv) => { const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.max(1, cv.clientWidth * dpr); cv.height = Math.max(1, cv.clientHeight * dpr); return cv.getContext('2d'); };

  function drawStrip(L) {
    stripCv.style.height = (stripCv.clientWidth * SH) / SW + 'px';
    const c = fit(stripCv), w = stripCv.width, h = stripCv.height, k = h / SH, dpr = w / stripCv.clientWidth;
    c.drawImage(src, 0, 0, w, h);
    if (L.overlap) { c.fillStyle = 'rgba(90,184,255,.35)'; L.cuts.forEach((cut) => c.fillRect(0, (cut - OV) * k, w, OV * k)); }
    L.cuts.forEach((cut, i) => {
      c.strokeStyle = L.bad[i] ? '#ff3b54' : '#1d6fd1'; c.lineWidth = 2 * dpr; c.setLineDash(L.bad[i] ? [4 * dpr, 3 * dpr] : []);
      c.beginPath(); c.moveTo(0, cut * k); c.lineTo(w, cut * k); c.stroke();
    });
  }
  function drawPage(L, alpha, ctx) {
    const sc = pageCv.width / 850;
    ctx.save(); ctx.globalAlpha = alpha; ctx.scale(sc, sc);
    L.rects.forEach((r, k) => {
      ctx.drawImage(src, 0, r.a * R, SW * R, (r.b - r.a) * R, r.x, r.y, r.w, r.h);
      if (L.overlap) {
        ctx.fillStyle = 'rgba(90,184,255,.25)';
        if (k > 0) ctx.fillRect(r.x, r.y, r.w, OV * L.scale);
        if (k < L.n - 1) ctx.fillRect(r.x, r.y + r.h - OV * L.scale, r.w, OV * L.scale);
      }
      if (k < L.n - 1 && L.bad[k]) { ctx.fillStyle = '#ff3b54'; ctx.fillRect(r.x, r.y + r.h - 3, r.w, 3); }
    });
    ctx.restore();
  }
  let cur = null, prev = null, t0 = 0, raf = 0;
  function frame(now) {
    const ctx = fit(pageCv), sc = pageCv.width / 850;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, pageCv.width, pageCv.height);
    ctx.save(); ctx.scale(sc, sc); ctx.fillStyle = '#888'; ctx.font = '600 15px "JetBrains Mono",monospace'; ctx.fillText('Chat export · page 1 of 1', 56, 64); ctx.restore();
    const p = reduced ? 1 : Math.min(1, (now - t0) / 420), e = 1 - Math.pow(1 - p, 3);
    if (prev && p < 1) drawPage(prev, 1 - e, ctx);
    drawPage(cur, prev ? e : 1, ctx);
    if (p < 1) raf = requestAnimationFrame(frame); else prev = null;
  }
  const q = (k) => el.querySelector(`[data-k="${k}"]`);
  function update() {
    const n = +q('cols').value;
    el.querySelector('output').textContent = n;
    const L = layout(n, q('snap').checked, q('overlap').checked);
    el.querySelector('.cp-zoom b').textContent = L.zoom.toFixed(1) + '×';
    prev = cur; cur = L; t0 = performance.now();
    drawStrip(L); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', update));
  const ro = new ResizeObserver(() => { prev = null; if (cur) { drawStrip(cur); frame(performance.now() + 1e4); } });
  ro.observe(pageCv);
  requestAnimationFrame(update);
  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}

/* ---------------- A* playground ---------------- */
export function mountAstar(el) {
  el.innerHTML = `<div class="astar"><canvas></canvas><p>Draw walls by dragging · the path updates live · <a href="#" data-r>randomize</a></p></div>`;
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
  const C = 32, Rw = 20;
  let walls = new Uint8Array(C * Rw);
  const S = { x: 2, y: 10 }, G = { x: 29, y: 9 };
  const randomize = () => { walls = walls.map(() => (Math.random() < 0.28 ? 1 : 0)); walls[S.y * C + S.x] = walls[G.y * C + G.x] = 0; draw(); };
  function astar() {
    const n = C * Rw, g = new Float32Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), closed = new Uint8Array(n);
    const s = S.y * C + S.x, t = G.y * C + G.x, h = (i) => Math.abs((i % C) - G.x) + Math.abs(((i / C) | 0) - G.y);
    const open = [s]; g[s] = 0; const seen = [];
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (g[open[i]] + h(open[i]) < g[open[bi]] + h(open[bi])) bi = i;
      const c = open.splice(bi, 1)[0]; if (closed[c]) continue; closed[c] = 1; seen.push(c);
      if (c === t) break;
      const x = c % C, y = (c / C) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= Rw) continue;
        const ni = ny * C + nx; if (walls[ni] || closed[ni]) continue;
        if (g[c] + 1 < g[ni]) { g[ni] = g[c] + 1; prev[ni] = c; open.push(ni); }
      }
    }
    const path = []; if (prev[t] !== -1) for (let c = t; c !== -1; c = prev[c]) path.push(c);
    return { seen, path };
  }
  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const cw = cv.width / C, ch = cv.height / Rw;
    ctx.fillStyle = '#070a0e'; ctx.fillRect(0, 0, cv.width, cv.height);
    const { seen, path } = astar();
    ctx.fillStyle = 'rgba(90,184,255,.22)'; seen.forEach((i) => ctx.fillRect((i % C) * cw + 1, ((i / C) | 0) * ch + 1, cw - 2, ch - 2));
    ctx.fillStyle = '#2a313c'; walls.forEach((w, i) => w && ctx.fillRect((i % C) * cw + 1, ((i / C) | 0) * ch + 1, cw - 2, ch - 2));
    ctx.strokeStyle = '#ffcc4d'; ctx.lineWidth = 2.5 * dpr; ctx.shadowColor = '#ffcc4d'; ctx.shadowBlur = 10 * dpr;
    ctx.beginPath(); path.forEach((i, k) => { const x = (i % C + .5) * cw, y = (((i / C) | 0) + .5) * ch; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#39ff9c'; ctx.beginPath(); ctx.arc((S.x + .5) * cw, (S.y + .5) * ch, cw * .38, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffcc4d'; ctx.beginPath(); ctx.arc((G.x + .5) * cw, (G.y + .5) * ch, cw * .38, 0, 7); ctx.fill();
    if (!path.length) { ctx.fillStyle = '#ff4d6a'; ctx.font = `${12 * dpr}px JetBrains Mono, monospace`; ctx.fillText('no route — every road is closed', 10 * dpr, 20 * dpr); }
  }
  let paint = -1;
  const cell = (e) => { const r = cv.getBoundingClientRect(); const x = Math.floor(((e.clientX - r.left) / r.width) * C), y = Math.floor(((e.clientY - r.top) / r.height) * Rw); return (x === S.x && y === S.y) || (x === G.x && y === G.y) ? -1 : y * C + x; };
  cv.addEventListener('pointerdown', (e) => { const i = cell(e); if (i < 0) return; paint = walls[i] ? 0 : 1; walls[i] = paint; cv.setPointerCapture(e.pointerId); draw(); });
  cv.addEventListener('pointermove', (e) => { if (paint < 0) return; const i = cell(e); if (i >= 0 && walls[i] !== paint) { walls[i] = paint; draw(); } });
  cv.addEventListener('pointerup', () => { paint = -1; });
  el.querySelector('[data-r]').addEventListener('click', (e) => { e.preventDefault(); randomize(); });
  const ro = new ResizeObserver(draw); ro.observe(cv);
  randomize();
  return () => ro.disconnect();
}

export const DEMOS = { terminal: mountTerminal, dailybrief: mountDailyBrief, chatpdf: mountChatPdf, astar: mountAstar };
