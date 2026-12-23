// Everything that moves. Visitors who ask their device for less motion get the finished state straight away.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* a figure that counts to its new value */
export function roll(el, from, to, fmt, d = .8) {
  if (el._t) { from = el._v; el._t.kill(); }
  if (still) { el.textContent = fmt(to); return; }
  const o = { v: from }; el._v = from;
  el._t = gsap.to(o, { v: to, duration: d, ease: 'power3.out', onUpdate() { el._v = o.v; el.textContent = fmt(o.v); }, onComplete() { el.textContent = fmt(to); el._t = null; } });
}

/* a drawing that draws itself: lines first, then solid walls, then the lettering */
export function wipe(box, d = 1.3) {
  if (still) return; const svg = $('svg', box); if (!svg) return; const k = svg.getScreenCTM()?.a || 1;
  const lines = $$('path,line,rect,polyline', svg).filter(e => !e.closest('defs') && !e.matches('.fill,.wall,.cut,.col,.soil') && e.getTotalLength), solid = $$('.wall,.cut,.col,.soil', svg), text = $$('text', svg);
  lines.forEach(e => { const L = Math.max(2, e.getTotalLength() * k * 1.02); e.style.strokeDasharray = L; e.style.strokeDashoffset = L; });
  gsap.timeline({ onComplete() { lines.forEach(e => { e.style.strokeDasharray = e.style.strokeDashoffset = ''; }); } })
    .to(lines, { strokeDashoffset: 0, duration: d * .7, ease: 'power2.inOut', stagger: { amount: d * .6 } }, 0)
    .fromTo(solid, { opacity: 0 }, { opacity: 1, duration: .25, stagger: { amount: d * .7 }, clearProps: 'opacity' }, 0)
    .fromTo(text, { opacity: 0 }, { opacity: 1, duration: .3, stagger: { amount: d * .5 }, clearProps: 'opacity' }, d * .55);
}

/* ---------- a strip of renders, drawn on a canvas ---------- */
const COUNT = 96, name = i => String(i).padStart(3, '0');
class Strip {
  constructor(canvas, focus) { this.c = canvas; this.x = canvas.getContext('2d'); this.focus = focus; this.im = []; this.bm = new Map(); this.at = -1; this.want = 0; this.size(); addEventListener('resize', () => { this.size(); this.at = -1; this.draw(this.want); }); }
  get dir() { return this._d ||= small() ? 'assets/film/s/' : 'assets/film/l/'; }
  size() { const r = this.c.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.5); this.c.width = Math.round(r.width * q); this.c.height = Math.round(r.height * q); }
  load(i) { return this.im[i] ||= Object.assign(new Image(), { decoding: 'async', src: this.dir + name(i) + '.webp', onload: () => { if (Math.abs(i - this.want) < 9) { this.at = -1; this.draw(this.want); } } }); }
  // widely spaced frames first, so a fast scroll always has something close to show
  all() { if (this.started) return; this.started = true; const lite = navigator.connection?.saveData, order = []; for (const s of lite ? [8, 4] : [8, 4, 2, 1]) for (let i = 0; i < COUNT; i += s) if (!order.includes(i)) order.push(i); order.push(COUNT - 1); let k = 0; const more = () => { if (k >= order.length) return; const im = this.load(order[k++]); im.complete ? more() : (im.addEventListener('load', more, { once: true }), im.addEventListener('error', more, { once: true })); }; for (let n = 0; n < 6; n++) more(); }
  ready(i) { const m = this.im[i]; return m && m.complete && m.naturalWidth; }
  near(i) { for (let d = 0; d < COUNT; d++) { if (this.ready(i - d)) return i - d; if (this.ready(i + d)) return i + d; } return -1; }
  // decode a few frames around the current one ahead of time
  warm(i) { if (!self.createImageBitmap) return; for (let d = -5; d <= 5; d++) { const j = i + d; if (this.ready(j) && !this.bm.has(j)) { this.bm.set(j, null); createImageBitmap(this.im[j]).then(b => this.bm.set(j, b)).catch(() => {}); } } for (const [j, b] of this.bm) if (b && Math.abs(j - i) > 9) { b.close(); this.bm.delete(j); } }
  draw(f) { this.want = f; const i = this.near(clamp(Math.round(f), 0, COUNT - 1)); if (i < 0 || i === this.at) return; this.at = i; const m = this.bm.get(i) || this.im[i], w = this.im[i].naturalWidth, h = this.im[i].naturalHeight, W = this.c.width, H = this.c.height, { fx, fy, fit } = this.focus(), s = Math.max(W / w, H / h) * (fit || 1);
    this.x.clearRect(0, 0, W, H); this.x.drawImage(m, clamp(W / 2 - w * s * fx, Math.min(0, W - w * s), 0), (H - h * s) * fy, w * s, h * s); this.warm(i); }
}

