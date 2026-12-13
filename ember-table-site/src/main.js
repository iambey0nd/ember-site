import '@fontsource/bricolage-grotesque/latin-500.css';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import './style.css';
import { site, fires, heat, dishes, tastingRows, slots } from './config.js';
import { createScene } from './scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const state = { fire: 'in', tab: 'All', jain: false, heat: 3, showAll: false, day: 0, time: 4, guests: 2 };
const fireNames = { in: 'TANDOOR', ch: 'WOK', it: 'OVEN' };

/* ---------- static content ---------- */
$('#tagline').textContent = site.tagline;
$('#hours-s').textContent = 'OPEN ' + site.hours.replace(', EVERY DAY', '');
$('#i-addr').textContent = site.address;
$('#i-hours').textContent = site.hours;
$('#i-phone').textContent = site.phone;
$('#f-addr').textContent = site.address.replace(', NEAR GHATKOPAR STATION', ', GHATKOPAR, MUMBAI');
$('#credit').textContent = site.credit;
{
  const words = ['Tandoor', 'Wok', 'Oven', '100% Veg', 'Jain options', 'Open 12 to 12'];
  const one = words.map((w) => `<span>${w}</span>`).join('');
  $('#marquee').innerHTML = one + one + one + one;
}
$('#t-rows').innerHTML = tastingRows.map(([n, f], i) => `<div style="--k:${i}"><span>1x ${esc(n)}</span><span>${f}</span></div>`).join('');

/* ---------- loader ---------- */
const ldN = $('#ld-n'), ldBar = $('#ld-bar');
let ldVal = 0, ldTarget = 8;
const ldTimer = setInterval(() => {
  ldVal += (ldTarget - ldVal) * 0.18 + 0.4;
  const v = Math.min(100, Math.round(ldVal));
  ldN.textContent = v; ldBar.style.width = v + '%';
  if (v >= 100) clearInterval(ldTimer);
}, 40);
const heroReady = Promise.all([
  $('#hero-img').decode().catch(() => {}),
  document.fonts ? document.fonts.ready : Promise.resolve(),
]);
heroReady.then(() => { ldTarget = 100; });
Promise.race([heroReady, new Promise((r) => setTimeout(r, 3500))]).then(() => setTimeout(openSite, reduced ? 0 : 700));
function openSite() {
  ldN.textContent = 100; ldBar.style.width = '100%';
  $('#loader').classList.add('done');
  document.body.classList.remove('loading');
  document.body.classList.add('ready');
  setTimeout(() => $('#loader').remove(), 1100);
}
document.body.classList.add('loading');

/* ---------- 3D layer ---------- */
let fx = null;
const fxEl = $('#fx');
try {
  const c = $('#fx');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) throw new Error('no webgl');
  fx = createScene(c, { lite });
  fx.setTint(fires.in.tint);
  fx.setHeat(1);
  if (reduced) fx.still(); else fx.start();
} catch (e) { $('#fx').remove(); }

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
$$('[data-reveal]').forEach((el) => io.observe(el));

