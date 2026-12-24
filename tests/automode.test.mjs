// Switch by time of day: which mode a moment asks for, and when the page may switch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSchedule, modeAt, periodKey, nextChange, defaultSchedule, MAX_SLOTS } from '../js/automode.js';

// Local times. 2026-12-14 is a Monday.
const at = (day, hh, mm = 0) => new Date(2026, 11, 14 + day, hh, mm); // day 0 = Monday … 6 = Sunday
const work = { on: true, slots: [{ mode: 'work', days: [1, 2, 3, 4, 5], from: '09:00', to: '18:00' }], otherwise: 'chill' };

test('weekday hours are Work, everything else Chill', () => {
  assert.equal(modeAt(work, at(0, 9)), 'work');
  assert.equal(modeAt(work, at(0, 17, 59)), 'work');
  assert.equal(modeAt(work, at(0, 18)), 'chill'); // `to` is the first minute after
  assert.equal(modeAt(work, at(0, 8, 59)), 'chill');
  assert.equal(modeAt(work, at(5, 11)), 'chill'); // Saturday
});

test('a slot past midnight belongs to the day it starts', () => {
  const late = { on: true, slots: [{ mode: 'night', days: [6], from: '22:00', to: '06:00' }], otherwise: 'chill' };
  assert.equal(modeAt(late, at(4, 23)), 'chill'); // Friday 23:00: Friday isn't ticked
  assert.equal(modeAt(late, at(5, 23)), 'night'); // Saturday 23:00
  assert.equal(modeAt(late, at(6, 5, 59)), 'night'); // Sunday early hours, from Saturday
  assert.equal(modeAt(late, at(6, 6)), 'chill');
});

test('same from and to means the whole day; first slot wins', () => {
  const s = { slots: [{ mode: 'a', days: [0], from: '00:00', to: '00:00' }, { mode: 'b', days: [0, 1], from: '10:00', to: '12:00' }], otherwise: '' };
  assert.equal(modeAt(s, at(6, 11)), 'a'); // Sunday: first slot covers it
  assert.equal(modeAt(s, at(0, 11)), 'b');
  assert.equal(modeAt(s, at(0, 13)), null); // otherwise '' leaves the mode alone
});

test('the period key holds for a whole stretch and changes at its edges', () => {
  const k1 = periodKey(work, at(0, 9, 5)), k2 = periodKey(work, at(0, 17, 30));
  assert.equal(k1, k2);
  assert.match(k1, /^work@/);
  assert.notEqual(periodKey(work, at(0, 18, 1)), k1);
  // The same mode on another day is a new stretch, so a choice made by hand on Monday doesn't carry over.
  assert.notEqual(periodKey(work, at(1, 10)), k1);
  // Chill from Friday 18:00 to Monday 09:00 is one stretch.
  assert.equal(periodKey(work, at(4, 19)), periodKey(work, at(6, 12)));
});

test('a schedule that never changes has a fixed key and no next change', () => {
  const always = { slots: [], otherwise: 'chill' };
  assert.equal(periodKey(always, at(0, 10)), 'chill@always');
  assert.equal(periodKey(always, at(3, 22)), 'chill@always');
  assert.equal(nextChange(always, at(0, 10)), null);
});

test('next change finds the coming edge, across the weekend', () => {
  const n1 = nextChange(work, at(0, 10));
  assert.equal(n1.mode, 'chill');
  assert.equal(n1.at.getTime(), at(0, 18).getTime());
  const n2 = nextChange(work, at(4, 20)); // Friday evening → Monday 09:00
  assert.equal(n2.mode, 'work');
  assert.equal(n2.at.getTime(), at(7, 9).getTime());
});

test('cleanSchedule drops bad slots and missing modes', () => {
  const raw = {
    on: true,
    otherwise: 'gone',
    slots: [
      { mode: 'work', days: [5, 1, 1, 9, 'x'], from: '09:00', to: '18:00' },
      { mode: 'gone', days: [1], from: '09:00', to: '10:00' },
      { mode: 'work', days: [1], from: '9am', to: '10:00' },
      null,
    ],
  };
  const c = cleanSchedule(raw, ['chill', 'work']);
  assert.deepEqual(c, { on: true, otherwise: '', slots: [{ mode: 'work', days: [1, 5], from: '09:00', to: '18:00' }] });
  const many = cleanSchedule({ slots: Array(10).fill({ mode: 'work', days: [1], from: '01:00', to: '02:00' }) }, ['work']);
  assert.equal(many.slots.length, MAX_SLOTS);
  assert.equal(many.on, false);
});

test('a missing schedule starts off, with Work on weekdays', () => {
  const c = cleanSchedule(undefined, ['chill', 'work']);
  assert.deepEqual(c, defaultSchedule());
  assert.equal(c.on, false);
});