/* ---------- moving between pages: six slabs slide in, the mark stacks, the next page opens ---------- */
const TONE = { 'index.html': '#2F78BE', 'services.html': '#12343B', 'process.html': '#2F78BE', 'drawings.html': '#12343B', 'bill.html': '#C21C55', 'accounts.html': '#FFE94A', 'about.html': '#0B1B33', 'contact.html': '#A84A18' };
function pages() {
  const root = document.documentElement, box = $('.slabs'), bars = $$('i', box), mark = $$('svg path', box), here = location.pathname.split('/').pop() || 'index.html';
  const open = () => { gsap.timeline({ onComplete() { root.classList.remove('arriving'); gsap.set(box, { visibility: 'hidden' }); } }).set(box, { visibility: 'visible' }).to($('svg', box), { opacity: 0, duration: .2 }, .05).to(bars, { xPercent: i => i % 2 ? -101 : 101, duration: .6, ease: 'power3.inOut', stagger: { each: .045, from: 'end' } }, .1); };
  const tone = f => { box.style.setProperty('--slab', TONE[f] || '#12343B'); box.classList.toggle('pale', f === 'bill.html' || f === 'contact.html'); }; tone(here);
  if (root.classList.contains('arriving')) { try { sessionStorage.removeItem('slab'); } catch (e) {} gsap.set(bars, { xPercent: 0 }); open(); }
  if (still) return;
  let going = false;
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || going || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return; const h = a.getAttribute('href'), m = h.match(/^([\w-]+\.html)(#.*)?$/); if (!m || m[1] === here && m[2]) return; e.preventDefault(); if (m[1] === here) { lenis ? lenis.scrollTo(0) : scrollTo(0, 0); return; }
    going = true; try { sessionStorage.slab = 1; } catch (x) {} tone(m[1]);
    gsap.timeline({ onComplete() { location.href = h; } }).set(box, { visibility: 'visible' }).set($('svg', box), { opacity: 1 }).fromTo(bars, { xPercent: i => i % 2 ? 101 : -101 }, { xPercent: 0, duration: .5, ease: 'power3.inOut', stagger: { each: .04, from: 'end' } }, 0).fromTo(mark, { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: .22, ease: 'power2.in', stagger: i => (5 - i % 6) * .045 }, .22); });
  // coming back with the browser's Back button
  addEventListener('pageshow', e => { if (e.persisted) { going = false; root.classList.remove('arriving'); gsap.set(box, { visibility: 'hidden' }); } });
}

