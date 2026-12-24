// js/places.js: time zones for states, countries and towns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { regionZone, readPlace, pickPlace } from '../js/places.js';
import { answer } from '../js/answers.js';

const tz = (q) => regionZone(q)?.tz ?? null;
const town = (name, region, country, zone, people = 0, code = '', area = '') => ({ name, region, area, country, code, tz: zone, people });

test('states and provinces', () => {
  assert.deepEqual(regionZone('California'), { name: 'California, USA', tz: 'America/Los_Angeles' });
  assert.deepEqual(regionZone('texas'), { name: 'Most of Texas, USA', tz: 'America/Chicago' });
  assert.equal(tz('california usa'), 'America/Los_Angeles');
  assert.equal(tz('Québec'), 'America/Toronto');
  assert.equal(tz('madhya pradesh'), 'Asia/Kolkata');
  assert.equal(tz('Western Australia'), 'Australia/Perth');
  assert.equal(tz('bali'), 'Asia/Makassar');
  assert.equal(tz('washington dc'), 'America/New_York');
  assert.equal(tz('washington'), 'America/Los_Angeles');
});

test('every US state and its zone is one the browser accepts', () => {
  for (const s of ['alabama', 'alaska', 'arizona', 'hawaii', 'new york state', 'ohio', 'utah', 'wyoming', 'west virginia', 'dc'.replace('dc', 'washington dc')]) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: tz(s) }), s);
  }
});

test('countries', () => {
  assert.equal(tz('sweden'), 'Europe/Stockholm');
  assert.equal(tz('Sri Lanka'), 'Asia/Colombo');
  assert.equal(tz('turkey'), 'Europe/Istanbul');
  assert.equal(tz('kosovo'), 'Europe/Belgrade');
  assert.equal(tz('the netherlands'), 'Europe/Amsterdam');
  assert.equal(regionZone('usa').name, 'New York, USA');
  assert.equal(regionZone('brazil').name, 'Sao Paulo, Brazil');
  assert.equal(tz('atlantis'), null);
});

test('reading a place', () => {
  assert.deepEqual(readPlace('Paris, Texas'), [{ name: 'Paris', within: 'Texas' }]);
  assert.deepEqual(readPlace('paris texas'), [{ name: 'paris texas', within: '' }, { name: 'paris', within: 'texas' }]);
  assert.deepEqual(readPlace('sehore'), [{ name: 'sehore', within: '' }]);
});

test('picking the town meant', () => {
  const paris = [town('Paris', 'Île-de-France', 'France', 'Europe/Paris', 2138551, 'FR'), town('Paris', 'Texas', 'United States', 'America/Chicago', 24782, 'US'), town('Paris', 'Kentucky', 'United States', 'America/New_York', 9870, 'US')];
  assert.equal(pickPlace(paris, { name: 'paris' }).tz, 'Europe/Paris');
  assert.deepEqual(pickPlace(paris, { name: 'paris', within: 'texas' }), { name: 'Paris, Texas, USA', tz: 'America/Chicago', exact: true, people: 24782 });
  assert.equal(pickPlace(paris, { name: 'paris', within: 'ky' }).tz, 'America/New_York');
  assert.equal(pickPlace(paris, { name: 'paris', within: 'japan' }), null);
  // Same country, same clock: which one doesn't matter.
  const manali = [town('Manali', 'Tamil Nadu', 'India', 'Asia/Kolkata', 35248), town('Manali', 'Himachal Pradesh', 'India', 'Asia/Kolkata', 8096)];
  assert.equal(pickPlace(manali, { name: 'manali' }).name, 'Manali, India');
  // The biggest of the namesakes, not the first listed; accents don't matter.
  assert.equal(pickPlace([town('Springfield', 'Ohio', 'United States', 'America/New_York', 59680), town('Springfield', 'Missouri', 'United States', 'America/Chicago', 170188)], { name: 'springfield' }).tz, 'America/Chicago');
  assert.equal(pickPlace([town('Bhopāl', 'Madhya Pradesh', 'India', 'Asia/Kolkata')], { name: 'bhopal' }).exact, true);
  assert.equal(pickPlace([], { name: 'zzqq' }), null);
});

test('only a clear "time in …" question asks for a lookup', () => {
  const now = new Date(Date.UTC(2026, 11, 19, 12, 0));
  const asks = [];
  const zone = (name, asked) => { asks.push([name, asked]); return asked ? { look: name } : null; };
  const a = answer('time in sehore', { zone, now });
  assert.equal(a.need, 'place');
  assert.equal(a.look, 'sehore');
  assert.equal(answer('what time is it in sehore?', { zone, now }).look, 'sehore');
  assert.equal(answer('current time in sehore right now', { zone, now }).look, 'sehore');
  assert.equal(answer('prime time', { zone, now }), null);
  assert.deepEqual(asks.at(-1), ['prime', false]);
});
