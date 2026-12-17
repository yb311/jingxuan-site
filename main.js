// Builds the page from content.js and keeps the character cloud in step with the scroll.
import { PROJECTS } from './content.js';
import { createCloud } from './cloud.js';
import * as shapes from './shapes.js';
import { YEAR } from './year.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const link = ([label, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
const small = () => innerWidth <= 900;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const control = (p) => {
  const t = p.try;
  if (t.kind === 'button') return `<button type="button" data-act>${t.label}</button>`;
  if (t.kind === 'choice') return t.options.map(([v, l], i) => `<button type="button" data-act="${v}" aria-pressed="${!i}">${l}</button>`).join('');
  return `<label for="in-${p.id}">${t.label}</label><input id="in-${p.id}" data-act type="${t.kind}" value="${esc(t.value)}" maxlength="60" autocomplete="off">`;
};

$('#projects').innerHTML = PROJECTS.map((p) => `
  <article id="${p.id}" data-p="${p.id}">
    <section class="stage" data-shape="${p.shape}">
      <div class="copy">
        <p class="name">${esc(p.name)}</p>
        <h2>${esc(p.title)}</h2>
        <p class="text">${esc(p.text)}</p>
        ${p.links.length ? `<p class="links">${p.links.map(link).join('')}</p>` : ''}
      </div>
      <div class="play" role="group" aria-label="${esc(p.try.label)}">${p.try.legend ? `<p class="legend">${esc(p.try.legend)}</p>` : ''}${control(p)}</div>
    </section>
    <section class="proof" data-dim>
      ${p.shot ? `<figure class="${p.bare ? 'bare' : ''}"><img src="${p.shot[0]}" alt="${esc(p.shot[1])}" width="1600" height="${p.bare ? 1072 : 1000}" loading="lazy">${p.note ? `<figcaption>${esc(p.note)}</figcaption>` : ''}</figure>` : ''}
      <ul class="facts">${p.facts.map(([b, t]) => `<li><b>${esc(b)}</b>${esc(t)}</li>`).join('')}</ul>
    </section>
  </article>`).join('');
$('#rail').innerHTML = PROJECTS.map((p) => `<a href="#${p.id}"><span>${esc(p.name)}</span><i></i></a>`).join('');
$('#list').innerHTML = PROJECTS.map((p) => `<li style="--dot:${p.dot || p.bg}">
  <b><a href="#${p.id}">${esc(p.name)}</a></b><span>${esc(p.title)}</span>
  <span>${p.made}, ${p.tech}<br>${p.start === p.last ? p.start : `${p.start} to ${p.last}`}</span>
  <span class="links">${p.links[0] ? link(p.links.find((l) => l[1] !== p.code)) : ''}${p.code ? link(['Code', p.code]) : ''}${!p.links.length ? 'No public demo' : ''}</span></li>`).join('');

// ---- colours per section
const HERO = { bg: '#0d0d12', ink: '#ffffff', accent: '#ffc82e' }, LIST = { bg: '#f6f6f4', ink: '#16161c', accent: '#b3261e' };
const GREEN = { bg: '#0d1117', ink: '#f0f6fc', accent: '#56d364', dust: '#1a7f37', glow: '#7ee787' };
const root = document.documentElement, theme = $('meta[name=theme-color]');
function paint({ bg, ink, accent }) {
  for (const [k, v] of Object.entries({ bg, ink, accent })) root.style.setProperty('--' + k, v);
  theme.content = bg;
}
paint(HERO);