let lenis = null;
function smooth() {
  if (still || matchMedia('(pointer: coarse)').matches) return;
  lenis = new Lenis({ lerp: .12, anchors: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}

/* the bar steps aside while you read down and returns when you scroll up */
function bar() {
  const top = $('#top'); let last = 0, acc = 0;
  const f = () => { const y = scrollY, d = y - last; last = y; acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; top.classList.toggle('solid', y > innerHeight * .12); if (acc > 60 && y > innerHeight * .6) top.classList.add('away-up'); if (acc < -30 || y < innerHeight * .6) top.classList.remove('away-up'); };
  addEventListener('scroll', f, { passive: true }); top.addEventListener('focusin', () => top.classList.remove('away-up')); f();
}

/* headings are set line by line; each line rises and widens to its full width */
function split(el) {
  const label = el.textContent.trim(), words = label.split(/\s+/); el.innerHTML = words.map(w => `<span>${w}</span>`).join(' ');
  const lines = []; let y = null; $$('span', el).forEach(s => { if (y === null || Math.abs(s.offsetTop - y) > 6) { lines.push([]); y = s.offsetTop; } lines.at(-1).push(s.textContent); });
  el.setAttribute('aria-label', label); el.innerHTML = lines.map(l => `<span class="ln" aria-hidden="true"><span>${l.join(' ')}</span></span>`).join(''); return $$('.ln>span', el);
}
function headings() {
  const wide = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wide')) || 115;
  $$('[data-wide]').forEach(el => { const t = el.textContent; let L = split(el), w = innerWidth;
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.fromTo(L, { yPercent: 108 }, { yPercent: 0, duration: .9, ease: 'power4.out', stagger: .08 }) }); gsap.set(L, { yPercent: 108 });
    gsap.fromTo(el, { '--w': 78 }, { '--w': wide(), ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 38%', scrub: .4 } });
    addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; el.textContent = t; el.style.removeProperty('--w'); }); });
  const h = $('[data-hero]'); if (h && !h.classList.contains('giant')) { const L = split(h); gsap.fromTo(L, { yPercent: 108 }, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: .1, delay: .35 }); gsap.fromTo(h, { '--w': 78 }, { '--w': wide(), duration: 1.5, ease: 'power3.out', delay: .4 }); }
}

/* a sentence that lights up at reading pace */
function light() { $$('[data-light]').forEach(p => { const t = p.textContent.trim(); p.setAttribute('aria-label', t); p.innerHTML = t.split(/\s+/).map(w => `<span aria-hidden="true">${w}</span>`).join(' '); gsap.fromTo($$('span', p), { opacity: .16 }, { opacity: 1, ease: 'none', stagger: .5, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: .3 } }); }); }

