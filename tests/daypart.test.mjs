// js/daypart.js: which wallpaper a mode shows at each time of day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { partAt, defaultWallTimes, cleanWallTimes, wallForTime, forgetWall } from '../js/daypart.js';

const at = (h, m = 0) => new Date(2026, 11, 19, h, m);

test('parts of the day', () => {
  assert.equal(partAt(at(4, 59)), 'night');
  assert.equal(partAt(at(5)), 'morning');
  assert.equal(partAt(at(10, 59)), 'morning');
  assert.equal(partAt(at(11)), 'day');
  assert.equal(partAt(at(17)), 'evening');
  assert.equal(partAt(at(20)), 'night');
  assert.equal(partAt(at(0)), 'night');
});

test('off means no change, on picks the part of the day', () => {
  const wt = { ...defaultWallTimes(), on: true };
  assert.equal(wallForTime(defaultWallTimes(), at(9)), null);
  assert.equal(wallForTime(undefined, at(9)), null);
  assert.equal(wallForTime(wt, at(9)), 'mist');
  assert.equal(wallForTime(wt, at(13)), 'glen');
  assert.equal(wallForTime(wt, at(18)), 'dusk');
  assert.equal(wallForTime(wt, at(23)), 'builtin');
});

test('saved values are tidied', () => {
  assert.deepEqual(cleanWallTimes(null), defaultWallTimes());
  assert.deepEqual(cleanWallTimes({ on: 'yes', day: 'w_abc', night: 5 }), { on: false, morning: 'mist', day: 'w_abc', evening: 'dusk', night: 'builtin' });
});

test('a deleted wallpaper falls back to Mountains', () => {
  const wt = { on: true, morning: 'w1', day: 'glen', evening: 'w1', night: 'builtin' };
  assert.deepEqual(forgetWall(wt, 'w1'), { on: true, morning: 'builtin', day: 'glen', evening: 'builtin', night: 'builtin' });
});
