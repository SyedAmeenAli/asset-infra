import { TRADES, CHOICES, SHEET, CONTACT, FEE, priceBill, inr } from './data.js';
import { planSVG, elevationSVG, sectionSVG, roomList } from './drawings.js';
import { ROOMS, measure, fmt, fmtArea, W, D, SQFT } from './plan.js';
import { roll, wipe, still, startMotion } from './motion.js';
const $ = s => document.querySelector(s);
const num = n => n.toLocaleString('en-IN');

/* ---------- seven stages: the photo follows the text you are reading ---------- */
if ($('#stList')) (() => {
  const bill = priceBill(7000), rows = [...$('#stList').children], pics = [...$('#stPhoto').children]; let cur = -1, sum = 0;
  rows.forEach((li, i) => { li.querySelector('b').textContent = inr(bill.trades[i].total); });
  const show = n => { if (n === cur) return; const first = cur < 0; cur = n;
    rows.forEach((li, i) => li.classList.toggle('on', i === n));
    pics.forEach((p, i) => { p.loading = Math.abs(i - n) < 2 ? 'eager' : p.loading; p.classList.toggle('on', i <= n); });
    const to = bill.trades.slice(0, n + 1).reduce((s, t) => s + t.total, 0); first ? $('#stSum').textContent = inr(to) : roll($('#stSum'), sum, to, inr); sum = to; };
  const pick = () => { const small = innerWidth <= 1080, y = innerHeight * (small ? .72 : .5); let n = 0; rows.forEach((li, i) => { if (li.getBoundingClientRect().top < y) n = i; }); show(n); };
  addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
})();

/* ---------- bill of quantities ---------- */
if ($('#trades')) (() => {
  const picks = { brick: 0, floor: 0, window: 0, paint: 0 }, area = $('#area');
  $('#picks').innerHTML = Object.entries(CHOICES).map(([k, c]) => `<fieldset><legend>${c.label}</legend><div class="opts">${c.options.map((o, i) => `<label><input type="radio" name="${k}" value="${i}"${i ? '' : ' checked'}><span>${o.name}</span></label>`).join('')}</div></fieldset>`).join('');
  $('#trades').innerHTML = TRADES.map((t, i) => `<details${i === 3 ? ' open' : ''}><summary><span>${t.name}</span><span class="n"></span></summary><table><thead><tr><th scope="col">Item</th><th scope="col" class="n">Quantity</th><th scope="col">Unit</th><th scope="col" class="n">Rate</th><th scope="col" class="n">Amount</th></tr></thead><tbody></tbody></table></details>`).join('');
  const det = [...$('#trades').children]; let prev = null;
  const draw = changed => {
    const a = +area.value, b = priceBill(a, picks);
    $('#areaOut').textContent = `${num(a)} sq ft`; $('#sheetSub').textContent = `${num(b.trades.flatMap(t => t.items).length)} lines for a ${num(a)} sq ft house`;
    b.trades.forEach((t, i) => {
      det[i].querySelector('summary .n').textContent = inr(t.total);
      det[i].querySelector('tbody').innerHTML = t.items.map((it, j) => { const q = num(it.qty), hit = changed && TRADES[i].items[j].pick === changed;
        return `<tr${hit ? ' class="hit"' : ''}><td>${it.d}</td><td class="n qty">${q}</td><td class="unit">${it.u}</td><td class="n rate" data-q="${q} ${it.u}">${inr(it.rate).replace(/^₹.*/, '₹' + num(it.rate))}</td><td class="n amt">${inr(it.amount)}</td></tr>`; }).join('');
      if (changed && t.items.some((_, j) => TRADES[i].items[j].pick === changed)) det[i].open = true;
    });
    const now = [b.total, b.total / a, b.fee], dd = $('#totals').querySelectorAll('dd');
    if (!prev) $('#totals').innerHTML = ['Total before our fee', 'Per sq ft', `Supervision at ${FEE * 100}%`].map((t, i) => `<div><dt>${t}</dt><dd>${inr(now[i])}</dd></div>`).join('');
    else dd.forEach((e, i) => roll(e, prev[i], now[i], inr, .5));
    prev = now;
  };
  area.addEventListener('input', () => draw());
  $('#picks').addEventListener('change', e => { picks[e.target.name] = +e.target.value; draw(e.target.name); });
  $('#controls').addEventListener('submit', e => e.preventDefault()); draw();
})();