/* pictures open upward like a shutter and drift inside their frame */
function shutters() { $$('[data-shutter]').forEach(f => { const im = $('img', f); gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut', scrollTrigger: { trigger: f.parentNode, start: 'top 72%', once: true } }); gsap.fromTo(im, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); }); }

/* ---------- the opening: a time-lapse of the build, then the finished house in front of the type ---------- */
function hero() {
  const box = $('.hero, .ph-cut'); if (!box) return; const type = $$('.giant span', box), pic = $('.hero-pic', box), img = $('img', pic), card = $('.hero-card', box);
  gsap.fromTo(type, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .09, delay: .2 });
  gsap.to($('.giant', box), { yPercent: 55, ease: 'none', scrollTrigger: { trigger: box, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to(pic, { scale: 1.07, transformOrigin: '60% 100%', ease: 'none', scrollTrigger: { trigger: box, start: 'top top', end: 'bottom top', scrub: true } });
  if (matchMedia('(hover:hover)').matches) { const tx = gsap.quickTo($('.giant', box), 'x', { duration: .9, ease: 'power3.out' }), px = gsap.quickTo(img, 'x', { duration: .9, ease: 'power3.out' }); box.addEventListener('pointermove', e => { const k = e.clientX / innerWidth - .5; tx(k * 34); px(k * -12); }); gsap.set([img, $('#heroFilm')].filter(Boolean), { scale: 1.02, transformOrigin: '50% 100%' }); }
  if (card && !small()) gsap.fromTo(card, { yPercent: 104 }, { yPercent: 0, duration: .9, ease: 'power4.out', delay: .9 });
  const cv = $('#heroFilm'); let seen = false; try { seen = sessionStorage.seen; sessionStorage.seen = 1; } catch (e) {}
  if (!cv || seen || scrollY > 80) { gsap.fromTo(pic, { yPercent: 9, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power4.out', delay: .25 }); return; }
  // the phone frames are a 7:9 cut centred on the building; a wider box needs the full frames to match the still
  const wideBox = small() && cv.clientWidth / cv.clientHeight > 7 / 9, s = new Strip(cv, () => ({ fx: wideBox ? .595 : .5, fy: 1 })), pick = []; if (wideBox) s._d = 'assets/film/l/'; for (let i = 0; i < COUNT; i += 4) pick.push(i); pick.push(COUNT - 1);
  gsap.set(img, { opacity: 0 }); let done = false; const end = () => { if (done) return; done = true; gsap.to(img, { opacity: 1, duration: .35 }); gsap.to(cv, { opacity: 0, duration: .35, delay: .3 }); };
  const play = () => { if (done) return; const o = { f: 0 }; gsap.to(o, { f: COUNT - 1, duration: 3, ease: 'power1.inOut', onUpdate: () => s.draw(Math.round(o.f / 4) * 4), onComplete: end }); };
  const wait = Promise.all(pick.map(i => { const m = s.load(i); return m.complete ? 0 : new Promise(r => { m.addEventListener('load', r, { once: true }); m.addEventListener('error', r, { once: true }); }); }));
  Promise.race([wait.then(() => 1), new Promise(r => setTimeout(() => r(0), 3500))]).then(ok => ok && scrollY < innerHeight * .5 ? play() : end());
}

/* ---------- the build, driven by scrolling ---------- */
const STAGES = [['It starts as chalk', 'White lines on red soil. Your plan is drawn, counted and agreed before anyone digs.', .05], ['Then it gets buried', 'The whole house stands on this, so you see it on WhatsApp before the soil goes back.', .2], ['The bones go up', 'Tie the steel, pour the slab, climb. Six times over.', .36], ['Your brick, your call', 'Clay or fly ash, chosen with the price of both in front of you.', .5], ['What the walls hide', 'Pipes, wires and drains go in, then plaster closes over them.', .62], ['Now it looks like you', 'Your tiles, your doors, your windows. The discount is yours too.', .77], ['Paint, then the keys', 'The last line of the bill is filled in. You have read every one before it.', 1]];
function film({ run, inr }) {
  const sec = $('#film'); if (!sec) return; const s = new Strip($('#film-canvas'), () => small() ? { fx: .5, fy: 1 } : { fx: .5, fy: 1 }), T = $('#filmTitle'), X = $('#filmText'), sum = $('#filmSum'), fill = $('.film-bar i'); let cur = 0;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { s.size(); s.all(); s.draw(s.want); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(sec);
  const set = p => { const u = clamp(p / .94), n = STAGES.findIndex(x => u <= x[2]), a = n ? STAGES[n - 1][2] : 0, before = run.slice(0, n).reduce((q, v) => q + v, 0); s.draw(u * (COUNT - 1)); fill.style.transform = `scaleX(${u})`; sum.textContent = inr(before + run[n] * clamp((u - a) / (STAGES[n][2] - a)));
    if (n !== cur) { cur = n; if (still) { T.textContent = STAGES[n][0]; X.textContent = STAGES[n][1]; return; } gsap.killTweensOf([T, X]); gsap.timeline().to([T, X], { opacity: 0, y: -10, duration: .12 }).add(() => { T.textContent = STAGES[n][0]; X.textContent = STAGES[n][1]; }).fromTo([T, X], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .35, ease: 'power3.out', stagger: .05 }); } };
  const o = { p: 0 }; if (still) { s.all(); set(1); return; }
  gsap.to(o, { p: 1, ease: 'none', onUpdate: () => set(o.p), scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .35 } }); set(0);
}

/* 1000%: ten promises, each worth 100, stacked like slabs while the number climbs */
function thousand() {
  const sec = $('#thousand'); if (!sec) return; sec.classList.add('run');
  const li = $$('#kList li'), num = $('#kNum'), T = $('#kTitle'), X = $('#kText'); let cur = -1;
  const words = n => n > 10 ? ['That is 1000% work', 'Ten promises, each one kept in full. It is how we would want our own house built.'] : [$('b', li[n - 1]).textContent, $('p', li[n - 1]).textContent];
  const show = n => { if (n === cur) return; const from = Math.max(0, Math.min(cur, 10)) * 100, to = Math.min(n, 10) * 100, first = cur < 0; cur = n;
    li.forEach((e, i) => { e.classList.toggle('on', i < n); e.classList.toggle('now', i === n - 1); }); sec.classList.toggle('full', n > 10);
    const [a, b] = words(n); if (first) num.textContent = to + '%'; else if (from !== to) roll(num, from, to, v => Math.round(v) + '%', .55);
    T.textContent = a; X.textContent = b; gsap.fromTo([T, X], { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .4, ease: 'power3.out', stagger: .05, overwrite: true }); };
  const o = { p: 0 }; gsap.to(o, { p: 1, ease: 'none', onUpdate: () => show(Math.min(11, Math.floor(o.p * 11.6) + 1)), scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .2 } }); show(1);
}

/* bill page: a 10 ft wall, counted. 9.29 sq m x 0.229 m thick = 2.12 cu m, at about 500 bricks a cubic metre with mortar */
function wall() {
  const sec = $('#wall'); if (!sec) return; const N = 1060, COLS = 20, ROWS = 53, RATE = 9.5, c = $('#wallCanvas'), x = c.getContext('2d'), T = $('#wTitle'), X = $('#wText'), num = $('#wNum'), unit = $('#wUnit');
  const tone = Array.from({ length: N }, (_, i) => { const r = Math.abs(Math.sin(i * 127.1 + 11.7) * 43758.5) % 1; return `hsl(${13 + r * 9} ${52 + r * 14}% ${40 + r * 17}%)`; }); let W, H, k = 0;
  const draw = v => { k = v; x.clearRect(0, 0, W, H); const w = W / COLS, h = H / ROWS, g = Math.max(.6, h * .13);
    for (let i = 0; i < Math.min(N, Math.ceil(v) + (v > 0 && v < N ? 26 : 0)); i++) { const r = i / COLS | 0, q = i % COLS, late = clamp((i - v) / 26), y = H - (r + 1) * h - late * late * H * .3, X0 = (r % 2 ? q - .5 : q) * w; x.globalAlpha = 1 - late; x.fillStyle = tone[i]; x.fillRect(X0 + g / 2, y + g / 2, w - g, h - g); if (r % 2 && q === 0) x.fillRect(W - w / 2 + g / 2, y + g / 2, w / 2, h - g); } x.globalAlpha = 1; };
  const size = () => { const b = c.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2); W = c.width = Math.round(b.width * q); H = c.height = Math.round(b.height * q); draw(k); };
  const TXT = [['Take one wall', 'Ten feet by ten feet, nine inches thick. How many bricks is that?'], ['Count it', 'Front, back and the mortar between. No guessing, no “should be enough”.'], ['Price it', 'At ₹9.50 a brick, that is the cost of this wall, before the sand, the cement and the mason.'], ['Now do the rest', 'Every wall, floor, pipe, wire and door in the house, counted the same way. That is a bill of quantities.']]; let cur = 0;
  const set = p => { const n = p < .1 ? 0 : p < .58 ? 1 : p < .8 ? 2 : 3, b = Math.round(N * clamp((p - .1) / .46)); draw(N * clamp((p - .1) / .46));
    if (n < 2) { num.textContent = b.toLocaleString('en-IN'); unit.textContent = 'bricks'; } else { num.textContent = '₹' + Math.round(N * RATE * clamp((p - .58) / .12)).toLocaleString('en-IN'); unit.textContent = 'of bricks'; }
    if (n !== cur) { cur = n; T.textContent = TXT[n][0]; X.textContent = TXT[n][1]; if (!still) gsap.fromTo([T, X], { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .4, ease: 'power3.out', stagger: .05, overwrite: true }); } };
  addEventListener('resize', size);
  if (still) { size(); set(1); return; }
  sec.classList.add('run'); size(); const o = { p: 0 }; gsap.to(o, { p: 1, ease: 'none', onUpdate: () => set(o.p), scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .3 } }); set(0);
}

/* the services strip travels sideways on wide screens; on phones you swipe it */
function reel() {
  const sec = $('#reel'); if (!sec) return; const tr = $('.reel-track', sec);
  ScrollTrigger.matchMedia({ '(min-width: 1081px)': () => { const far = () => tr.scrollWidth - innerWidth; const go = gsap.to(tr, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: sec, pin: '.reel-pin', start: 'top top', end: () => '+=' + far(), scrub: .4, invalidateOnRefresh: true } });
    $$('.shot img', tr).forEach(im => gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: im.closest('.shot'), containerAnimation: go, start: 'left right', end: 'right left', scrub: true } })); } });
}

