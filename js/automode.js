// Switch modes by time of day: "Work 9:00–18:00 on weekdays, Chill the rest of the time".
//
// A schedule is { on, slots: [{ mode, days, from, to }], otherwise }:
//   days    0–6, Sunday first (like Date#getDay)
//   from/to "HH:MM". When `to` is earlier than `from` the slot runs past midnight
//           (22:00–06:00 on Friday ends Saturday morning). from === to means the whole day.
//   otherwise  the mode for times no slot covers, or '' to leave the mode alone then.
// The first slot that covers a moment wins.
//
// Switching by hand always wins: the page only changes mode when a new scheduled stretch starts
// (see periodKey), never in the middle of one. No browser APIs here, so tests run in Node.

export const MAX_SLOTS = 6;
const MIN = 60 * 1000;
const WEEK_MIN = 7 * 24 * 60;

export function defaultSchedule() {
  return { on: false, slots: [{ mode: 'work', days: [1, 2, 3, 4, 5], from: '09:00', to: '18:00' }], otherwise: 'chill' };
}

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const minutesOf = (t) => { const m = TIME.exec(t); return m ? +m[1] * 60 + +m[2] : null; };

/** A saved (or imported) schedule made safe: bad slots and modes that no longer exist are dropped. */
export function cleanSchedule(raw, modeIds) {
  const ok = new Set(modeIds);
  const base = defaultSchedule();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...base, slots: base.slots.filter((s) => ok.has(s.mode)), otherwise: ok.has(base.otherwise) ? base.otherwise : '' };
  }
  const slots = (Array.isArray(raw.slots) ? raw.slots : [])
    .filter((s) => s && typeof s === 'object' && ok.has(s.mode) && minutesOf(s.from) != null && minutesOf(s.to) != null)
    .map((s) => ({
      mode: s.mode,
      days: [...new Set((Array.isArray(s.days) ? s.days : []).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b),
      from: s.from,
      to: s.to,
    }))
    .slice(0, MAX_SLOTS);
  return { on: raw.on === true, slots, otherwise: ok.has(raw.otherwise) ? raw.otherwise : '' };
}

function covers(slot, date) {
  const from = minutesOf(slot.from), to = minutesOf(slot.to);
  const day = date.getDay(), m = date.getHours() * 60 + date.getMinutes();
  const today = slot.days.includes(day);
  if (from === to) return today;
  if (from < to) return today && m >= from && m < to;
  // Past midnight: the evening part belongs to today, the early hours to the day before.
  return (today && m >= from) || (slot.days.includes((day + 6) % 7) && m < to);
}

/** The mode the schedule asks for at `date`, or null when it leaves the mode alone. */
export function modeAt(schedule, date) {
  for (const s of schedule?.slots || []) if (covers(s, date)) return s.mode;
  return schedule?.otherwise || null;
}

const floorMin = (date) => Math.floor(date.getTime() / MIN) * MIN;

/**
 * Names the scheduled stretch `date` falls in, like "work@<when it started>". It stays the same for
 * the whole stretch and changes when the next one begins, so the page can switch once per stretch
 * and leave a mode picked by hand alone until then. A schedule that never changes gives "mode@always".
 */
export function periodKey(schedule, date) {
  const mode = modeAt(schedule, date);
  let t = floorMin(date);
  for (let i = 0; i < WEEK_MIN; i++) {
    if (modeAt(schedule, new Date(t - MIN)) !== mode) return `${mode}@${t}`;
    t -= MIN;
  }
  return `${mode}@always`;
}

/** When the schedule next asks for something different: { mode, at } or null if it never does. */
export function nextChange(schedule, date) {
  const mode = modeAt(schedule, date);
  let t = floorMin(date);
  for (let i = 0; i < WEEK_MIN; i++) {
    t += MIN;
    const next = modeAt(schedule, new Date(t));
    if (next !== mode) return { mode: next, at: new Date(t) };
  }
  return null;
}