// ---- a year on GitHub: the plain calendar, kept in step with its towers
const when = (k, f) => new Date(Date.parse(calendar.start) + k * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', ...f });
const times = (n) => `${n} contribution${n === 1 ? '' : 's'}`;
let calendar;
function showYear(y) {
  calendar = y; shapes.year.set(y);
  const total = y.counts.reduce((a, b) => a + b, 0), active = y.counts.filter(Boolean).length, first = shapes.year.first;
  y.sum = `${times(total)} on ${active} days in the last year`;
  const months = []; // a month too short for its name on a narrow screen is marked tight, and hidden there by CSS
  y.counts.forEach((_, k) => {
    const name = when(k, { month: 'short' }), col = Math.floor((k + first) / 7) + 1, prev = months.at(-1);
    if (prev?.name === name) return;
    if (prev) prev.room = col - prev.col;
    months.push({ name, col, room: 9 });
  });
  const names = months.map((m) => (m.room < 2 ? '' : `<b${m.room < 4 ? ' class="tight"' : ''} style="grid-column:${m.col} / span 3">${m.name}</b>`)).join('');
  const box = $('#days'); box.setAttribute('aria-label', y.sum);
  box.style.setProperty('--weeks', Math.ceil((y.counts.length + first) / 7));
  box.innerHTML = names + y.counts.map((_, k) => `<i data-k="${k}" data-l="${y.levels[k]}" style="grid-area:${(k + first) % 7 + 2} / ${Math.floor((k + first) / 7) + 1}"></i>`).join('');
  $('#day').textContent = y.sum;
}
showYear(YEAR);
function pickDay(k) {
  $('#days .on')?.classList.remove('on');
  $('#day').textContent = k < 0 ? calendar.sum : `${when(k, { month: 'long', day: 'numeric', year: 'numeric' })}: ${calendar.counts[k] ? times(calendar.counts[k]) : 'no contributions'}`;
  if (k >= 0) $(`#days [data-k="${k}"]`).classList.add('on');
  if (cloud?.shape === shapes.year) shapes.year.point(k, cloud);
}
for (const t of ['pointerdown', 'pointermove']) $('#days').addEventListener(t, (e) => { const d = document.elementFromPoint(e.clientX, e.clientY)?.dataset; if (d?.k && !$(`#days .on[data-k="${d.k}"]`)) pickDay(+d.k); });
$('#days').addEventListener('pointerleave', () => pickDay(-1));
fetch('/api/year').then((r) => (r.ok ? r.json() : null)).then((y) => {
  if (!y || y.start + y.counts === YEAR.start + YEAR.counts) return;
  showYear(y); if (cloud?.shape === shapes.year) shapes.year.build(cloud);
}).catch(() => {});

// ---- the cloud
let cloud = null;
const commits = PROJECTS.map((p) => p.commits).sort((a, b) => b - a);
shapes.chart.data = commits;

function scene() {
  const mid = innerHeight * 0.5; let best = null, stage = null;
  for (const s of parts) {
    const r = s.getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) best = s;
    if (s.dataset.shape && r.top <= mid) stage = s;
  }
  best ||= parts[0]; stage ||= parts[0];
  const id = best.closest('[data-p]')?.dataset.p, p = PROJECTS.find((q) => q.id === id);
  const key = id || best.className;
  if (key !== scene.key) {
    scene.key = key;
    const c = p || { all: LIST, year: GREEN }[best.className] || HERO; paint(c);
    cloud?.colors(c.dust || c.ink, c.glow || c.accent, !p && c !== GREEN);
    $$('#rail a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + id));
  }
  if (!cloud) return;
  const shape = shapes[stage.dataset.shape];
  if (cloud.shape !== shape) cloud.setShape(shape);
  const hero = stage.matches('.hero'), end = stage.matches('.end'), yr = stage.matches('.year'), r = stage.getBoundingClientRect();
  cloud.offTo = hero ? [0, small() ? 0.32 : 0.28] : end ? [0, 0] : small() ? [0, 0.42 + (r.top < 0 ? -r.top / innerHeight * 2 : 0)] : [0.4, 0.07 + (shape.lift || 0)];
  cloud.zoomTo = hero ? (small() ? 1.3 : 0.92) : end ? 1.15 : (small() ? (innerWidth < 600 ? 0.94 : 0.6) : 0.7) * (shape.scale || 1);
  if (yr) { cloud.offTo = [0, 0.02]; cloud.zoomTo = small() ? 0.98 : 0.86; }
  const dim = 'dim' in best.dataset || (small() && !hero && !end && !yr && r.top < -innerHeight * 0.3);
  cloud.fadeTo = end ? (small() ? 0.4 : 0.9) : dim ? (best.className === 'all' ? 0 : 0.04) : 1;
}

// ---- screenshots tip up into place as they arrive
const figs = $$('.proof figure');
function tilt() {
  if (still) return;
  for (const f of figs) {
    const r = f.parentElement.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < 0) continue;
    const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75))), q = 1 - (1 - k) ** 2;
    f.style.transform = `translateY(${(1 - q) * 80}px) rotateX(${(1 - q) * 48}deg) scale(${0.82 + q * 0.18})`;
  }
}

