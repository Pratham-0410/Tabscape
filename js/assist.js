// Answers about your own day, from what Tabscape already keeps on this computer: the weather
// forecast, your to-dos and notes, calendar events, coding contests, modes and Keep watching.
//   "rain?"  "weather tomorrow"  "sunset"  "todo buy milk"  "todos"  "note: call mum"  "notes recipe"
//   "next meeting"  "today"  "am i free at 3"  "next contest"  "work mode"  "when does work end"
//   "days until 25 dec"  "in 45 days"  "what day is 1 jan"  "week number"  "continue"
//
// assist(text, data, now) answers from a snapshot the page passes in. A part of the snapshot that is
// undefined hasn't been loaded yet: the answer then says { need: 'weather' } and the page loads it
// and asks again. null means it isn't available (no location set, no calendar connected).
// Nothing here touches the browser, so tests run in Node.
//
// An answer is { kind, value, detail, lines?, copy?, url?, act?, chip, enter } where
//   act    something the page does on Enter: { type: 'todo-add' | 'note-add' | 'open-notes' | 'mode' | 'settings', … }
//   url    a page Enter opens;  copy   text Enter copies
//   chip   the button's label ("Add", "Open", "Copy");  enter   the hint's verb ("add it", "open it")
import { fmtTime } from './timefmt.js';
import { modeAt, nextChange } from './automode.js';
import { parseWhen, fmtWhen } from './reminders.js';

const DAY = 864e5;
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.round((midnight(b) - midnight(a)) / DAY);
const sameDay = (a, b) => daysBetween(a, b) === 0;
const deg = (n) => (n == null ? '–' : `${Math.round(n)}°`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Sat 26 Dec" (with the year when it isn't this year's). */
export function fmtDay(d, now = new Date()) {
  const o = { weekday: 'short', day: 'numeric', month: 'short' };
  if (d.getFullYear() !== now.getFullYear()) o.year = 'numeric';
  return d.toLocaleDateString('en-GB', o).replace(',', ''); // "Fri 1 Jan 2027", with or without the year
}
/** "today", "tomorrow", "Friday", or "Sat 26 Dec". */
function dayWord(d, now) {
  const n = daysBetween(now, d);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n > 1 && n < 7) return cap(WEEKDAYS[d.getDay()]);
  return fmtDay(d, now);
}
/** "2 h 10 min", "45 min", "3 days" */
function span(ms) {
  const m = Math.max(1, Math.round(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (d >= 2) return `${d} days`;
  if (h) return `${h} h${m % 60 ? ` ${m % 60} min` : ''}`;
  return `${m} min`;
}

/* ---------------- dates ---------------- */

const monthOf = (s) => { const i = MONTHS.findIndex((m) => m.startsWith(s) && s.length >= 3); return i; };
const HOLIDAYS = { christmas: [11, 25], xmas: [11, 25], 'new year': [0, 1], "new year's": [0, 1], 'new years': [0, 1], halloween: [9, 31], valentine: [1, 14], "valentine's": [1, 14], valentines: [1, 14], "valentine's day": [1, 14] };

/** A day typed in words: "25 dec", "december 25th 2027", "2027-01-01", "friday", "next friday", "christmas". */
export function parseDay(text, now = new Date()) {
  const s = text.trim().toLowerCase().replace(/[?.!]+$/, '').replace(/^(the|on)\s+/, '').replace(/\s+/g, ' ');
  const today = midnight(now);
  const shift = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
  if (s === 'today') return today;
  if (s === 'tomorrow') return shift(1);
  if (s === 'yesterday') return shift(-1);
  // A date with no year means the next one: "1 jan" in December is next year's.
  const nextOf = (mo, day, year) => {
    if (year) { const d = new Date(year, mo, day); return d.getMonth() === mo ? d : null; }
    let d = new Date(now.getFullYear(), mo, day);
    if (d.getMonth() !== mo) return null;
    if (d < today) d = new Date(now.getFullYear() + 1, mo, day);
    return d;
  };
  const hol = HOLIDAYS[s.replace(/ day$/, '')] || HOLIDAYS[s];
  if (hol) return nextOf(hol[0], hol[1]);
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return nextOf(+m[2] - 1, +m[3], +m[1]);
  m = s.match(/^(\d{1,2})(?:st|nd|rd|th)? (?:of )?([a-z]+),? ?(\d{4})?$/);
  if (m && monthOf(m[2]) >= 0) return nextOf(monthOf(m[2]), +m[1], m[3] && +m[3]);
  m = s.match(/^([a-z]+) (\d{1,2})(?:st|nd|rd|th)?,? ?(\d{4})?$/);
  if (m && monthOf(m[1]) >= 0) return nextOf(monthOf(m[1]), +m[2], m[3] && +m[3]);
  m = s.match(/^(?:next |this |on )?([a-z]+)$/);
  if (m) {
    const wd = WEEKDAYS.findIndex((w) => w.startsWith(m[1]) && m[1].length >= 3);
    if (wd >= 0) return shift(((wd - now.getDay() + 7) % 7) || 7); // always ahead: "friday" on a Friday is next week's
  }
  return null;
}

function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / DAY + 1) / 7);
}