/* ---------- one line of the bill, taken apart ---------- */
if ($('#lnAmt')) (() => {
  const at = b => priceBill(2400, { brick: b }).trades[3].items[0], a = at(0); let was = a.amount;
  $('#lineCount').textContent = TRADES.flatMap(t => t.items).length;
  $('.swap').addEventListener('change', e => { const i = +e.target.value, n = at(i), o = at(1 - i), diff = Math.abs(n.amount - o.amount);
    $('#lnWhat').textContent = n.d; $('#lnRate').textContent = '₹' + n.rate.toFixed(2); roll($('#lnAmt'), was, n.amount, inr, .7); was = n.amount;
    $('#lnSay').textContent = n.amount < o.amount ? `That takes ${inr(diff)} off this line. You decide if it is worth it.` : `Clay costs ${inr(diff)} more on this line. You decide if it is worth it.`; });
  $('#lnWhat').textContent = a.d; $('#lnQty').textContent = num(a.qty); $('#lnRate').textContent = '₹' + a.rate.toFixed(2); $('#lnAmt').textContent = inr(a.amount);

  // the comparison uses the same 2,400 sq ft bill, so the figures always agree with it
  const t = priceBill(2400).trades, steel = t[1].items[4].qty + t[2].items[1].qty, floor = t[5].items[0], marble = priceBill(2400, { floor: 3 }).trades[5].items[0];
  const rows = [['Which brick?', '“Good quality.”', `${a.d}, ${num(a.qty)} of them`], ['How much steel?', '“It is included.”', `${num(steel)} kg, at ₹${t[2].items[1].rate} a kg`], ['What is on the floor?', '“Standard tiles.”', `Vitrified tile, ${num(floor.qty)} sq ft, at ₹${floor.rate}`], ['What if I want marble?', '“We will see.”', `${inr(marble.amount - floor.amount)} more, known before you decide`], ['Where did the money go?', '“On the house.”', 'Three sheets, every week']];
  const cell = (tag, text) => { const e = document.createElement(tag); if (tag === 'th') e.scope = 'row'; e.textContent = text; return e; };
  $('#ways').append(...rows.map(r => { const tr = document.createElement('tr'); tr.append(cell('th', r[0]), cell('td', r[1]), cell('td', r[2])); return tr; }));
})();

/* ---------- fee against manufacturer discount, on the real sheet's totals ---------- */
if ($('#feeFig')) (() => {
  const spent = SHEET.material + SHEET.subs, fee = Math.round(spent * FEE), d = $('#disc');
  const top = SHEET.material * .2;
  const draw = () => {
    const p = +d.value, save = Math.round(SHEET.material * p / 100), net = fee - save;
    d.setAttribute('aria-valuetext', `${p} percent`);
    $('#feeFig').innerHTML = `<div class="row"><div class="lab"><span>Supervision fee, ${FEE * 100}% of ${inr(spent)}</span><b>${inr(fee)}</b></div><div class="bar"><i style="width:${fee / top * 100}%;background:#D3743A"></i></div></div>
    <div class="row"><div class="lab"><span>Your discount, ${p}% of ${inr(SHEET.material)} in materials</span><b>${inr(save)}</b></div><div class="bar"><i style="width:${save / top * 100}%;background:#fff"></i></div></div>
    <div class="net"><strong>${inr(Math.max(0, net))}</strong><p>${net > 0 ? 'is what supervision really costs you after the discount.' : `The fee is fully covered, and you are ${inr(-net)} better off.`}</p></div>`;
  };
  d.addEventListener('input', draw); draw();
})();

