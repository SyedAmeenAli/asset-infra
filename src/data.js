// Every number the site shows comes from this file. Change rates here, then run the build command in README.md.
// q = quantity per sq ft of built-up area. fix = a fixed quantity. kind: m = material, l = labour or service.

export const CONTACT = { phone: '918184947722', email: 'assetinfraatech@gmail.com' };
export const FEE = 0.10; // engineering and supervision charge, as on the sheet in the company film

export const CHOICES = {
  brick: { label: 'Bricks', options: [
    { name: 'Red clay brick', rate: 9.5 }, { name: 'Fly ash brick', rate: 6.5 } ] },
  floor: { label: 'Flooring', options: [
    { name: 'Vitrified tile', rate: 75 }, { name: 'Tandur stone', rate: 55 }, { name: 'Granite', rate: 130 }, { name: 'Indian marble', rate: 165 } ] },
  window: { label: 'Windows', options: [
    { name: 'uPVC', rate: 520 }, { name: 'Aluminium', rate: 390 }, { name: 'Teak', rate: 1150 } ] },
  paint: { label: 'Inside paint', options: [
    { name: 'Economy', rate: 11 }, { name: 'Premium', rate: 19 } ] },
};

export const TRADES = [
  { name: 'Plans and design', items: [
    { d: 'Architectural drawings, all floors', u: 'sq ft', q: 1, r: 18, kind: 'l' },
    { d: 'Structural design and bar schedules', u: 'sq ft', q: 1, r: 12, kind: 'l' },
    { d: 'Soil test', u: 'nos.', fix: 1, r: 18000, kind: 'l' },
    { d: 'Front elevation in 3D', u: 'nos.', fix: 1, r: 15000, kind: 'l' } ] },
  { name: 'Foundation', items: [
    { d: 'Excavation in soil and soft rock', u: 'cu m', q: .023, r: 380, kind: 'l' },
    { d: 'Anti-termite treatment', u: 'sq ft', q: .17, r: 9, kind: 'l' },
    { d: 'Plain concrete bed under footings', u: 'cu m', q: .0022, r: 5200, kind: 'm' },
    { d: 'M25 concrete for footings and plinth', u: 'cu m', q: .0062, r: 6200, kind: 'm' },
    { d: 'Fe550 steel for footings', u: 'kg', q: .45, r: 66, kind: 'm' },
    { d: 'Backfilling and compaction', u: 'cu m', q: .015, r: 260, kind: 'l' } ] },
  { name: 'Columns and slabs', items: [
    { d: 'M25 ready-mix concrete', u: 'cu m', q: .034, r: 6200, kind: 'm' },
    { d: 'Fe550 steel', u: 'kg', q: 3.5, r: 66, kind: 'm' },
    { d: 'Binding wire and cover blocks', u: 'kg', q: .04, r: 85, kind: 'm' },
    { d: 'Shuttering and centring', u: 'sq ft', q: 1, r: 92, kind: 'l' },
    { d: 'Bar bending and fixing', u: 'kg', q: 3.5, r: 9, kind: 'l' },
    { d: 'Casting, vibrating and curing', u: 'sq ft', q: 1, r: 28, kind: 'l' } ] },
  { name: 'Brickwork', items: [
    { d: 'Bricks', pick: 'brick', u: 'nos.', q: 12.4, kind: 'm' },
    { d: 'Cement for mortar', u: 'bags', q: .09, r: 385, kind: 'm' },
    { d: 'Robo sand', u: 'tonnes', q: .016, r: 850, kind: 'm' },
    { d: 'Lintels and sunshades', u: 'r ft', q: .12, r: 210, kind: 'm' },
    { d: 'Masons and helpers', u: 'sq ft', q: 1, r: 62, kind: 'l' } ] },
  { name: 'Plaster, plumbing, wiring', items: [
    { d: 'Cement for plaster', u: 'bags', q: .09, r: 385, kind: 'm' },
    { d: 'River sand, with weighbridge charges', u: 'tonnes', q: .018, r: 1900, kind: 'm' },
    { d: 'Plastering, inside and outside', u: 'sq ft', q: 1, r: 48, kind: 'l' },
    { d: 'Water and drainage pipes', u: 'sq ft', q: 1, r: 55, kind: 'm' },
    { d: 'Wiring, conduits and switches', u: 'sq ft', q: 1, r: 68, kind: 'm' },
    { d: 'Waterproofing for terrace and wet areas', u: 'sq ft', q: .25, r: 55, kind: 'm' },
    { d: 'Bathroom fittings', u: 'sets', q: .00112, r: 28000, kind: 'm' } ] },
  { name: 'Floors, doors, windows', items: [
    { d: 'Flooring', pick: 'floor', u: 'sq ft', q: .88, kind: 'm' },
    { d: 'Laying floors and skirting', u: 'sq ft', q: .88, r: 32, kind: 'l' },
    { d: 'Wall tiles for kitchen and bathrooms', u: 'sq ft', q: .35, r: 58, kind: 'm' },
    { d: 'Teak main door with frame', u: 'nos.', q: .00056, r: 42000, kind: 'm' },
    { d: 'Inside doors with frames', u: 'nos.', q: .0035, r: 9500, kind: 'm' },
    { d: 'Windows', pick: 'window', u: 'sq ft', q: .11, kind: 'm' },
    { d: 'Grills and balcony railings', u: 'r ft', q: .05, r: 650, kind: 'm' } ] },
  { name: 'Paint and handover', items: [
    { d: 'Putty and primer', u: 'sq ft', q: 2.6, r: 11, kind: 'm' },
    { d: 'Inside emulsion paint', pick: 'paint', u: 'sq ft', q: 2.6, kind: 'm' },
    { d: 'Outside weatherproof paint', u: 'sq ft', q: 1, r: 20, kind: 'm' },
    { d: 'False ceiling', u: 'sq ft', q: .3, r: 85, kind: 'm' },
    { d: 'Compound wall and gate', u: 'r ft', fix: 180, r: 1450, kind: 'm' },
    { d: 'Final cleaning and site clearance', u: 'job', fix: 1, r: 25000, kind: 'l' } ] },
];