const parts = $$('main section');
let dirty = true;
addEventListener('scroll', () => { dirty = true; }, { passive: true });
addEventListener('resize', () => { cloud?.resize(); if (cloud?.shape === shapes.name) cloud.setShape(shapes.name); dirty = true; });

// ---- controls
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  if (b.dataset.act) $$('button', b.parentElement).forEach((q) => q.setAttribute('aria-pressed', q === b));
  act(b, b.dataset.act);
});
document.addEventListener('input', (e) => { if (e.target.matches('input[data-act]')) act(e.target, e.target.value); });
document.addEventListener('focusin', (e) => { if (e.target.matches('input[type=text]')) e.target.select(); });
function act(el, value) {
  const s = shapes[el.closest('.stage').dataset.shape]; if (!cloud || !s.act) return;
  if (cloud.shape !== s) cloud.setShape(s);
  s.act(value, cloud);
}
addEventListener('keydown', (e) => {
  if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return;
  const p = PROJECTS[+e.key - 1]; if (p) $('#' + p.id).scrollIntoView();
});

// ---- pointer: push, drag to turn, click to burst
let drag = null;
const aim = (e) => { cloud.pointer.x = e.clientX / innerWidth * 2 - 1; cloud.pointer.y = 1 - e.clientY / innerHeight * 2; };
addEventListener('pointermove', (e) => {
  if (!cloud) return; aim(e); cloud.pointer.on = e.pointerType === 'mouse' || !!drag;
  if (drag) {
    cloud.dragYaw += (e.clientX - drag.x) * 0.006; cloud.dragPitch = Math.max(-1, Math.min(1, cloud.dragPitch + (e.clientY - drag.y) * 0.004));
    drag.far += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY;
  } else if (!still) { cloud.yawTo = cloud.pointer.x * 0.16; cloud.pitchTo = -cloud.pointer.y * 0.1; }
});
addEventListener('pointerdown', (e) => {
  if (!cloud || e.button || e.target.closest('a,button,input,label,p,h1,h2,li,figure')) return;
  aim(e); drag = { x: e.clientX, y: e.clientY, far: 0 }; document.body.classList.add('drag');
});
const drop = (e) => { if (drag && drag.far < 6 && e.type === 'pointerup') cloud.burst(); drag = null; document.body.classList.remove('drag'); if (cloud && e.pointerType !== 'mouse') cloud.pointer.on = false; };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
document.addEventListener('pointerleave', () => { if (cloud) cloud.pointer.on = false; });

// ---- go
async function start() {
  await Promise.race([Promise.all([document.fonts.load('800 40px Unbounded', 'JZ09'), document.fonts.load('700 40px Figtree', 'Aa')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  try { cloud = createCloud($('#cloud'), { count: small() ? 9000 : 22000, palette: ['#8ff0d8', '#ff5a4d', '#8d84ff', '#e07a5f', '#c8ff2e', '#ffa040', '#5aa2ff', '#ffffff'], still }); } catch (e) { console.error(e); }
  scene.key = null; scene(); tilt();
  if (cloud) { cloud.off = [...cloud.offTo]; cloud.zoom = cloud.zoomTo; }
  let last = performance.now();
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (dirty) { scene(); tilt(); dirty = false; }
    if (!cloud) return;
    const dt = (t - last) / 1000; last = t;
    cloud.yaw += ((cloud.yawTo || 0) - cloud.yaw) * 0.06; cloud.pitch += ((cloud.pitchTo || 0) - cloud.pitch) * 0.06;
    if (cloud.fade > 0.004 || cloud.fadeTo) cloud.frame(dt);
  };
  requestAnimationFrame(loop);
}
start();