/* each promise slides over the last, like slabs being stacked */
function stack() { const P = $$('.pr'); P.slice(0, -1).forEach((p, i) => gsap.to($('.pr-in', p), { scale: .93, opacity: .35, ease: 'none', scrollTrigger: { trigger: P[i + 1], start: 'top bottom', end: 'top top', scrub: true } })); const m = $$('#miniBill li'); if (m.length) gsap.from(m, { xPercent: 12, opacity: 0, duration: .6, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '#miniBill', start: 'top 70%', once: true } }); const n = $$('.mini-acc .new'); if (n.length) gsap.fromTo(n, { '--hl': 0 }, { '--hl': 1, duration: .7, ease: 'power3.inOut', stagger: .15, scrollTrigger: { trigger: '.mini-acc', start: 'top 55%', once: true } }); }

/* day turns to evening and the lights come on */
function dusk() { const d = $('#dusk'); if (!d) return; gsap.timeline({ scrollTrigger: { trigger: d, start: 'top 20%', end: 'bottom bottom', scrub: .4 } }).fromTo('.dusk-night', { opacity: 0 }, { opacity: 1, duration: 1 }, .15).fromTo('.d-night', { opacity: 0 }, { opacity: 1, duration: .8 }, .25).fromTo('#dusk .giant span', { yPercent: 115 }, { yPercent: 0, duration: .5, stagger: .08, ease: 'power3.out' }, .3).fromTo('#dusk .hero-card', { yPercent: small() ? 0 : 104 }, { yPercent: 0, duration: .35, ease: 'power3.out' }, .75); }

