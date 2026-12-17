// Builds the page from content.js and keeps the character cloud in step with the scroll.
import { PROJECTS } from './content.js';
import { createCloud } from './cloud.js';
import * as shapes from './shapes.js';
import { YEAR } from './year.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const link = ([label, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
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
      <div class="play" role="group" aria-label="${esc(p.try.label)}">${p.try.options?.[0][2] ? `<p class="legend">${esc(p.try.options[0][2])}</p>` : ''}${control(p)}</div>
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

// Where each shape lives: its frame (the part of the page it belongs to) and the free room inside that frame.
const stages = $$('main [data-shape]'), low = (el) => el.getBoundingClientRect();
function room(s) {
  const r = low(s), play = $('.play', s);
  if (play) {
    const f = low(play);
    return { top: f.top, bottom: f.bottom, box: [f.left, f.top + 70, f.right - (shapes.tall() ? 0 : 24), low(play.firstElementChild).top - 18] };
  }
  const box = [r.left + 20, r.top + 70, r.right - 20, r.bottom];
  if (s.matches('.hero')) { box[3] = low(s.firstElementChild).top - 24; if (!shapes.tall()) { box[0] += r.width * 0.12; box[2] -= r.width * 0.12; } }
  if (s.matches('.year')) { box[1] = low(s.firstElementChild).bottom + 10; box[3] = low(s.lastElementChild).top - 10; box[2] -= shapes.tall() ? 0 : 30; }
  return { top: r.top, bottom: r.bottom, box };
}
let current = stages[0];
const canvas = $('#cloud');

function scene() {
  const h = innerHeight, mid = h * 0.5;
  const best = parts.find((s) => { const r = low(s); return r.top <= mid && r.bottom > mid; }) || parts[0];
  const id = best.closest('[data-p]')?.dataset.p, p = PROJECTS.find((q) => q.id === id);
  const key = id || best.className;
  if (key !== scene.key) {
    scene.key = key;
    const c = p || { all: LIST, year: GREEN }[best.className] || HERO; paint(c);
    cloud?.colors(c.dust || c.ink, c.glow || c.accent, !p && c !== GREEN);
    $$('#rail a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + id));
  }
  if (!cloud) return;

  // the shape nearest the middle of the screen is drawn; the current one keeps its place until another is clearly nearer
  const far = (r) => Math.abs((r.top + r.bottom) / 2 - mid);
  let at = room(current), next = current;
  const seen = (r) => r.bottom > 0 && r.top < h, was = seen(at);
  for (const s of stages) {
    if (s === current) continue;
    const r = room(s); if (r.top > h * 0.62 || r.bottom < h * 0.38) continue;
    if (!was || far(r) + h * 0.06 < far(at)) { at = r; next = s; }
  }
  const shape = shapes[next.dataset.shape], end = next.matches('.end'), swap = cloud.shape !== shape;
  current = next;
  const [x0, y0, x1, y1] = at.box, [sw, sh] = shape.size || [1, 1], [mx, my] = shape.mid || [0, 0];
  const px = Math.max(20, Math.min((x1 - x0) / sw, (y1 - y0) / sh)), y = (v) => 1 - v / cloud.h * 2;
  cloud.zoomTo = end ? 1.15 : px / cloud.m / 0.382;
  cloud.offTo = end ? [0, y((at.top + at.bottom) / 2)] : [((x0 + x1) / 2 - mx * px) / cloud.w * 2 - 1, y((y0 + y1) / 2 + my * px)];
  if (swap) {
    cloud.carry = was && !still ? [cloud.off[0] - cloud.offTo[0], cloud.off[1] - cloud.offTo[1]] : [0, 0];
    if (!was) { cloud.fade = 0; cloud.zoom = cloud.zoomTo; }
    cloud.setShape(shape);
  }
  const open = next.matches('.hero') || next === stages[1]; // the name may fly freely into the first project
  cloud.edge = [open ? 9 : y(at.top), next.matches('.hero') ? -9 : y(at.bottom), next.matches('.stage') && !shapes.tall() ? x0 / cloud.w * 2 - 1 : -9];
  cloud.fadeTo = !seen(at) || best.className === 'all' ? 0 : end && shapes.tall() ? 0.4 : 1;
  if (!seen(at)) cloud.fade = 0;
  canvas.style.visibility = seen(at) ? '' : 'hidden'; // a paused canvas keeps its last picture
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
addEventListener('resize', () => { cloud?.resize(); dirty = true; });

// ---- controls
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  if (b.dataset.act) $$('button', b.parentElement).forEach((q) => q.setAttribute('aria-pressed', q === b));
  const says = PROJECTS.find((p) => p.id === b.closest('article').dataset.p).try.options?.find((o) => o[0] === b.dataset.act)?.[2];
  if (says) $('.legend', b.parentElement).textContent = says;
  act(b, b.dataset.act); dirty = true;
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
  try { cloud = createCloud(canvas, { count: innerWidth <= 900 ? 9000 : 22000, palette: ['#8ff0d8', '#ff5a4d', '#8d84ff', '#e07a5f', '#c8ff2e', '#ffa040', '#5aa2ff', '#ffffff'], still }); } catch (e) { console.error(e); }
  if (!cloud) root.classList.add('flat');
  scene.key = null; scene(); tilt();
  if (cloud) { cloud.carry = [0, 0]; cloud.fade = cloud.fadeTo; cloud.zoom = cloud.zoomTo; }
  new ResizeObserver(() => { dirty = true; }).observe(document.body);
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