/* ---------- weekly accounts ---------- */
if ($('#p0')) (() => {
  const spent = SHEET.material + SHEET.subs, fee = Math.round(spent * FEE);
  const r = (a, b, c = '') => `<tr${c}><td>${a}</td><td class="n">${b}</td></tr>`;
  $('#p0').innerHTML = `<div class="bal"><div><h3>Your money</h3><table><tbody>${r('Received from you', inr(SHEET.received))}${r('Materials bought', '− ' + inr(SHEET.material))}${r('Contractors paid', '− ' + inr(SHEET.subs))}</tbody><tfoot>${r('Balance in hand', inr(SHEET.received - spent))}</tfoot></table></div>
  <div><h3>Our charge</h3><table><tbody>${r('Contractors', inr(SHEET.subs))}${r('Materials', inr(SHEET.material))}${r('Total spent', inr(spent))}</tbody><tfoot>${r('Engineering and supervision, 10%', inr(fee))}</tfoot></table></div></div>`;
  const M = [['12 June', 'Red clay bricks', '13,000 no.', 9, 117000], ['14 June', 'Cement', '320 bags', 385, 123200], ['19 June', 'Fe550 steel, 12 mm', '940 kg', 66, 62040], ['23 June', 'Robo sand', '22 tonnes', 850, 18700],
    ['28 June', 'River sand for plaster, with weighbridge charges', '30 tonnes', 1900, 57000, 1], ['28 June', 'Hold-fasts for door frames', '90 no.', 45, 4050, 1], ['1 July', 'Blue sheets to cover cement bags', '4 no.', 340, 1360, 1], ['1 July', 'Brooms and buckets', '6 no.', 73, 438, 1]];
  const S = [['10 June', 'Brick masonry, three floors', 'Masonry team', 120000], ['15 June', 'Door frames, advance', 'Carpenter', 52000], ['20 June', 'Conduits and switch boxes', 'Electrician', 35000], ['29 June', 'Masonry and plaster, part payment', 'Masonry team', 45000, 1], ['30 June', 'Drainage and water lines', 'Plumber', 48500, 1], ['2 July', 'Shifting and levelling aggregate', 'Site helpers', 9000, 1]];
  const tm = M.reduce((s, x) => s + x[4], 0), ts = S.reduce((s, x) => s + x[3], 0);
  console.assert(tm === SHEET.material && ts === SHEET.subs, 'sheet totals', tm, ts);
  const cls = x => x ? ' class="new"' : '';
  $('#p1').innerHTML = `<table><thead><tr><th scope="col">Date</th><th scope="col">Item</th><th scope="col" class="hide-s">Quantity</th><th scope="col" class="n hide-s">Rate</th><th scope="col" class="n">Amount</th></tr></thead><tbody>${M.map(m => `<tr${cls(m[5])}><td>${m[0].replace(' ', '&nbsp;')}</td><td>${m[1]}</td><td class="hide-s">${m[2]}</td><td class="n hide-s">${inr(m[3])}</td><td class="n">${inr(m[4])}</td></tr>`).join('')}</tbody><tfoot><tr><td></td><td>Total</td><td class="hide-s"></td><td class="hide-s"></td><td class="n">${inr(tm)}</td></tr></tfoot></table>`;
  $('#p2').innerHTML = `<table><thead><tr><th scope="col">Date</th><th scope="col">Work</th><th scope="col" class="hide-s">Paid to</th><th scope="col" class="n">Amount</th></tr></thead><tbody>${S.map(m => `<tr${cls(m[4])}><td>${m[0].replace(' ', '&nbsp;')}</td><td>${m[1]}</td><td class="hide-s">${m[2]}</td><td class="n">${inr(m[3])}</td></tr>`).join('')}</tbody><tfoot><tr><td></td><td>Total</td><td class="hide-s"></td><td class="n">${inr(ts)}</td></tr></tfoot></table>`;
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const pick = (i, focus) => tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#p' + k).hidden = !on; if (on && focus) t.focus(); });
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick((i + k + 3) % 3, true); } }); });
})();

