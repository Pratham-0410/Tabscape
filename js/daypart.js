// Wallpaper by time of day: each mode can show a different wallpaper in the morning, during the
// day, in the evening and at night. Saved on the mode as
//   wallTimes: { on, morning, day, evening, night }   (each a wallpaper id)
// No browser APIs here, so tests run in Node.

// Start hours. Night runs past midnight until morning starts.
export const PARTS = [
  { id: 'morning', label: 'Morning', from: 5 },
  { id: 'day', label: 'Day', from: 11 },
  { id: 'evening', label: 'Evening', from: 17 },
  { id: 'night', label: 'Night', from: 20 },
];

/** The part of the day at a moment: 'morning' | 'day' | 'evening' | 'night'. */
export function partAt(date = new Date()) {
  const h = date.getHours();
  let cur = 'night';
  for (const p of PARTS) if (h >= p.from) cur = p.id;
  return cur;
}

/** A starting set: soft light in the morning, green by day, dusk in the evening, the mountains at night. */
export function defaultWallTimes() {
  return { on: false, morning: 'mist', day: 'glen', evening: 'dusk', night: 'builtin' };
}

/** A saved value made safe: missing or bad parts get the default wallpaper for that part. */
export function cleanWallTimes(raw) {
  const d = defaultWallTimes();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
  const out = { on: raw.on === true };
  for (const p of PARTS) out[p.id] = typeof raw[p.id] === 'string' && raw[p.id] ? raw[p.id] : d[p.id];
  return out;
}

/** The wallpaper a mode should show now, or null when it doesn't change with the time. */
export function wallForTime(wallTimes, date = new Date()) {
  if (!wallTimes?.on) return null;
  return cleanWallTimes(wallTimes)[partAt(date)];
}

/**
 * A wallpaper was chosen for a mode (from the grid, a photo of your own, or the 3D engine). When it
 * changes with the time of day, it's saved for one part: the given one, or the current one. Without
 * this, the schedule would put the old wallpaper back. Returns true when it should show now.
 */
export function chooseWall(mode, id, part = null, date = new Date()) {
  if (!mode.wallTimes?.on) return true;
  const now = partAt(date);
  const to = PARTS.some((p) => p.id === part) ? part : now;
  mode.wallTimes = { ...cleanWallTimes(mode.wallTimes), [to]: id };
  return to === now;
}

/** Every part using a wallpaper that's gone falls back to Mountains. */
export function forgetWall(wallTimes, id) {
  if (!wallTimes) return wallTimes;
  const out = { ...wallTimes };
  for (const p of PARTS) if (out[p.id] === id) out[p.id] = 'builtin';
  return out;
}