/* bill page: the total rolls into place digit by digit */
function rollTotal() { const el = $('[data-roll]'); if (!el) return; el.innerHTML = '<span class="cur">₹</span>' + [...el.dataset.roll].map(c => /\d/.test(c) ? `<span class="dg"><i>${[...'0123456789'].map(n => `<b>${n}</b>`).join('')}</i></span>` : `<span>${c}</span>`).join(''); const D = $$('.dg i', el), N = [...el.dataset.roll].filter(c => /\d/.test(c)); const fit = () => D.forEach((d, i) => { d.parentNode.style.width = d.children[N[i]].offsetWidth + 'px'; }); if (still) fit(); else D.forEach((d, i) => gsap.fromTo(d.parentNode, { width: d.children[0].offsetWidth }, { width: d.children[N[i]].offsetWidth, duration: 1.6 + i * .12, ease: 'power4.inOut', delay: .3 })); addEventListener('resize', fit); D.forEach((d, i) => still ? gsap.set(d, { yPercent: -N[i] * 10 }) : gsap.fromTo(d, { yPercent: 0 }, { yPercent: -N[i] * 10, duration: 1.6 + i * .12, ease: 'power4.inOut', delay: .3 })); }

/* footer: the mark is laid slab by slab */
function foot() { const f = $('.foot-mark'); gsap.fromTo($('img', f), { yPercent: 62 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom bottom', scrub: .3 } }); }

/* on phones the building stands exactly on top of the card */
function seat() { const f = () => $$('.hero-card').forEach(c => c.parentNode.style.setProperty('--card', c.offsetHeight - 2 + 'px')); f(); addEventListener('resize', f); document.fonts.ready.then(f); }

export async function startMotion(data) {
  seat();
  pages(); smooth(); bar(); await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); rollTotal();
  if (still) { film(data); wall(); return; }
  thousand(); wall(); hero(); headings(); light(); film(data); stack(); reel(); shutters(); dusk(); foot();
  const p = $('.ph-img img'); if (p) { gsap.fromTo('.ph-img', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', delay: .1 }); gsap.fromTo(p, { scale: 1.2 }, { scale: 1.06, duration: 1.8, ease: 'power3.out', delay: .1 }); gsap.to(p, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.ph', start: 'top top', end: 'bottom top', scrub: true } }); }
  const a = $('.away-img img'); if (a) gsap.fromTo(a, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.away', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.means dl>div,.parts>div').forEach(d => gsap.fromTo(d, { '--ln': 0 }, { '--ln': 1, duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: d, start: 'top 85%', once: true } }));
  addEventListener('load', () => ScrollTrigger.refresh()); if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 60);
}