/* ---------- message builder ---------- */
if ($('#ask')) (() => {
  const f = $('#ask'), msg = $('#msg'); let own = false;
  const val = id => $('#' + id).value.trim();
  const mail = () => { $('#mailto').href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Plan my build')}&body=${encodeURIComponent(msg.value)}`; };
  const write = () => {
    if (!own) { const k = val('kind'), p = val('plot'), fl = val('floors'), at = val('place'), lv = val('live');
      const what = k.charAt(0).toLowerCase() + k.slice(1);
      msg.value = [`Hello Asset Infra, I would like to talk about ${what}.`, p && `Plot size: ${p} sq yards`, fl && `Floors: ${fl}`, at && `Plot location: ${at}`, lv && `I live in: ${lv}`, 'Please tell me what you need to prepare a bill of quantities.'].filter(Boolean).join('\n'); }
    mail();
  };
  msg.addEventListener('input', () => { own = msg.value.trim() !== ''; mail(); });
  f.addEventListener('input', e => { if (e.target !== msg) write(); });
  f.addEventListener('submit', e => { e.preventDefault(); open(`https://wa.me/${CONTACT.phone}?text=${encodeURIComponent(msg.value)}`, '_blank', 'noopener'); });
  write();
})();

/* ---------- menu on small screens ---------- */
(() => {
  const b = $('#menuBtn'), set = on => { b.setAttribute('aria-expanded', on); b.firstChild.textContent = on ? 'Close' : 'Menu'; document.body.classList.toggle('menu-open', on); };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); b.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', () => set(false));
})();

/* ---------- architect's drawings ---------- */
if ($('#drawing')) (() => {
  let kind = 'plan', unit = 'ft', sel = null; const box = $('#drawing'), list = $('#rooms');
  const make = { plan: planSVG, elevation: elevationSVG, section: sectionSVG };
  const cap = { plan: () => `Typical floor, ${fmt(W, unit)} by ${fmt(D, unit)}, ${fmtArea(W * D, unit)}. Room sizes are measured between finished walls.`, elevation: () => `Front elevation from the street. Each floor is ${fmt(3, unit)} high.`, section: () => `Cut through the living rooms, stairs and footings. Solid parts are concrete and brick.` };
  const mark = () => { document.querySelectorAll('[data-room]').forEach(e => { const on = e.dataset.room === sel; e.classList.toggle('on', on); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', on); });
    const r = ROOMS.find(x => x.id === sel); $('#roomNote').textContent = r ? `${r.name}: ${r.note.charAt(0).toLowerCase() + r.note.slice(1)}.` : 'Choose a room to find it on the plan.'; };
  const draw = (ink = false) => { box.className = kind; box.innerHTML = make[kind](unit); if (ink) wipe(box); $('#drawCap').textContent = cap[kind](); list.innerHTML = roomList(unit); mark(); };
  const press = (attr, v) => document.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === v));
  $('.tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ink = !!b.dataset.draw; if (ink) { kind = b.dataset.draw; press('draw', kind); } else { unit = b.dataset.unit; press('unit', unit); } draw(ink); });
  const pick = (id, fromList) => { sel = sel === id ? null : id; if (fromList && kind !== 'plan') { kind = 'plan'; press('draw', kind); draw(true); } else mark(); };
  list.addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b) { const id = b.dataset.room; pick(id, true); list.querySelector(`[data-room="${id}"]`).focus({ preventScroll: true }); } });
  box.addEventListener('click', e => { const g = e.target.closest('[data-room]'); if (g) pick(g.dataset.room); });
  draw(); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { wipe(box); o.disconnect(); } }, { threshold: .2 }).observe(box);
})();

