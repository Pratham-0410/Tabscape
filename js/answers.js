// Instant answers in the search bar: sums, unit conversions and the time somewhere else.
//   "12*8.5"  "15% of 240"  "sqrt(2)"  "5 km in miles"  "30 c to f"  "2 gb in mb"  "time in tokyo"
// Everything is worked out here, offline. Maths is parsed by hand (never eval: the extension's
// rules forbid it, and it would run any code typed into the box). No browser APIs, so tests run in Node.
import { fmtTime } from './timefmt.js';
import { assist } from './assist.js';

/* ---------------- numbers ---------------- */

/** A number for people: grouped, float noise trimmed ("0.1+0.2" is 0.3). sig = significant digits. */
export function fmtNum(n, sig = 12) {
  if (!Number.isFinite(n)) return null;
  const v = Number(n.toPrecision(sig));
  const a = Math.abs(v);
  if (v !== 0 && (a >= 1e15 || a < 1e-6)) return v.toExponential(Math.min(sig, 6) - 1).replace(/\.?0+e/, 'e');
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 10 }).format(v);
}
const plain = (n, sig = 12) => String(Number(n.toPrecision(sig))); // what gets copied: no commas

/* ---------------- maths ---------------- */

const FUNCS = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil,
  ln: Math.log, log: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan,
};
const CONSTS = { pi: Math.PI, e: Math.E, π: Math.PI };