export function priceItem(it, area, picks) {
  const opt = it.pick ? CHOICES[it.pick].options[picks[it.pick] || 0] : null;
  const raw = it.fix ?? it.q * area;
  const qty = raw < 20 ? Math.max(it.u === 'nos.' || it.u === 'sets' ? Math.round(raw) : Math.round(raw * 10) / 10, it.fix ? raw : (it.u === 'nos.' || it.u === 'sets' ? 1 : .1)) : Math.round(raw);
  const rate = opt ? opt.rate : it.r;
  return { d: opt ? (it.d === 'Bricks' ? opt.name : `${it.d}: ${opt.name.toLowerCase().replace('upvc', 'uPVC').replace('indian', 'Indian').replace('tandur', 'Tandur')}`) : it.d, u: it.u, qty, rate, amount: Math.round(qty * rate), kind: it.kind };
}
export function priceBill(area, picks = {}) {
  const trades = TRADES.map(t => {
    const items = t.items.map(i => priceItem(i, area, picks));
    return { name: t.name, items, total: items.reduce((s, i) => s + i.amount, 0) };
  });
  const total = trades.reduce((s, t) => s + t.total, 0);
  const material = trades.flatMap(t => t.items).filter(i => i.kind === 'm').reduce((s, i) => s + i.amount, 0);
  return { trades, total, material, fee: Math.round(total * FEE) };
}
export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

// Totals below are the ones visible on the sheet in the company film. They reconcile:
// 8,80,000 - (3,83,788 + 3,09,500) = 1,86,712 and 10% of 6,93,288 = 69,329.
export const SHEET = { received: 880000, material: 383788, subs: 309500 };