/* ---------- anatomy ---------- */
if ($('#anPics')) (() => {
  const q = measure(), floor = priceBill(Math.round(q.floor * SQFT)).trades, line = (t, i) => floor[t].items[i], n = v => num(Math.round(v)), ft = v => n(v * 3.28084);
  const L = [
    ['Frame', 'Columns, slab, stairs and the steel left standing for the next floor.', `${n(line(2, 0).qty)} cu m of concrete and ${n(line(2, 1).qty)} kg of steel, beams included`],
    ['Brick walls', 'Thick walls outside, thinner ones between rooms, with a gap left for every door and window.', `About ${n(Math.round(q.bricks / 100) * 100)} bricks`],
    ['Pipes and wires', 'Orange is electrical, blue is water, white is drainage. All of it is covered in the next step.', `${ft(q.wire)} ft of main conduit, ${ft(q.water + q.drain)} ft of pipe`],
    ['Plaster and paint', 'Two faces of every wall and the ceiling are plastered, then painted.', `${n(q.plaster * SQFT)} sq ft of plaster`],
    ['Floors and fittings', 'Tiles, doors, windows and furniture: the part you see and choose.', `${n(q.tiles * SQFT)} sq ft of flooring, ${q.doors} doors, ${q.windows} windows`],
  ];
  const ul = $('#layers'), pics = [...$('#anPics').children], box = $('#anPics'), spin = $('#spin'), N = 24, LAST = L.length - 1;
  ul.innerHTML = L.map((l, i) => `<li><button type="button" aria-expanded="false" aria-controls="l${i}" data-layer="${i}">${l[0]}</button><div id="l${i}" hidden><p>${l[1]}</p><p class="qty">${l[2]}</p></div></li>`).join('');
  let cur = LAST, near = false, frames = null, at = 0;
  const show = n => { cur = n;
    [...ul.children].forEach((li, i) => { li.firstChild.setAttribute('aria-expanded', i === n); li.lastChild.hidden = i !== n; });
    pics.forEach((p, i) => { p.classList.toggle('on', i === n); p.classList.toggle('past', i > n); i === n ? p.removeAttribute('aria-hidden') : p.setAttribute('aria-hidden', 'true'); });
    $('#turn').classList.toggle('off', n !== LAST); spin.disabled = n !== LAST; box.classList.toggle('turns', n === LAST);
  };
  // the finished floor turns through 24 renders, loaded when the section comes near
  const load = () => { frames ||= Array.from({ length: N }, (_, i) => { const im = new Image(); im.src = `assets/floor/turn-${String(i).padStart(2, '0')}.webp`; return im; }); };
  const turn = v => { load(); at = ((Math.round(v) % N) + N) % N; const f = frames[at], go = () => { if (frames[at] === f) pics[LAST].src = f.src; }; f.complete ? go() : f.addEventListener('load', go, { once: true }); spin.value = at; spin.setAttribute('aria-valuetext', `${at * 15} degrees`); };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { pics.forEach(p => { p.loading = 'eager'; }); load(); o.disconnect(); } }, { rootMargin: '300px' }).observe(box);
  ul.addEventListener('click', e => { const b = e.target.closest('[data-layer]'); if (b) show(+b.dataset.layer); });
  spin.addEventListener('input', () => turn(+spin.value));
  let x0 = null, a0 = 0;
  box.addEventListener('pointerdown', e => { if (cur !== LAST) return; x0 = e.clientX; a0 = at; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (x0 !== null) turn(a0 + (x0 - e.clientX) / Math.max(14, box.clientWidth / 30)); });
  for (const t of ['pointerup', 'pointercancel']) box.addEventListener(t, () => { x0 = null; });
  box.addEventListener('dragstart', e => e.preventDefault());
  let held = still; const hold = () => { held = true; };
  spin.addEventListener('input', hold); box.addEventListener('pointerdown', hold);
  addEventListener('scroll', () => { if (held || cur !== LAST || !frames) return; const r = box.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height); if (p > .15 && p < 1) turn(Math.max(0, p - .35) * 14); }, { passive: true });
  show(LAST);
})();


/* ---------- small live pieces on other pages ---------- */
document.querySelectorAll('[data-mini]').forEach(e => { const k = e.dataset.mini; e.innerHTML = `<div class="${k}">${(k === 'plan' ? planSVG : elevationSVG)('ft')}</div>`; e.querySelectorAll('[tabindex]').forEach(x => x.removeAttribute('tabindex')); new IntersectionObserver(([v], o) => { if (v.isIntersecting) { wipe(e, k === 'plan' ? 1.6 : 2.6); o.disconnect(); } }, { threshold: .25 }).observe(e); });
if ($('#miniBill')) (() => { const b = priceBill(7000); $('#miniBill').innerHTML = b.trades.map(t => `<li><span>${t.name}</span><b>${inr(t.total)}</b></li>`).join('') + `<li class="sum"><span>Total</span><b>${inr(b.total)}</b></li>`; })();
if ($('#voices')) (() => { const q = [...document.querySelectorAll('.v-stage blockquote')], n = [...document.querySelectorAll('.v-names button')];
  const show = k => { q.forEach((e, i) => { e.classList.toggle('on', i === k); e.toggleAttribute('inert', i !== k); }); n.forEach((e, i) => e.setAttribute('aria-pressed', i === k)); };
  n.forEach((e, i) => e.addEventListener('click', () => show(i))); show(0); })();

const run = priceBill(7000).trades.map(t => t.total);
startMotion({ run, inr });
