/* Jingxuan Zhou — personal site. Plain JS, no frameworks. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- theme ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const themeListeners = [];
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    store.set('theme', t);
    $('meta[name="theme-color"]').content = t === 'light' ? '#f5f3ee' : '#0b0d10';
    themeListeners.forEach((f) => f());
  }
  setTheme(store.get('theme') || 'dark');
  const toggleTheme = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#themeBtn').addEventListener('click', toggleTheme);

  /* ---------- photo placeholders ---------- */
  // Drop a real photo into /images with the same filename and it appears automatically.
  $$('img.photo').forEach((img) => {
    const swap = () => {
      const ph = document.createElement('div');
      ph.className = img.className.replace('photo', 'placeholder');
      ph.setAttribute('role', 'img');
      ph.setAttribute('aria-label', img.alt);
      ph.innerHTML = `<span>📷 photo coming soon</span><small>${img.alt.replace(/^Photo:\s*/, '')}</small>`;
      img.replaceWith(ph);
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap);
  });

  /* ---------- scroll progress + reveal ---------- */
  const bar = $('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    drawRoad();
  };
  addEventListener('scroll', onScroll, { passive: true });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ---------- cursor glow, spotlight, tilt, magnetic ---------- */
  if (finePointer && !reduced) {
    const glow = $('#glow');
    addEventListener('pointermove', (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

    $$('.spot').forEach((el) => el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    }));

    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- typewriter ---------- */
  (() => {
    const el = $('#typeTarget');
    const words = ['real problems.', 'my mom.', '36,000 strangers.', 'readers in two languages.', 'people in other fields.'];
    if (reduced) { el.textContent = words[0]; return; }
    let w = 0, i = words[0].length, deleting = false;
    el.textContent = words[0];
    const tick = () => {
      const word = words[w];
      if (!deleting && i === word.length) { deleting = true; return setTimeout(tick, 2200); }
      if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 300); }
      i += deleting ? -1 : 1;
      el.textContent = words[w].slice(0, i);
      setTimeout(tick, deleting ? 35 : 70);
    };
    setTimeout(tick, 1800);
  })();

  /* ---------- count-up stats ---------- */
  (() => {
    const els = $$('[data-count]');
    const run = (el) => {
      const end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduced) { el.textContent = end.toLocaleString() + suf; return; }
      const t0 = performance.now(), dur = 1800;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const v = Math.round(end * (1 - Math.pow(2, -10 * p)));
        el.textContent = v.toLocaleString() + (p === 1 ? suf : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); o.unobserve(e.target); } }), { threshold: 0.6 });
    els.forEach((el) => o.observe(el));
  })();

  /* ---------- terminal ---------- */
  (() => {
    const body = $('#termBody');
    const script = [
      ['whoami', '<span class="c">jingxuan zhou</span> · student developer · class of 2027'],
      ['cat focus.txt', '→ algorithms   → web apps   → tools real people actually use'],
      ['ls ~/projects', '<span class="c">daily-brief.app/  chat-to-pdf/  ios-companion/\nscreenshot-batch/  unit-converter/  games/</span>'],
      ['./usaco --division', '<span class="m">checking results…</span>\n<span class="g">★ GOLD</span>'],
      ['echo $USERS', '<span class="p">36,000+</span> <span class="m"># people who printed their chats with my tool</span>'],
      ['echo $NEXT', 'B.S. Computer Science → build tools for people in other fields'],
    ];
    let started = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function play() {
      if (started) return; started = true;
      let html = '';
      for (const [cmd, out] of script) {
        const prefix = html + '<span class="p">❯</span> ';
        for (let i = 1; i <= cmd.length; i++) {
          body.innerHTML = prefix + cmd.slice(0, i) + '<span class="caret"></span>';
          await sleep(reduced ? 0 : 38 + Math.random() * 40);
        }
        await sleep(reduced ? 0 : 260);
        html = prefix + cmd + '\n' + out + '\n\n';
        body.innerHTML = html + '<span class="p">❯</span> <span class="caret"></span>';
        await sleep(reduced ? 0 : 520);
      }
    }
    new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { play(); o.disconnect(); } }), { threshold: 0.4 }).observe($('#terminal'));
  })();

  /* ---------- daily-brief mini demo ---------- */
  (() => {
    const list = $('#dbList');
    const items = [
      { en: 'City opens three new public libraries this weekend', zh: '本周末全市三座新公共图书馆开放', src: 3, ago: [1, 'h'] },
      { en: 'Researchers test faster charging for electric buses', zh: '研究人员测试电动公交车快速充电技术', src: 2, ago: [2, 'h'] },
      { en: 'High school robotics teams meet for regional finals', zh: '高中机器人队伍齐聚地区总决赛', src: 2, ago: [3, 'h'] },
    ];
    let lang = 'en';
    const hasTTS = 'speechSynthesis' in window;
    const meta = (it) => lang === 'en'
      ? `<b>${it.src} outlets</b> · ${it.ago[0]}h ago`
      : `<b>${it.src} 家媒体</b> · ${it.ago[0]} 小时前`;
    list.innerHTML = items.map((it, i) => `
      <li class="db-item">
        ${hasTTS ? `<button class="db-play" data-i="${i}" aria-label="Read headline aloud">▶</button>` : ''}
        <div><div class="db-h">${it.en}</div><div class="db-meta">${meta(it)}</div></div>
      </li>`).join('');

    $$('.lang-switch button').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang;
      $$('.lang-switch button').forEach((x) => x.classList.toggle('on', x === b));
      $$('.db-item', list).forEach((li, i) => {
        const h = $('.db-h', li);
        setTimeout(() => {
          h.classList.add('swap');
          setTimeout(() => {
            h.textContent = items[i][lang];
            h.lang = lang === 'zh' ? 'zh-CN' : 'en';
            $('.db-meta', li).innerHTML = meta(items[i]);
            h.classList.remove('swap');
          }, 220);
        }, i * 90);
      });
    }));

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.db-play');
      if (!btn) return;
      const wasOn = btn.classList.contains('speaking');
      speechSynthesis.cancel();
      $$('.db-play', list).forEach((b) => { b.classList.remove('speaking'); b.textContent = '▶'; });
      if (wasOn) return;
      const u = new SpeechSynthesisUtterance(items[btn.dataset.i][lang]);
      u.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
      u.rate = 1;
      u.onend = u.onerror = () => { btn.classList.remove('speaking'); btn.textContent = '▶'; };
      btn.classList.add('speaking'); btn.textContent = '■';
      speechSynthesis.speak(u);
    });
  })();

  /* ---------- hero: live BFS pathfinder on a street grid ---------- */
  const city = (() => {
    const cv = $('#city'), ctx = cv.getContext('2d');
    const S = 34;
    let W, H, cols, rows, walls, closed, signs, car, goal, path, visited, visitT, trail, last, running = true;
    let C = {};
    const readColors = () => { C = { accent: css('--accent'), accent2: css('--accent-2'), warn: css('--warn'), grid: css('--grid'), text: css('--muted') }; };
    readColors(); themeListeners.push(readColors);

    const id = (x, y) => y * cols + x;
    const blocked = (i) => walls[i] || closed.has(i);

    function bfs(from, to) {
      const prev = new Int32Array(cols * rows).fill(-1);
      const order = [];
      const q = [from]; prev[from] = from;
      for (let h = 0; h < q.length; h++) {
        const c = q[h]; order.push(c);
        if (c === to) break;
        const x = c % cols, y = (c / cols) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const n = id(nx, ny);
          if (prev[n] !== -1 || blocked(n)) continue;
          prev[n] = c; q.push(n);
        }
      }
      if (prev[to] === -1) return { path: null, order };
      const p = [to];
      while (p[0] !== from) p.unshift(prev[p[0]]);
      return { path: p, order };
    }

    function plan() {
      for (let tries = 0; tries < 30; tries++) {
        const r = bfs(car.cell, goal);
        visited = r.order; visitT = performance.now();
        if (r.path) { path = r.path; car.i = 0; return; }
        // dead end: reopen a random closed road or knock down a building
        if (closed.size) closed.delete([...closed][Math.floor(Math.random() * closed.size)]);
        else walls[Math.floor(Math.random() * walls.length)] = 0;
      }
    }

    function randomFreeCell(minDist) {
      for (let k = 0; k < 500; k++) {
        const x = Math.floor(cols * (0.35 + Math.random() * 0.62)), y = 1 + Math.floor(Math.random() * (rows - 2));
        const c = id(x, y);
        if (blocked(c)) continue;
        const cx = car ? car.cell % cols : 0, cy = car ? (car.cell / cols) | 0 : 0;
        if (Math.abs(cx - x) + Math.abs(cy - y) >= minDist) return c;
      }
      return id(cols - 2, rows >> 1);
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / S) + 1; rows = Math.ceil(H / S) + 1;
      walls = new Uint8Array(cols * rows);
      for (let i = 0; i < walls.length; i++) walls[i] = Math.random() < 0.2 ? 1 : 0;
      closed = new Set(); signs = []; trail = [];
      car = { cell: 0, i: 0, t: 0 };
      car.cell = randomFreeCell(0);
      walls[car.cell] = 0;
      goal = randomFreeCell(Math.min(cols, rows));
      plan();
      last = performance.now();
      if (reduced) draw(last);
    }

    const center = (c) => [(c % cols) * S + S / 2, ((c / cols) | 0) * S + S / 2];

    function closeAhead() {
      if (!path || path.length - car.i < 7) return;
      const k = car.i + 3 + Math.floor(Math.random() * 3);
      const c = path[k];
      if (c === goal) return;
      closed.add(c); signs.push({ c, t: performance.now() });
      if (closed.size > 14) { const first = closed.values().next().value; closed.delete(first); }
      car.cell = path[car.i]; plan();
    }

    let nextClose = 1800;
    function update(now) {
      const dt = Math.min(64, now - last); last = now;
      if (!path) return;
      car.t += dt / 130;
      while (car.t >= 1) {
        car.t -= 1; car.i++;
        if (car.i >= path.length - 1) {
          car.cell = goal; goal = randomFreeCell(Math.min(cols, rows)); plan(); car.t = 0; break;
        }
      }
      nextClose -= dt;
      if (nextClose <= 0) { closeAhead(); nextClose = 1600 + Math.random() * 1600; }
    }

    function carXY() {
      if (!path || path.length < 2) return center(car.cell);
      const a = center(path[car.i]), b = center(path[Math.min(car.i + 1, path.length - 1)]);
      return [a[0] + (b[0] - a[0]) * car.t, a[1] + (b[1] - a[1]) * car.t];
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      // streets
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < cols; x++) { ctx.moveTo(x * S + S / 2, 0); ctx.lineTo(x * S + S / 2, H); }
      for (let y = 0; y < rows; y++) { ctx.moveTo(0, y * S + S / 2); ctx.lineTo(W, y * S + S / 2); }
      ctx.stroke();
      // buildings
      ctx.fillStyle = C.grid;
      for (let i = 0; i < walls.length; i++) if (walls[i]) {
        const [x, y] = center(i); ctx.fillRect(x - S / 2 + 4, y - S / 2 + 4, S - 8, S - 8);
      }
      // BFS frontier ripple
      const age = now - visitT, shown = Math.min(visited.length, Math.floor(age / 1.2));
      if (age < 1400) {
        ctx.fillStyle = C.accent2;
        for (let k = 0; k < shown; k++) {
          const a = Math.max(0, 0.28 - (age - k * 1.2) / 2500);
          if (a <= 0) continue;
          ctx.globalAlpha = a;
          const [x, y] = center(visited[k]); ctx.fillRect(x - 4, y - 4, 8, 8);
        }
        ctx.globalAlpha = 1;
      }
      // planned route
      if (path) {
        ctx.setLineDash([4, 6]); ctx.strokeStyle = C.accent2; ctx.globalAlpha = 0.55; ctx.lineWidth = 2;
        ctx.beginPath();
        const [sx, sy] = carXY(); ctx.moveTo(sx, sy);
        for (let k = car.i + 1; k < path.length; k++) { const [x, y] = center(path[k]); ctx.lineTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      // closed roads
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.warn;
      for (const c of closed) {
        const [x, y] = center(c), r = 7;
        ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
      }
      signs = signs.filter((s) => now - s.t < 1600);
      ctx.font = '600 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      for (const s of signs) {
        const [x, y] = center(s.c), p = (now - s.t) / 1600;
        ctx.globalAlpha = 1 - p; ctx.fillStyle = C.warn;
        ctx.fillText('ROAD CLOSED', x, y - 14 - p * 10);
        ctx.beginPath(); ctx.arc(x, y, 8 + p * 22, 0, Math.PI * 2); ctx.strokeStyle = C.warn; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.lineWidth = 2.5;
      // goal
      const [gx, gy] = center(goal), pulse = (now % 1400) / 1400;
      ctx.strokeStyle = C.accent; ctx.globalAlpha = 1 - pulse;
      ctx.beginPath(); ctx.arc(gx, gy, 5 + pulse * 14, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = C.accent;
      ctx.beginPath(); ctx.arc(gx, gy, 4, 0, Math.PI * 2); ctx.fill();
      // trail + car
      const [cx, cy] = carXY();
      trail.push([cx, cy]); if (trail.length > 60) trail.shift();
      ctx.strokeStyle = C.accent; ctx.lineCap = 'round';
      for (let k = 1; k < trail.length; k++) {
        ctx.globalAlpha = k / trail.length; ctx.lineWidth = 3 * (k / trail.length);
        ctx.beginPath(); ctx.moveTo(...trail[k - 1]); ctx.lineTo(...trail[k]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.shadowColor = C.accent; ctx.shadowBlur = 18; ctx.fillStyle = C.accent;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    function loop(now) {
      if (running) { update(now); draw(now); }
      requestAnimationFrame(loop);
    }

    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / S), y = Math.floor((e.clientY - r.top) / S);
      const c = id(x, y);
      if (c === goal || (path && c === path[car.i])) return;
      if (closed.has(c)) closed.delete(c);
      else { walls[c] = 0; closed.add(c); signs.push({ c, t: performance.now() }); }
      if (path) car.cell = path[car.i];
      plan();
      if (reduced) draw(performance.now());
    });

    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
    resize();
    new IntersectionObserver(([e]) => { running = e.isIntersecting; last = performance.now(); }).observe(cv);
    if (!reduced) requestAnimationFrame(loop);
    themeListeners.push(() => reduced && draw(performance.now()));
    return { reset: resize };
  })();

  /* ---------- chat-to-PDF demo ---------- */
  (() => {
    const stripCv = $('#strip'), pageCv = $('#page');
    const SW = 360, R = 2; // logical strip width, render scale
    // deterministic pseudo-random so the "screenshot" looks the same every visit
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // 1) build a fake chat screenshot
    const items = []; let y = 16; const gaps = [];
    const days = ['Mar 3, 9:41 PM', 'Mar 4, 8:12 AM', 'Mar 5, 6:30 PM', 'Mar 7, 11:05 AM', 'Mar 9, 7:48 PM', 'Mar 12, 2:16 PM', 'Mar 14, 10:02 AM'];
    let d = 0;
    for (let k = 0; k < 26; k++) {
      if (k % 5 === 0 && d < days.length) { items.push({ type: 'date', y, h: 20, text: days[d++] }); y += 20; gaps.push(y + 7); y += 14; }
      const lines = 1 + Math.floor(rnd() * 3);
      const h = 18 + lines * 16;
      const right = rnd() > 0.5;
      const widths = Array.from({ length: lines }, (_, i) => (i === lines - 1 ? 0.35 + rnd() * 0.5 : 0.8 + rnd() * 0.2));
      items.push({ type: 'msg', y, h, right, widths, w: 120 + rnd() * 110 });
      y += h; gaps.push(y + 7); y += 14;
    }
    const SH = y;
    gaps.pop();

    const src = document.createElement('canvas');
    src.width = SW * R; src.height = SH * R;
    const s = src.getContext('2d');
    s.scale(R, R);
    s.fillStyle = '#ededed'; s.fillRect(0, 0, SW, SH);
    const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
    for (const it of items) {
      if (it.type === 'date') {
        s.fillStyle = '#9a9a9a'; s.font = '600 11px system-ui, sans-serif'; s.textAlign = 'center';
        s.fillText(it.text, SW / 2, it.y + 14);
        continue;
      }
      const av = 28, pad = 10;
      const ax = it.right ? SW - av - 10 : 10;
      s.fillStyle = it.right ? '#7aa6d6' : '#c9a27a'; rr(s, ax, it.y, av, av, 5);
      const bx = it.right ? ax - 8 - it.w : ax + av + 8;
      s.fillStyle = it.right ? '#95ec69' : '#ffffff'; rr(s, bx, it.y, it.w, it.h, 6);
      s.fillStyle = 'rgba(30,30,30,.55)';
      it.widths.forEach((f, i) => rr(s, bx + pad, it.y + 9 + i * 16, (it.w - pad * 2) * f, 9, 4.5));
    }

    // 2) layout algorithm
    const OV = 40;
    function layout(n, snap, overlap) {
      const cuts = [];
      for (let k = 1; k < n; k++) {
        let c = (SH * k) / n;
        if (snap) c = gaps.reduce((best, g) => (Math.abs(g - c) < Math.abs(best - c) ? g : best), gaps[0]);
        cuts.push(c);
      }
      const bounds = [0, ...cuts, SH];
      const segs = [];
      for (let k = 0; k < n; k++) {
        const a = k > 0 && overlap ? bounds[k] - OV : bounds[k];
        segs.push([a, bounds[k + 1]]);
      }
      // does a cut slice through a message?
      const bad = cuts.map((c) => items.some((it) => c > it.y + 1 && c < it.y + it.h - 1));
      const PW = 850, PH = 1100, m = 56, g = 26, head = 34;
      const colW = (PW - 2 * m - (n - 1) * g) / n;
      const maxLen = Math.max(...segs.map(([a, b]) => b - a));
      const scale = Math.min(colW / SW, (PH - 2 * m - head) / maxLen);
      const base = Math.min((PW - 2 * m) / SW, (PH - 2 * m - head) / SH);
      const rects = segs.map(([a, b], k) => ({
        a, b, x: m + k * (colW + g) + (colW - SW * scale) / 2, y: m + head, w: SW * scale, h: (b - a) * scale,
      }));
      return { n, cuts, bad, segs, rects, scale, zoom: scale / base, overlap };
    }

    // 3) rendering
    const sizeStrip = () => { stripCv.style.height = (stripCv.clientWidth * SH) / SW + 'px'; };
    const fit = (cv) => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
      return cv.getContext('2d');
    };

    function drawStrip(L) {
      sizeStrip();
      const c = fit(stripCv), w = stripCv.width, h = stripCv.height;
      c.drawImage(src, 0, 0, w, h);
      const k = h / SH, dpr = w / stripCv.clientWidth;
      if (L.overlap) {
        c.fillStyle = 'rgba(57,255,156,.28)';
        L.cuts.forEach((cut) => c.fillRect(0, (cut - OV) * k, w, OV * k));
      }
      L.cuts.forEach((cut, i) => {
        c.strokeStyle = L.bad[i] ? '#ff3b54' : '#0a9a5a';
        c.lineWidth = 2 * dpr; c.setLineDash(L.bad[i] ? [4 * dpr, 3 * dpr] : []);
        c.beginPath(); c.moveTo(0, cut * k); c.lineTo(w, cut * k); c.stroke();
      });
      c.setLineDash([]);
    }

    function drawPage(L, alpha, ctx) {
      const sc = pageCv.width / 850;
      ctx.save(); ctx.globalAlpha = alpha; ctx.scale(sc, sc);
      L.rects.forEach((r, k) => {
        ctx.drawImage(src, 0, r.a * R, SW * R, (r.b - r.a) * R, r.x, r.y, r.w, r.h);
        if (L.overlap) {
          ctx.fillStyle = 'rgba(57,255,156,.22)';
          if (k > 0) ctx.fillRect(r.x, r.y, r.w, OV * L.scale);
          if (k < L.n - 1) ctx.fillRect(r.x, r.y + r.h - OV * L.scale, r.w, OV * L.scale);
        }
        if (k < L.n - 1 && L.bad[k]) {
          ctx.fillStyle = '#ff3b54';
          ctx.fillRect(r.x, r.y + r.h - 3, r.w, 3);
        }
      });
      ctx.restore();
    }

    let current = null, prev = null, t0 = 0;
    function frame(now) {
      const ctx = fit(pageCv), sc = pageCv.width / 850;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, pageCv.width, pageCv.height);
      ctx.save(); ctx.scale(sc, sc);
      ctx.fillStyle = '#888'; ctx.font = '600 15px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillText('Chat export · page 1 of 1', 56, 64);
      ctx.restore();
      const p = reduced ? 1 : Math.min(1, (now - t0) / 420);
      const e = 1 - Math.pow(1 - p, 3);
      if (prev && p < 1) drawPage(prev, 1 - e, ctx);
      drawPage(current, prev ? e : 1, ctx);
      if (p < 1) requestAnimationFrame(frame); else prev = null;
    }

    function update() {
      const n = +$('#cols').value;
      $('#colOut').textContent = n;
      const L = layout(n, $('#snap').checked, $('#overlap').checked);
      $('#zoomOut').textContent = L.zoom.toFixed(1) + '×';
      prev = current; current = L; t0 = performance.now();
      drawStrip(L);
      requestAnimationFrame(frame);
    }
    ['#cols', '#snap', '#overlap'].forEach((s) => $(s).addEventListener('input', update));
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { prev = null; update(); }, 150); });
    update();
  })();

  /* ---------- journey road draws itself ---------- */
  const roadPath = $('#roadPath'), road = $('.road');
  roadPath.setAttribute('pathLength', '1');
  function drawRoad() {
    const r = road.getBoundingClientRect();
    const p = clamp((innerHeight * 0.75 - r.top) / r.height, 0, 1);
    roadPath.style.strokeDashoffset = 1 - p;
  }
  onScroll();

  /* ---------- command palette ---------- */
  (() => {
    const pal = $('#palette'), input = $('#paletteInput'), list = $('#paletteList');
    const go = (sel) => () => $(sel).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    const open = (u) => () => window.open(u, '_blank', 'noopener');
    const cmds = [
      ['Go to projects', 'section', go('#projects')],
      ['Run the chat-to-PDF demo', 'section', go('#demo')],
      ['Go to journey', 'section', go('#journey')],
      ['Contact', 'section', go('#contact')],
      ['Toggle light / dark theme', 'action', toggleTheme],
      ['Reset the city map', 'action', () => { go('#top')(); city.reset(); }],
      ['Open GitHub', 'link', open('https://github.com/yb311')],
      ['Open daily-brief.app', 'link', open('https://daily-brief.app')],
      ['Send an email', 'link', () => { location.href = 'mailto:yb20090311@outlook.com'; }],
    ];
    let shown = cmds, active = 0;
    const render = () => {
      list.innerHTML = shown.map((c, i) => `<li class="${i === active ? 'active' : ''}" data-i="${i}">${c[0]}<small>${c[1]}</small></li>`).join('')
        || '<li><small>no matches</small></li>';
    };
    const show = () => { pal.hidden = false; input.value = ''; shown = cmds; active = 0; render(); input.focus(); };
    const hide = () => { pal.hidden = true; };
    const run = (i) => { const c = shown[i]; if (c) { hide(); c[2](); } };
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase();
      shown = cmds.filter((c) => c[0].toLowerCase().includes(q)); active = 0; render();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { active = (active + 1) % Math.max(1, shown.length); render(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { active = (active - 1 + shown.length) % Math.max(1, shown.length); render(); e.preventDefault(); }
      if (e.key === 'Enter') run(active);
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
    pal.addEventListener('click', (e) => { if (e.target === pal) hide(); });
    addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? show() : hide(); }
      if (e.key === 'Escape' && !pal.hidden) hide();
    });
    $('#openPalette').addEventListener('click', show);
  })();

  $('#year').textContent = new Date().getFullYear();

  console.log('%c❯ hi, curious one.', 'color:#39ff9c;font:600 16px monospace');
  console.log('%cThis site is hand-written HTML/CSS/JS. The hero is a BFS pathfinder; the demo is the real column-layout idea behind my chat-to-PDF tool.\nSource: https://github.com/yb311', 'color:#8b95a5;font:12px monospace');
})();