function tokenize(src) {
  let s = src.toLowerCase()
    .replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^')
    .replace(/(\d)\s*x\s*(?=[\d.(])/g, '$1*'); // "3 x 4"
  // 1,000,000 → 1000000. Any other comma isn't maths.
  while (/\d,\d{3}(?!\d)/.test(s)) s = s.replace(/(\d),(\d{3})(?!\d)/, '$1$2');
  // "15% of 240"
  s = s.replace(/%\s*of\b/g, '%*');
  const out = [];
  const re = /\s+|((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)|([-+*/^%()!])|([a-zπ]+)/y;
  let m;
  re.lastIndex = 0;
  while (re.lastIndex < s.length) {
    const at = re.lastIndex;
    m = re.exec(s);
    if (!m || re.lastIndex === at) return null;
    if (m[1]) out.push({ t: 'num', v: parseFloat(m[1]) });
    else if (m[2]) out.push({ t: m[2] });
    else if (m[3]) {
      if (m[3] === 'mod') out.push({ t: 'mod' });
      else if (FUNCS[m[3]]) out.push({ t: 'fn', v: m[3] });
      else if (m[3] in CONSTS) out.push({ t: 'num', v: CONSTS[m[3]], c: true });
      else return null;
    }
  }
  return out;
}

/** Works out a sum. Returns { value, ops } (ops = how many operators or functions it had), or null. */
export function calc(src) {
  const toks = tokenize(src);
  if (!toks || !toks.length) return null;
  let i = 0, ops = 0;
  const peek = () => toks[i]?.t;
  const take = (t) => (peek() === t ? toks[i++] : null);
  const fail = () => { throw new Error('bad'); };

  function expr() {
    let v = term();
    while (peek() === '+' || peek() === '-') { ops++; v = toks[i++].t === '+' ? v + term() : v - term(); }
    return v;
  }
  function term() {
    let v = unary();
    for (;;) {
      if (take('*')) { ops++; v *= unary(); }
      else if (take('/')) { ops++; v /= unary(); }
      else if (take('mod')) { ops++; const d = unary(); v = ((v % d) + d) % d; }
      else if (peek() === '(' || peek() === 'fn' || (peek() === 'num' && toks[i].c)) { ops++; v *= unary(); } // 2pi, 3(4+1)
      else return v;
    }
  }
  function unary() {
    if (take('-')) return -unary();
    if (take('+')) return unary();
    return power();
  }
  function power() {
    const b = postfix();
    if (take('^')) { ops++; return b ** unary(); }
    return b;
  }
  function postfix() {
    let v = primary();
    for (;;) {
      if (take('%')) { ops++; v /= 100; }
      else if (take('!')) {
        ops++;
        if (!Number.isInteger(v) || v < 0 || v > 170) fail();
        let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f;
      } else return v;
    }
  }
  function primary() {
    const tk = toks[i++];
    if (!tk) fail();
    if (tk.t === 'num') return tk.v;
    if (tk.t === 'fn') { ops++; return FUNCS[tk.v](primary()); }
    if (tk.t === '(') { const v = expr(); if (!take(')')) fail(); return v; }
    return fail();
  }

  try {
    const value = expr();
    if (i !== toks.length || !Number.isFinite(value)) return null;
    return { value, ops };
  } catch {
    return null;
  }
}

/* ---------------- units ---------------- */

// name → [kind, size in the kind's base unit, short label]. Temperatures are handled on their own.
const UNITS = {};
function unit(kind, size, label, names) {
  for (const n of names.split(' ')) UNITS[n] = [kind, size, label];
}
unit('length', 0.001, 'mm', 'mm millimeter millimeters millimetre millimetres');
unit('length', 0.01, 'cm', 'cm centimeter centimeters centimetre centimetres');
unit('length', 1, 'm', 'm meter meters metre metres');
unit('length', 1000, 'km', 'km kms kilometer kilometers kilometre kilometres');
unit('length', 0.0254, 'in', 'in inch inches "');
unit('length', 0.3048, 'ft', "ft foot feet '");
unit('length', 0.9144, 'yd', 'yd yard yards');
unit('length', 1609.344, 'mi', 'mi mile miles');
unit('length', 1852, 'nmi', 'nmi');
unit('mass', 1e-6, 'mg', 'mg milligram milligrams');
unit('mass', 0.001, 'g', 'g gram grams gm');
unit('mass', 1, 'kg', 'kg kgs kilo kilos kilogram kilograms');
unit('mass', 1000, 't', 'tonne tonnes ton tons');
unit('mass', 0.028349523125, 'oz', 'oz ounce ounces');
unit('mass', 0.45359237, 'lb', 'lb lbs pound pounds');
unit('mass', 6.35029318, 'st', 'st stone stones');
unit('volume', 0.001, 'ml', 'ml milliliter milliliters millilitre millilitres');
unit('volume', 0.01, 'cl', 'cl');
unit('volume', 1, 'L', 'l liter liters litre litres');
unit('volume', 0.00492892159375, 'tsp', 'tsp teaspoon teaspoons');
unit('volume', 0.01478676478125, 'tbsp', 'tbsp tablespoon tablespoons');
unit('volume', 0.0295735295625, 'fl oz', 'floz');
unit('volume', 0.2365882365, 'cups', 'cup cups');
unit('volume', 0.473176473, 'pt', 'pt pint pints');
unit('volume', 0.946352946, 'qt', 'qt quart quarts');
unit('volume', 3.785411784, 'gal', 'gal gallon gallons');
unit('data', 0.125, 'bits', 'bit bits');
unit('data', 1, 'B', 'byte bytes');
unit('data', 1e3, 'KB', 'kb kilobyte kilobytes');
unit('data', 1e6, 'MB', 'mb megabyte megabytes');
unit('data', 1e9, 'GB', 'gb gigabyte gigabytes');
unit('data', 1e12, 'TB', 'tb terabyte terabytes');
unit('data', 1024, 'KiB', 'kib');
unit('data', 1024 ** 2, 'MiB', 'mib');
unit('data', 1024 ** 3, 'GiB', 'gib');
unit('data', 1024 ** 4, 'TiB', 'tib');
unit('time', 0.001, 'ms', 'ms millisecond milliseconds');
unit('time', 1, 's', 's sec secs second seconds');
unit('time', 60, 'min', 'min mins minute minutes');
unit('time', 3600, 'h', 'h hr hrs hour hours');
unit('time', 86400, 'days', 'd day days');
unit('time', 604800, 'weeks', 'wk week weeks');
unit('time', 2629746, 'months', 'month months');
unit('time', 31556952, 'years', 'yr yrs year years');
unit('speed', 1, 'm/s', 'm/s mps');
unit('speed', 1 / 3.6, 'km/h', 'km/h kmh kph kmph');
unit('speed', 0.44704, 'mph', 'mph');
unit('speed', 1852 / 3600, 'knots', 'kn kt knot knots');
unit('area', 1, 'm²', 'm2 m² sqm');
unit('area', 1e-4, 'cm²', 'cm2 cm²');
unit('area', 1e6, 'km²', 'km2 km²');
unit('area', 0.09290304, 'sq ft', 'ft2 ft² sqft');
unit('area', 2589988.110336, 'sq mi', 'mi2 mi² sqmi');
unit('area', 4046.8564224, 'acres', 'acre acres');
unit('area', 1e4, 'ha', 'ha hectare hectares');

const TEMPS = {
  c: 'c', '°c': 'c', celsius: 'c', centigrade: 'c',
  f: 'f', '°f': 'f', fahrenheit: 'f',
  k: 'k', kelvin: 'k', kelvins: 'k',
};
const TEMP_LABEL = { c: '°C', f: '°F', k: 'K' };
const toK = { c: (v) => v + 273.15, f: (v) => (v - 32) * 5 / 9 + 273.15, k: (v) => v };
const fromK = { c: (v) => v - 273.15, f: (v) => (v - 273.15) * 9 / 5 + 32, k: (v) => v };

const MULTI = { 'fl oz': 'floz', 'sq ft': 'sqft', 'square feet': 'sqft', 'sq mi': 'sqmi', 'square miles': 'sqmi', 'square meters': 'm2', 'square metres': 'm2', 'sq m': 'm2', 'nautical miles': 'nmi', 'nautical mile': 'nmi', 'degrees c': 'c', 'degrees f': 'f', 'degrees celsius': 'c', 'degrees fahrenheit': 'f' };
const unitName = (s) => { s = s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, ''); return MULTI[s] || s; };

/** "5 km in miles" → { value, from, to, ... } or null. */
export function convert(text) {
  const m = text.trim().match(/^(.*?\d[\d.,]*\)?|.*?\b(?:pi|e)\b)\s*([a-z°µ²"'][a-z°µ²/ "'.]*?)\s+(?:in|to|as|into|=|->|→)\s+([a-z°µ²][a-z°µ²/ .]*?)$/i);
  if (!m) return null;
  const amount = calc(m[1]);
  if (!amount) return null;
  const a = unitName(m[2]), b = unitName(m[3]);
  const v = amount.value;
  if (TEMPS[a] && TEMPS[b]) {
    const fa = TEMPS[a], fb = TEMPS[b];
    const out = fromK[fb](toK[fa](v));
    return { value: out, fromText: `${fmtNum(v, 8)} ${TEMP_LABEL[fa]}`, unit: TEMP_LABEL[fb] };
  }
  const ua = UNITS[a], ub = UNITS[b];
  if (!ua || !ub || ua[0] !== ub[0]) return null;
  return { value: (v * ua[1]) / ub[1], fromText: `${fmtNum(v, 8)} ${ua[2]}`, unit: ub[2] };
}

/* ---------------- time somewhere else ---------------- */

function offsetMin(tz, date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(date).map((x) => [x.type, x.value]));
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return Math.round((asUTC - Math.floor(date.getTime() / 60000) * 60000) / 60000);
}
function diffText(min) {
  if (min === 0) return 'same time as here';
  const a = Math.abs(min), h = Math.floor(a / 60), m = a % 60;
  return `${h ? `${h} h` : ''}${h && m ? ' ' : ''}${m ? `${m} min` : ''} ${min > 0 ? 'ahead' : 'behind'}`;
}

/**
 * "time in tokyo" / "tokyo time". The page passes zone(name, asked) → { name, tz }, or null.
 * asked is true for a clear question ("time in …"), never for words that just end in "time". Only
 * then may it add look: the name to find online, with or without a guess to show meanwhile.
 */
export function timeIn(text, zone, now = new Date()) {
  const q = text.trim().toLowerCase();
  const asked = q.match(/^(?:what(?:['’]?s| is) the )?(?:current |local )?time (?:now |right now )?(?:in|at) (.+?)(?: right now| now)?\??$/)
    || q.match(/^what time is it (?:now |right now )?(?:in|at) (.+?)(?: right now| now)?\??$/);
  const m = asked || q.match(/^(.+?) time$/);
  if (!m || !zone) return null;
  const z = zone(m[1].trim(), !!asked);
  if (!z) return null;
  if (!z.tz) return { look: z.look };
  const day = now.toLocaleDateString('en-GB', { timeZone: z.tz, weekday: 'short', day: 'numeric', month: 'short' });
  const diff = offsetMin(z.tz, now) - offsetMin(Intl.DateTimeFormat().resolvedOptions().timeZone, now);
  return { value: fmtTime(now, { tz: z.tz }), detail: `${z.name} · ${day} · ${diffText(diff)}`, look: z.look };
}

/* ---------------- one answer for what's typed ---------------- */

/**
 * The answer for what's in the search box, or null when it isn't a question we can answer.
 * → { value: shown big, detail: the small line, copy: what Enter copies }
 * look: a place the page should find online and then ask again (js/places.js).
 */
export function answer(text, { zone, now, data } = {}) {
  const q = (text || '').trim();
  if (q.length < 2 || q.length > 160 || q.startsWith('!')) return null;

  // Questions about your own day (weather, to-dos, notes, calendar…) come first.
  const mine = assist(q, data || {}, now || new Date());
  if (mine) return mine;
  if (q.length > 120) return null;

  const t = timeIn(q, zone, now);
  if (t && !t.value) return { kind: 'time', need: 'place', look: t.look, value: 'Finding that place…', detail: '' };
  if (t) return { kind: 'time', value: t.value, detail: t.detail, copy: t.value, look: t.look };

  const c = convert(q);
  if (c) {
    const n = fmtNum(c.value, 6);
    if (n == null) return null;
    return { kind: 'unit', value: `${n} ${c.unit}`, detail: `${c.fromText} =`, copy: plain(c.value, 6) };
  }

  // Dates and phone numbers ("2026-12-19", "19/12/2026", "555-0134") aren't sums. "10-3" still is.
  if (/^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}$/.test(q) || /^\d{3,}-\d{4,}$/.test(q)) return null;
  const sum = q.replace(/\s*=\s*$/, ''); // "2+2="
  const r = calc(sum);
  if (!r || r.ops === 0) return null;
  const n = fmtNum(r.value);
  if (n == null) return null;
  return { kind: 'math', value: n, detail: `${sum} =`, copy: plain(r.value) };
}