/* tasting total counts up when the docket prints */
const tTotal = $('#t-total');
new IntersectionObserver((es, ob) => es.forEach((e) => {
  if (!e.isIntersecting) return; ob.disconnect();
  const to = site.tasting.price, t0 = performance.now(), dur = reduced ? 1 : 1400;
  const tick = (n) => { const p = Math.min(1, (n - t0 - 900) / dur); tTotal.textContent = inr(Math.round(to * (p < 0 ? 0 : 1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: 0.4 }).observe($('#tdocket'));

/* ---------- scroll: progress, hero parallax, wind ---------- */
const bar = $('#progress i'), heroImg = $('.hero-img'), heroCopy = $('#hero-copy'), heroEl = $('#hero');
let sy = 0, lastY = 0, ticking = false;
function onScroll() {
  sy = scrollY;
  if (!ticking) { ticking = true; requestAnimationFrame(update); }
}
function update() {
  ticking = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
  if (sy < heroEl.offsetHeight + 100 && !reduced) {
    heroImg.style.transform = `translate3d(${mx * -14}px,${sy * 0.22 + my * -10}px,0)`;
    heroCopy.style.transform = `translate3d(0,${sy * -0.12}px,0)`;
    heroCopy.style.opacity = String(Math.max(0, 1 - sy / (innerHeight * 0.9)));
  }
  if (fxEl) fxEl.classList.toggle('dim', sy > heroEl.offsetHeight * 0.6);
  if (fx) fx.scrollKick((sy - lastY) * 0.004);
  lastY = sy;
}
let mx = 0, my = 0;
if (!lite && !reduced) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
addEventListener('scroll', onScroll, { passive: true }); update();

/* ---------- red wipe on in-page links ---------- */
const wipe = $('#wipe');
let wiping = false;
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const t = $(a.getAttribute('href')); if (!t) return;
  e.preventDefault();
  if (reduced || wiping) { t.scrollIntoView(); return; }
  wiping = true; wipe.className = 'in';
  setTimeout(() => {
    t.scrollIntoView({ behavior: 'instant' });
    wipe.className = 'out';
    setTimeout(() => { wipe.className = ''; wiping = false; }, 650);
  }, 520);
}));

/* ---------- heat ---------- */
const range = $('#heat-range'), segs = $$('#segs i');
function renderHeat(animate) {
  $('#heat-name').textContent = heat.names[state.heat];
  $('#heat-line').textContent = heat.lines[state.heat];
  if (animate) for (const el of [$('#heat-name'), $('#heat-line')]) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  segs.forEach((s, i) => s.classList.toggle('on', i <= state.heat));
}
range.addEventListener('input', () => {
  state.heat = +range.value; state.showAll = false;
  renderHeat(true); renderMenu(); if (fx) fx.setHeat((state.heat + 1) / 4);
});

/* ---------- fires ---------- */
const fimgs = Object.fromEntries($$('.fimg').map((el) => [el.dataset.k, el]));
let z = 1;
function setFire(k) {
  if (k === state.fire) return;
  const next = fimgs[k]; state.fire = k;
  next.style.zIndex = ++z; next.classList.add('on');
  const edge = $('#fedge'); edge.classList.remove('go'); void edge.offsetWidth; edge.classList.add('go');
  setTimeout(() => { for (const [kk, el] of Object.entries(fimgs)) if (kk !== state.fire) el.classList.remove('on'); }, 1000);
  $$('.fire').forEach((b) => { const on = b.dataset.fire === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const d = $('#fire-desc'); d.classList.add('swap');
  setTimeout(() => { d.textContent = fires[k].desc; d.classList.remove('swap'); }, 220);
  $('#fcap').textContent = `0${Object.keys(fires).indexOf(k) + 1} / ${fireNames[k]}`;
  if (fx) fx.setTint(fires[k].tint);
}
$$('.fire').forEach((b) => { b.addEventListener('click', () => setFire(b.dataset.fire)); b.addEventListener('mouseenter', () => { if (!lite) { /* hover preview of the ember colour only */ } }); });
$('#fire-desc').textContent = fires.in.desc;

/* ---------- menu ---------- */
const tabsEl = $('#tabs');
function renderTabs() {
  tabsEl.innerHTML = ['All', 'Indian', 'Chinese', 'Italian'].map((t) => `<button aria-pressed="${state.tab === t}" data-tab="${t}">${t}</button>`).join('');
}
tabsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state.tab = b.dataset.tab; state.showAll = false; renderTabs(); renderMenu(); });
$('#jain').addEventListener('click', (e) => { state.jain = !state.jain; e.currentTarget.setAttribute('aria-pressed', state.jain); state.showAll = false; renderMenu(); });
$('#all-btn').addEventListener('click', () => { state.showAll = !state.showAll; renderMenu(true); });

function renderMenu(keepScroll) {
  const base = dishes.filter((d) => d.heat <= state.heat && (!state.jain || d.jain));
  $('#heat-count').textContent = base.length;
  const list = base.filter((d) => state.tab === 'All' || d.cu === state.tab);
  const shown = state.showAll ? list : list.slice(0, 6);
  $('#grid').innerHTML = shown.map((d, i) => {
    const pips = [1, 2, 3].map((n) => `<i class="${n <= d.heat ? 'on' : ''}"></i>`).join('');
    return `<article class="dish" style="--i:${keepScroll && i < 6 ? 0 : i % 6}"><div class="d-top"><div class="d-name">${esc(d.name)}</div><div class="d-price">${inr(d.price)}</div></div><div class="d-desc">${esc(d.desc)}</div><div class="d-meta"><span>${d.jain ? 'PURE VEG · JAIN OK' : 'PURE VEG'}</span><span class="pips" title="Heat ${d.heat} of 3">${pips}</span><span>${d.heat === 0 ? 'NO HEAT' : 'HEAT ' + d.heat + '/3'}</span><span>${d.c}</span></div></article>`;
  }).join('');
  $('#empty').hidden = list.length > 0;
  const btn = $('#all-btn');
  btn.parentElement.hidden = list.length <= 6;
  btn.textContent = state.showAll ? 'Show fewer' : `Show all ${list.length} dishes`;
}
/* 3D tilt and light follow on cards */
if (!lite && !reduced) {
  const grid = $('#grid');
  grid.addEventListener('pointermove', (e) => {
    const c = e.target.closest('.dish'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `rotateY(${(x - 0.5) * 7}deg) rotateX(${(0.5 - y) * 7}deg) translateZ(6px)`;
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
  });
  grid.addEventListener('pointerout', (e) => { const c = e.target.closest('.dish'); if (c) c.style.transform = ''; });
}

/* ---------- booking docket ---------- */
const dayLabels = (() => {
  const out = [], names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 0; i < 5; i++) { const d = new Date(); d.setDate(d.getDate() + i); out.push(i === 0 ? 'Today' : `${names[d.getDay()]} ${d.getDate()}`); }
  return out;
})();
function chips(el, items, key) {
  el.innerHTML = items.map((t, i) => `<button type="button" aria-pressed="${state[key] === i}" data-i="${i}">${t}</button>`).join('');
}
chips($('#days'), dayLabels, 'day'); chips($('#times'), slots, 'time');
for (const [id, key] of [['#days', 'day'], ['#times', 'time']]) {
  $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; state[key] = +b.dataset.i; $$('button', $(id)).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#sent').textContent = ''; });
}
const gN = $('#g-n');
function guests(d) { state.guests = Math.max(1, Math.min(12, state.guests + d)); gN.textContent = state.guests; gN.classList.remove('bump'); void gN.offsetWidth; gN.classList.add('bump'); $('#sent').textContent = ''; }
$('#g-minus').addEventListener('click', () => guests(-1)); $('#g-plus').addEventListener('click', () => guests(1));
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#f-name'), wa = $('#f-wa'), out = $('#sent');
  const okN = name.value.trim().length > 1, okW = wa.value.replace(/\D/g, '').length >= 10;
  name.classList.toggle('bad', !okN); wa.classList.toggle('bad', !okW);
  out.classList.remove('show'); void out.offsetWidth; out.classList.add('show');
  if (!okN || !okW) { out.textContent = !okN ? 'ADD A NAME FOR THE DOCKET.' : 'ADD A 10 DIGIT WHATSAPP NUMBER.'; return; }
  out.textContent = `DOCKET: TABLE FOR ${state.guests}, ${dayLabels[state.day].toUpperCase()} AT ${slots[state.time]}. THIS IS A DEMO, SO NOTHING WAS SENT.`;
  const f = $('#form'); f.classList.remove('printed'); void f.offsetWidth; f.classList.add('printed');
});

renderHeat(false); renderTabs(); renderMenu();