function dates(q, now) {
  let m = q.match(/^(?:how many )?(?:days|how long) (?:until|till|til|to|before) (.+)$/) || q.match(/^(?:how long )?(?:until|till) (.+)$/);
  if (m) {
    const d = parseDay(m[1], now);
    if (!d) return null;
    const n = daysBetween(now, d);
    const value = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 0 ? plural(n, 'day') : `${plural(-n, 'day')} ago`;
    const weeks = n >= 14 ? ` · ${Math.floor(n / 7)} weeks ${n % 7 ? `${n % 7} d` : ''}`.trimEnd() : '';
    return info('date', value, `until ${fmtDay(d, now)}${weeks}`, String(n));
  }
  m = q.match(/^(?:in )?(\d{1,4}) (day|week|month|year)s? (?:from (?:now|today)|later|ahead)$/) || q.match(/^in (\d{1,4}) (day|week|month|year)s?$/);
  const ago = q.match(/^(\d{1,4}) (day|week|month|year)s? ago$/);
  if (m || ago) {
    const [, n, unit] = m || ago;
    const sign = ago ? -1 : 1;
    const d = midnight(now);
    if (unit === 'day') d.setDate(d.getDate() + sign * n);
    else if (unit === 'week') d.setDate(d.getDate() + sign * n * 7);
    else if (unit === 'month') d.setMonth(d.getMonth() + sign * n);
    else d.setFullYear(d.getFullYear() + sign * n);
    return info('date', fmtDay(d, now), `${q.replace(/^in /, 'In ')} is`, d.toLocaleDateString('en-GB'));
  }
  m = q.match(/^(?:what day is|which day is|day of|what day was) (.+)$/);
  if (m) {
    const d = parseDay(m[1], now);
    if (!d) return null;
    return info('date', cap(WEEKDAYS[d.getDay()]), fmtDay(d, now), cap(WEEKDAYS[d.getDay()]));
  }
  if (/^(?:what )?week(?: number| no\.?)?(?: is it)?$|^what week is it$/.test(q) && q !== 'week') {
    return info('date', `Week ${isoWeek(now)}`, fmtDay(now, now), String(isoWeek(now)));
  }
  if (/^(?:what(?:'s| is) )?(?:the |today'?s )?date(?: today)?$/.test(q) && q !== 'date') {
    const full = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
    return info('date', full, `Week ${isoWeek(now)} · day ${daysBetween(new Date(now.getFullYear(), 0, 1), now) + 1} of the year`, full);
  }
  return null;
}

/* ---------------- weather ---------------- */

const need = (what, text) => ({ kind: what, need: what, value: text, detail: '', chip: '', enter: '' });
const info = (kind, value, detail, copy = value, lines) => ({ kind, value, detail, copy, lines, chip: 'Copy', enter: 'copy it' });

function weatherIntent(q) {
  const dayRe = '(today|tonight|tomorrow|(?:on )?(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*|this week)';
  let m = q.match(new RegExp(`^(?:will it |is it going to |going to |chance of |any )?rain(?:ing)?(?: ${dayRe})?$`))
    || q.match(new RegExp(`^(?:do i need an? |need an? )?umbrella(?: ${dayRe})?$`));
  if (m) return { what: 'rain', day: m[1] || 'today' };
  m = q.match(new RegExp(`^(?:weather|forecast|temperature|temp)(?: ${dayRe})?$`)) || q.match(new RegExp(`^${dayRe}(?:'s)? (?:weather|forecast)$`))
    || q.match(/^(?:how(?:'s| is) the weather|is it (?:hot|cold|warm) (?:today|outside)|how (?:hot|cold) is it)( today| tomorrow)?$/);
  if (m) return { what: 'weather', day: (m[1] || 'today').trim() };
  m = q.match(/^(?:when is |what time is )?(sunrise|sunset)(?: today| tomorrow)?$/);
  if (m) return { what: m[1], day: /tomorrow/.test(q) ? 'tomorrow' : 'today' };
  return null;
}
function dayIndex(word, now) {
  if (!word || word === 'today' || word === 'tonight') return 0;
  if (word === 'tomorrow') return 1;
  if (word === 'this week') return -1;
  const d = parseDay(word.replace(/^on /, ''), now);
  return d ? daysBetween(now, d) : 0;
}
const at = (iso) => new Date(iso.length <= 10 ? `${iso}T12:00` : iso);

function weather(q, data, now) {
  const it = weatherIntent(q);
  if (!it) return null;
  if (data.weather === undefined) return need('weather', 'Checking the weather…');
  if (data.weather === false) return info('weather', 'Couldn’t get the weather', 'You may be offline. Try again in a moment', '');
  if (data.weather === null) {
    return { kind: 'weather', value: 'Set your location first', detail: 'Weather needs a city or your location', act: { type: 'settings', section: 'weather' }, chip: 'Settings', enter: 'open Weather settings' };
  }
  const w = data.weather, say = data.describe || (() => '');
  const where = w.place ? ` · ${w.place}` : '';
  const idx = dayIndex(it.day, now);
  if (idx >= 7) return info('weather', 'Too far ahead', 'The forecast covers the next 7 days');

  if (it.what === 'sunrise' || it.what === 'sunset') {
    let i = idx, t = w.daily[i]?.[it.what] && at(w.daily[i][it.what]);
    if (t && i === 0 && t < now && it.day === 'today') { i = 1; t = w.daily[1]?.[it.what] && at(w.daily[1][it.what]); }
    if (!t) return null;
    const time = fmtTime(t);
    return info('weather', time, `${cap(it.what)} ${dayWord(t, now)}${where}`, time);
  }

  if (it.what === 'rain') {
    if (idx === -1) {
      const wet = w.daily.filter((d) => (d.rain ?? 0) >= 40);
      if (!wet.length) return info('weather', 'No rain this week', `Chance stays under 40% for 7 days${where}`);
      return info('weather', `Rain likely ${dayWord(at(wet[0].date), now)}`, `${wet.map((d) => `${dayWord(at(d.date), now).slice(0, 3)} ${d.rain}%`).join(' · ')}${where}`);
    }
    if (idx === 0) {
      const hours = w.hourly.filter((h) => { const t = at(h.time); return sameDay(t, now) && t.getTime() > now.getTime() - 3600e3; });
      if (hours.length) {
        const max = Math.max(...hours.map((h) => h.rain ?? 0));
        const first = hours.find((h) => (h.rain ?? 0) >= 40);
        if (first) {
          const t = at(first.time), soon = t <= now ? 'now' : `from ${fmtTime(t, { minutes: 'auto' })}`;
          return info('weather', `Yes, ${soon}`, `Rain up to ${max}% today. Take an umbrella${where}`);
        }
        if (max >= 20) return info('weather', 'Probably not', `Small chance today, up to ${max}%${where}`);
        return info('weather', 'No rain expected', `Rest of today: ${max}% at most${where}`);
      }
    }
    const d = w.daily[idx];
    if (!d) return null;
    const p = d.rain ?? 0;
    const value = p >= 60 ? 'Yes, likely' : p >= 40 ? 'Maybe' : p >= 20 ? 'Probably not' : 'No rain expected';
    return info('weather', value, `${cap(dayWord(at(d.date), now))}: ${p}% chance${where}`);
  }

  // weather / temperature
  if (idx === -1) {
    const lines = w.daily.slice(0, 5).map((d) => `${dayWord(at(d.date), now).replace(/^./, (c) => c.toUpperCase())} · ${deg(d.high)} / ${deg(d.low)} · ${say(d.code)}${(d.rain ?? 0) >= 30 ? ` · rain ${d.rain}%` : ''}`);
    return info('weather', 'This week', `Next 5 days${where}`, lines.join('\n'), lines);
  }
  const d = w.daily[idx];
  if (idx === 0 && w.temp != null) {
    const feels = w.feels != null && Math.abs(w.feels - w.temp) >= 2 ? ` · feels ${deg(w.feels)}` : '';
    return info('weather', `${deg(w.temp)} ${say(w.code)}`, `Now${feels}${d ? ` · ${deg(d.high)} / ${deg(d.low)} today` : ''}${d && (d.rain ?? 0) >= 30 ? ` · rain ${d.rain}%` : ''}${where}`);
  }
  if (!d) return null;
  return info('weather', `${deg(d.high)} / ${deg(d.low)}`, `${cap(dayWord(at(d.date), now))} · ${say(d.code)}${(d.rain ?? 0) >= 30 ? ` · rain ${d.rain}%` : ''}${where}`);
}

/* ---------------- to-dos ---------------- */

function todos(q, data, now = new Date()) {
  // "remind me to call mum at 6pm" with a time is a reminder; without one it stays a to-do.
  const rm = q.match(/^remind me (?:to |about )?(.+)$/);
  if (rm) {
    const p = parseWhen(rm[1], now);
    if (p.at) {
      const text = p.text || 'Reminder', when = fmtWhen(p.at, now);
      return { kind: 'reminder', value: text, detail: `Remind me ${when}`, act: { type: 'reminder-add', text, at: +p.at, when }, chip: 'Set', enter: 'set it' };
    }
  }
  let m = q.match(/^(?:add )?(?:todo|to-do|to do)[:\s]\s*(.+)$/) || q.match(/^(?:add )?task:\s*(.+)$/) || q.match(/^add (.+?) to (?:my )?(?:todos?|to-dos?|to do list|tasks|list)$/) || q.match(/^remind me to (.+)$/);
  // "todo" alone or "todos" is the list, not a task called "s".
  if (m && !/^(list|lists|today)$/.test(m[1].trim())) {
    const text = m[1].trim().replace(/^["']|["']$/g, '').slice(0, 120);
    const where = data.todos?.[0]?.title || 'a new To-do widget';
    return { kind: 'todo', value: cap(text), detail: `Add to ${where}`, act: { type: 'todo-add', text: cap(text) }, chip: 'Add', enter: 'add it' };
  }
  if (!/^(?:my )?(?:todos?|to-dos?|to do(?: list)?|tasks|todo list|what'?s on my list)$/.test(q)) return null;
  const lists = data.todos || [];
  const open = lists.flatMap((l) => (l.items || []).filter((i) => !i.done && i.text).map((i) => i.text));
  if (!lists.length) return info('todo', 'No to-do list yet', 'Type “todo” and a task to start one', '');
  if (!open.length) return info('todo', 'All done', `Nothing left on ${lists.map((l) => l.title).join(', ')}`, '');
  return info('todo', plural(open.length, 'thing') + ' to do', lists.length > 1 ? `Across ${plural(lists.length, 'list')}` : lists[0].title, open.join('\n'), open.slice(0, 4));
}

/* ---------------- notes ---------------- */

const noteTitle = (n) => (n.title || '').trim() || (n.body || '').trim().split('\n')[0].slice(0, 60) || 'Untitled note';

function notes(q, data, raw) {
  // "note: call mum" saves a note. The text keeps its capitals as typed.
  const add = raw.match(/^\s*(?:new note|add note|note|jot(?: down)?)\s*:\s*(.+)$/i) || raw.match(/^\s*(?:new note|add note|jot down)\s+(.+)$/i);
  if (add) {
    const text = add[1].trim();
    return { kind: 'note', value: text.length > 60 ? `${text.slice(0, 60)}…` : text, detail: 'Save as a new note', act: { type: 'note-add', text }, chip: 'Save', enter: 'save it' };
  }
  const m = q.match(/^(?:find |search )?notes?(?: about| on| with| for)? (.+)$/) || q.match(/^(?:find|search) (?:my )?notes? (?:for |about )?(.+)$/);
  const all = /^(?:my )?notes$/.test(q);
  if (!m && !all) return null;
  if (data.notes === undefined) return need('notes', 'Looking through your notes…');
  const list = data.notes || [];
  if (all) {
    if (!list.length) return { kind: 'note', value: 'No notes yet', detail: 'Type “note:” and your text to save one', act: { type: 'open-notes' }, chip: 'Open', enter: 'open Notes' };
    const recent = [...list].sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || (b.at || 0) - (a.at || 0)).slice(0, 3);
    return { kind: 'note', value: plural(list.length, 'note'), detail: 'Starred and latest', lines: recent.map(noteTitle), act: { type: 'open-notes', id: recent[0].id }, chip: 'Open', enter: 'open Notes' };
  }
  const words = m[1].trim().split(/\s+/).filter(Boolean);
  const hits = list.map((n) => {
    const t = noteTitle(n).toLowerCase(), b = (n.body || '').toLowerCase();
    if (!words.every((w) => t.includes(w) || b.includes(w))) return null;
    return { n, s: words.filter((w) => t.includes(w)).length * 2 + (n.star ? 1 : 0) + (n.at || 0) / 1e14 };
  }).filter(Boolean).sort((a, b) => b.s - a.s);
  if (!hits.length) return info('note', 'No notes match', `Nothing about “${m[1].trim()}”`, '');
  const top = hits[0].n;
  // The text under the title (a note without a title uses its first line as one).
  const rest = (top.title || '').trim() ? (top.body || '') : (top.body || '').split('\n').slice(1).join(' ');
  const body = rest.replace(/\s+/g, ' ').trim();
  return {
    kind: 'note', value: noteTitle(top), detail: hits.length > 1 ? `${plural(hits.length, 'note')} match` : (body.slice(0, 80) || 'Note'),
    lines: hits.slice(1, 4).map((h) => noteTitle(h.n)), act: { type: 'open-notes', id: top.id }, chip: 'Open', enter: 'open it',
  };
}

/* ---------------- calendar ---------------- */

const SITES = { codeforces: 'codeforces', cf: 'codeforces', leetcode: 'leetcode', lc: 'leetcode', codechef: 'codechef', cc: 'codechef', atcoder: 'atcoder', ac: 'atcoder' };
const SITE_NAME = { codeforces: 'Codeforces', leetcode: 'LeetCode', codechef: 'CodeChef', atcoder: 'AtCoder' };

function evTime(ev, now) {
  if (ev.allDay) return `${cap(dayWord(ev.start, now))} · all day`;
  const t = fmtTime(ev.start);
  return sameDay(ev.start, now) ? t : `${cap(dayWord(ev.start, now))} ${t}`;
}

function calendar(q, data, now) {
  const nextEv = /^(?:my )?(?:next|upcoming) (?:meeting|event|call|thing)s?$/.test(q);
  const dayM = q.match(/^(?:what'?s on |what do i have |my |events |meetings |agenda |schedule )?(today|tomorrow)(?:'s)?(?: events| meetings| agenda| schedule| calendar| plans)?$/);
  const dayAsk = dayM && dayM[0] !== dayM[1] ? dayM[1] : (/^(?:agenda|my day|my calendar|calendar today)$/.test(q) ? 'today' : null);
  const free = q.match(/^am i (?:free|busy) (?:at|around) (\d{1,2})(?::(\d{2}))? ?(am|pm)?(?: (today|tomorrow))?$/);
  if (!nextEv && !dayAsk && !free) return null;
  if (data.events === undefined) return need('events', 'Checking your calendar…');
  if (data.events === false) return info('event', 'Couldn’t reach your calendar', 'You may be offline. Try again in a moment', '');
  if (data.events === null) return info('event', 'No calendar connected', 'Add the Events widget and connect your calendar', '');
  const events = data.events.filter((e) => e.start instanceof Date);
  const endOf = (e) => e.end || new Date(e.start.getTime() + (e.allDay ? DAY : 30 * 60000));

  if (nextEv) {
    const nowEv = events.filter((e) => !e.allDay && e.start <= now && endOf(e) > now);
    const next = events.filter((e) => !e.allDay && e.start > now).sort((a, b) => a.start - b.start)[0];
    if (!next && !nowEv.length) return info('event', 'Nothing coming up', 'No more timed events in your calendar', '');
    if (nowEv.length && (!next || next.start - now > 15 * 60000)) {
      const e = nowEv[0];
      return { ...info('event', e.title, `Now · until ${fmtTime(endOf(e))}${e.loc ? ` · ${e.loc}` : ''}`), url: e.url || undefined };
    }
    const when = next.start - now < 12 * 3600e3 ? `in ${span(next.start - now)} · ${evTime(next, now)}` : evTime(next, now);
    const a = info('event', next.title, `${when}${next.loc ? ` · ${next.loc}` : ''}`, `${next.title} · ${evTime(next, now)}`);
    if (/^https?:\/\//.test(next.url || '')) Object.assign(a, { url: next.url, chip: 'Open', enter: 'open it' });
    return a;
  }

  const day = midnight(now);
  if (dayAsk === 'tomorrow' || free?.[4] === 'tomorrow') day.setDate(day.getDate() + 1);
  const dayEnd = new Date(day.getTime() + DAY);
  const onDay = events.filter((e) => e.start < dayEnd && endOf(e) > day).sort((a, b) => a.start - b.start);

  if (free) {
    let h = +free[1] % 12;
    const ap = free[3] || (h >= 1 && h <= 7 ? 'pm' : 'am'); // "free at 3" means 3 pm
    if (ap === 'pm') h += 12;
    if (+free[1] === 12) h = ap === 'am' ? 0 : 12;
    const t = new Date(day); t.setHours(h, +(free[2] || 0));
    const clash = onDay.filter((e) => !e.allDay && e.start <= t && endOf(e) > t);
    const label = `${fmtTime(t, { minutes: 'auto' })} ${dayWord(t, now)}`;
    if (clash.length) return info('event', 'Busy', `${label}: ${clash[0].title} until ${fmtTime(endOf(clash[0]))}`);
    const after = onDay.find((e) => !e.allDay && e.start > t);
    return info('event', 'Free', `${label}${after ? `, until ${after.title} at ${fmtTime(after.start)}` : ', nothing after it'}`);
  }

  const word = dayAsk === 'tomorrow' ? 'Tomorrow' : 'Today';
  if (!onDay.length) return info('event', 'Nothing planned', `${word} is clear`, '');
  const left = dayAsk === 'today' ? onDay.filter((e) => e.allDay || endOf(e) > now) : onDay;
  const lines = (left.length ? left : onDay).slice(0, 4).map((e) => `${e.allDay ? 'All day' : fmtTime(e.start)} · ${e.title}`);
  const value = dayAsk === 'today' && left.length < onDay.length ? `${plural(left.length, 'event')} left` : plural(onDay.length, 'event');
  return info('event', value, `${word}, ${fmtDay(day, now)}`, lines.join('\n'), lines);
}

function contests(q, data, now) {
  const m = q.match(/^(?:next |upcoming )(contest|codeforces|cf|leetcode|lc|codechef|cc|atcoder)(?: contest| round)?s?$/)
    || q.match(/^(codeforces|cf|leetcode|lc|codechef|atcoder) (?:contest|round)s?$/) || q.match(/^(contest)s?$/);
  if (!m) return null;
  if (data.contests === undefined) return need('contests', 'Checking contest sites…');
  if (!data.contests) return info('contest', 'Couldn’t reach the contest sites', 'Try again in a moment', '');
  const site = SITES[m[1]];
  const list = data.contests.filter((c) => c.start + (c.len || 0) > now.getTime() && (!site || c.site === site)).sort((a, b) => a.start - b.start);
  if (!list.length) return info('contest', 'No contests listed', site ? `Nothing upcoming on ${SITE_NAME[site]}` : 'Nothing upcoming', '');
  const c = list[0];
  const live = c.start <= now.getTime();
  const when = live ? `Live now · ${span(c.start + c.len - now)} left` : `in ${span(c.start - now)} · ${cap(dayWord(new Date(c.start), now))} ${fmtTime(new Date(c.start))}`;
  return {
    kind: 'contest', value: c.name, detail: `${SITE_NAME[c.site] || ''} · ${when}`,
    lines: list.slice(1, 3).map((x) => `${SITE_NAME[x.site] || ''} · ${x.name} · ${cap(dayWord(new Date(x.start), now))}`),
    url: c.url, chip: 'Open', enter: 'open it',
  };
}

/* ---------------- modes ---------------- */

function modes(q, data, now) {
  const list = data.modes || [];
  if (list.length < 2) return null;
  const byName = (s) => list.find((m) => m.name.toLowerCase() === s.trim());
  let m = q.match(/^(?:switch to |go to |change to )(.+?)(?: mode)?$/) || q.match(/^(.+?) mode$/);
  if (m && byName(m[1])) {
    const mode = byName(m[1]);
    if (mode.id === data.activeMode) return info('mode', `You’re in ${mode.name}`, 'Already in this mode', '');
    return { kind: 'mode', value: `Switch to ${mode.name}`, detail: 'Its apps, wallpaper and widgets', act: { type: 'mode', id: mode.id }, chip: 'Switch', enter: 'switch' };
  }
  m = q.match(/^when (?:does|do i) (.+?)(?: mode)? (end|finish|stop|start|begin)$/) || (/^(?:next mode|mode schedule|my schedule)$/.test(q) ? [q, null, null] : null);
  if (!m) return null;
  const sch = data.schedule;
  if (!sch?.on) return info('mode', 'No schedule set', 'Settings → Modes → Switch by time of day', '');
  const name = (id) => list.find((x) => x.id === id)?.name || 'your choice';
  const target = m[1] && byName(m[1]);
  const cur = modeAt(sch, now);
  // Walk the next week of changes to find when the asked-for mode starts or ends.
  let t = now, change;
  for (let i = 0; i < 20 && (change = nextChange(sch, t)); i++) {
    const prev = modeAt(sch, new Date(change.at.getTime() - 60000));
    const hit = !target ? true : /end|finish|stop/.test(m[2]) ? prev === target.id : change.mode === target.id;
    if (hit) {
      const when = `${sameDay(change.at, now) ? '' : `${cap(dayWord(change.at, now))} `}${fmtTime(change.at)}`;
      const value = target ? (/end|finish|stop/.test(m[2]) ? `${target.name} ends ${when}` : `${target.name} starts ${when}`) : `${name(change.mode)} from ${when}`;
      return info('mode', value, `Now: ${name(cur)} · in ${span(change.at - now)}`);
    }
    t = change.at;
  }
  return info('mode', 'No change coming', `Your schedule keeps ${name(cur)}`, '');
}

/* ---------------- Keep watching ---------------- */

function watching(q, data, now) {
  if (!/^(?:continue|resume|keep watching|continue watching|what was i watching|where was i)$/.test(q)) return null;
  if (data.watch === undefined) return need('watch', 'Looking…');
  const list = data.watch || [];
  if (!list.length) return info('watch', 'Nothing to continue', 'Shows you start on Prime Video, Netflix or JioHotstar appear here', '');
  const r = list[0];
  const left = r.duration && r.position != null ? ` · ${span((r.duration - r.position) * 1000)} left` : '';
  return {
    kind: 'watch', value: r.title, detail: `${r.service || ''}${r.episode ? ` · ${r.episode}` : ''}${left}`,
    lines: list.slice(1, 3).map((x) => `${x.service || ''} · ${x.title}`), url: r.url, chip: 'Play', enter: 'continue',
  };
}

/* ---------------- all together ---------------- */

/** The answer about your day for what's typed, or null when it isn't such a question. */
export function assist(text, data = {}, now = new Date()) {
  const raw = (text || '').trim();
  const q = raw.toLowerCase().replace(/[?!.]+$/, '').replace(/\s+/g, ' ').trim();
  if (q.length < 3 || q.length > 160 || q.startsWith('!')) return null;
  return notes(q, data, raw) || todos(q, data, now) || weather(q, data, now) || calendar(q, data, now)
    || contests(q, data, now) || modes(q, data, now) || watching(q, data, now) || dates(q, now);
}
