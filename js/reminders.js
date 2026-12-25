// Quick reminders: "call mum at 6pm", "water plants in 20 min", "pay rent tomorrow".
// parseWhen() reads a time out of a line of text; the rest of this file is plain helpers.
// Nothing here touches the browser, so tests run in Node. Saved under 'reminders' as
// { list: [{ id, text, at, done }], asked }; the background worker sets an alarm for each.
// asked: the browser's question about notifications was shown (it's only asked once).
import { fmtTime } from './timefmt.js';

export const KEY = 'reminders';
const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
// Short names that are also everyday words (sun, sat, wed, mon) don't count as days.
const SHORT_DAYS = ['tue', 'tues', 'thu', 'thur', 'thurs', 'fri'];
const SHORT_INDEX = { tue: 2, tues: 2, thu: 4, thur: 4, thurs: 4, fri: 5 };
// When a day is named without a time: mornings for days ahead, the evening for "tonight".
const MORNING = 9, EVENING = 18, NIGHT = 20;

const at = (base, h, m = 0) => { const d = new Date(base); d.setHours(h, m, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const NUM_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, fifteen: 15, twenty: 20, thirty: 30, 'forty five': 45, 'a couple of': 2, 'a few': 3 };

/**
 * Finds a time in text. Returns { text, at } where text is what's left, tidied up, and at is a
 * Date, or null when no time was given. A time that has already passed today means tomorrow.
 */
export function parseWhen(input, now = new Date()) {
  let s = ' ' + String(input || '').replace(/\s+/g, ' ').trim() + ' ';
  s = s.replace(/^ (?:remind me (?:to |about |that )?|remember to |reminder:? )/i, ' ');
  let when = null;      // an exact moment ("in 20 min")
  let day = null;       // a day, without a time yet
  let hm = null;        // a time of day: [hour, minute, 'am' | 'pm' | '']
  let defHour = null;   // the hour a named part of the day stands for ("tonight")
  const cut = (re, fn) => { s = s.replace(re, (...m) => { fn(m); return ' '; }); };

  // "in 20 min", "in 2 hours", "in an hour", "in half an hour", "in 1h30"
  cut(/ in (half an hour|an hour and a half) /i, ([, w]) => { when = new Date(+now + (w.startsWith('half') ? 30 : 90) * MIN); });
  cut(/ in (\d+(?:\.\d+)?|a couple of|a few|an?|one|two|three|four|five|ten|fifteen|twenty|thirty|forty five) ?(m|mins?|minutes?|h|hrs?|hours?|d|days?)(?: ?(\d+) ?(?:m|mins?|minutes?)?)? /i, ([, n, u, extra]) => {
    const v = Number(n) || NUM_WORDS[n.toLowerCase()] || 1;
    const unit = /^h/i.test(u) ? HOUR : /^d/i.test(u) ? DAY : MIN;
    when = new Date(+now + v * unit + (Number(extra) || 0) * MIN);
  });

  // Days: today, tonight, tomorrow, this evening, a weekday ("on friday", "fri")
  cut(/ (?:by |on )?(today|tomorrow|tmrw|tmr|tonight|this (?:morning|afternoon|evening)|tomorrow (?:morning|afternoon|evening|night)) /i, ([, w]) => {
    w = w.toLowerCase();
    day = /^(tomorrow|tmrw|tmr)/.test(w) ? addDays(now, 1) : new Date(now);
    if (/morning/.test(w)) defHour = MORNING;
    else if (/afternoon/.test(w)) defHour = 15;
    else if (/evening/.test(w)) defHour = EVENING;
    else if (/night/.test(w)) defHour = NIGHT;
    else if (/^(tomorrow|tmrw|tmr)$/.test(w)) defHour = MORNING;
  });
  // Full day names anywhere; short ones ("fri") only after "on", "next" or "this".
  if (!day) cut(new RegExp(` (?:on |next |this )?(${WEEKDAYS.join('|')})(?= )| (?:on|next|this) (${SHORT_DAYS.join('|')})(?= )`, 'i'), ([, full, short]) => {
    const w = full || short;
    const i = full ? WEEKDAYS.indexOf(w.toLowerCase()) : SHORT_INDEX[w.toLowerCase()];
    const ahead = (i - now.getDay() + 7) % 7 || 7; // "friday" on a Friday means next week's
    day = addDays(now, ahead);
    defHour = MORNING;
  });
  cut(/ in the (morning|afternoon|evening) /i, ([, w]) => { defHour = { morning: MORNING, afternoon: 15, evening: EVENING }[w.toLowerCase()]; });

  // Times: "at 6", "at 6pm", "6:30 pm", "18:30", "at noon", "at midnight". A dot can also be a
  // price ("lunch cost 12.50"), so it's only a time after "at" or "by", or with am/pm.
  cut(/ (?:at |by |@ ?)?(noon|midday|midnight) /i, ([, w]) => { hm = /mid/.test(w.toLowerCase()) && w.toLowerCase() !== 'midday' ? [0, 0, 'am'] : [12, 0, 'pm']; });
  if (!hm) cut(/ (?:at |by |@ ?)?(\d{1,2})(?:[:.](\d{2}))? ?(am|pm|a\.m\.|p\.m\.) /i, ([, h, m, ap]) => { hm = [+h, +(m || 0), ap[0].toLowerCase() === 'a' ? 'am' : 'pm']; });
  if (!hm) cut(/ (?:at |by |@ ?)(\d{1,2})[:.](\d{2}) /i, ([, h, m]) => { hm = [+h, +m, '']; });
  if (!hm) cut(/ (\d{1,2}):(\d{2}) /, ([, h, m]) => { hm = [+h, +m, '']; });
  if (!hm) cut(/ (?:at|@) ?(\d{1,2}) /i, ([, h]) => { hm = [+h, 0, '']; });

  const text = cap(s.replace(/\s+/g, ' ').replace(/^[\s,:;-]+|[\s,:;-]+$/g, '').trim());
  if (when && !day && !hm) return { text, at: when };
  if (!day && !hm && defHour == null) return { text, at: null };

  const base = day || new Date(now);
  let result;
  if (hm) {
    let [h, m, ap] = hm;
    if (h > 23 || m > 59) return { text: cap(String(input).trim()), at: null };
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (!ap && h <= 12 && h > 0) {
      // "at 6" with no am/pm: the evening one if the part of day says so, else the next one to come.
      if (defHour != null && defHour >= 12 && h < 12) h += 12;
      else if (!day) {
        const am = at(base, h % 12, m), pm = at(base, (h % 12) + 12, m);
        result = am > now ? am : pm > now ? pm : addDays(am, 1);
      } else if (h < 7) h += 12; // "tomorrow at 5" means 5 pm
    }
    result = result || at(base, h, m);
  } else {
    result = at(base, defHour ?? MORNING);
  }
  if (!day && result <= now) result = addDays(result, 1); // already gone today: tomorrow
  return { text, at: result };
}

/** Quick picks for the reminder chips, each later than now. */
export function presets(now = new Date()) {
  const later = (d) => (d > now ? d : addDays(d, 1));
  const evening = now.getHours() < EVENING - 1 ? at(now, EVENING) : at(now, NIGHT);
  const list = [
    { id: '15m', label: 'In 15 min', at: new Date(+now + 15 * MIN) },
    { id: '1h', label: 'In 1 hour', at: new Date(+now + HOUR) },
    { id: 'eve', label: now.getHours() < EVENING - 1 ? 'This evening' : 'Tonight', at: evening },
    { id: 'tmr', label: 'Tomorrow', at: at(addDays(now, 1), MORNING) },
  ];
  if (now.getHours() >= NIGHT - 1) list.splice(2, 1); // too late for "tonight"
  return list.map((p) => ({ ...p, at: later(p.at) }));
}

/** "today 6:00 pm", "tomorrow 9:00 am", "Fri 9:00 am", "Sat 26 Dec 9:00 am". */
export function fmtWhen(date, now = new Date()) {
  const d = new Date(date);
  const days = Math.round((at(d, 0) - at(now, 0)) / DAY);
  const t = fmtTime(d, { minutes: 'auto' });
  if (days === 0) return `today ${t}`;
  if (days === 1) return `tomorrow ${t}`;
  if (days === -1) return `yesterday ${t}`;
  if (days > 1 && days < 7) return `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${t}`;
  const o = { weekday: 'short', day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) o.year = 'numeric';
  return `${d.toLocaleDateString('en-GB', o).replace(',', '')} ${t}`;
}

/** A saved list, tidied: unknown shapes are dropped, finished ones older than a day are cleared. */
export function cleanList(raw, now = Date.now()) {
  const list = Array.isArray(raw?.list) ? raw.list : [];
  return list
    .filter((r) => r && typeof r.text === 'string' && Number.isFinite(r.at))
    .filter((r) => !r.done || now - (r.doneAt || r.at) < DAY)
    .sort((a, b) => a.at - b.at);
}

/**
 * The list from a backup file. The file could come from anyone, so only complete reminders with a
 * plain id come in, with only the fields used here.
 */
export function fromBackup(raw) {
  const seen = new Set();
  return (Array.isArray(raw?.list) ? raw.list : [])
    .filter((r) => r && typeof r.id === 'string' && /^[\w-]{1,60}$/.test(r.id) && !seen.has(r.id)
      && typeof r.text === 'string' && r.text.trim() && Number.isFinite(r.at) && !Number.isNaN(+new Date(r.at)) && seen.add(r.id))
    .slice(0, 500)
    .map((r) => ({ id: r.id, text: r.text.slice(0, 160), at: r.at, done: r.done === true, ...(Number.isFinite(r.doneAt) && { doneAt: r.doneAt }) }));
}

/** Not yet finished, soonest first; due ones (time reached) first of all. */
export const pending = (list) => list.filter((r) => !r.done).sort((a, b) => a.at - b.at);
export const due = (list, now = Date.now()) => pending(list).filter((r) => r.at <= now);
