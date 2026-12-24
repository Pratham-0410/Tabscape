// js/answers.js: instant answers in the search bar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, calc, fmtNum } from '../js/answers.js';

const val = (q, opts) => answer(q, opts)?.value ?? null;
const copy = (q, opts) => answer(q, opts)?.copy ?? null;

test('sums', () => {
  assert.equal(val('12*8.5'), '102');
  assert.equal(val('2 + 3 * 4'), '14');
  assert.equal(val('(2+3)*4'), '20');
  assert.equal(val('2^10'), '1,024');
  assert.equal(val('-2^2'), '-4');
  assert.equal(val('10-3'), '7');
  assert.equal(val('7/2'), '3.5');
  assert.equal(val('0.1+0.2'), '0.3');
  assert.equal(val('3 x 4'), '12');
  assert.equal(val('6 × 7'), '42');
  assert.equal(val('1,000 * 3'), '3,000');
  assert.equal(val('15% of 240'), '36');
  assert.equal(val('10 mod 3'), '1');
  assert.equal(val('5!'), '120');
  assert.equal(val('2+2='), '4');
  assert.equal(copy('1000*1000'), '1000000');
});

test('functions and constants', () => {
  assert.equal(val('sqrt(16)'), '4');
  assert.equal(val('sqrt 2'), '1.4142135624');
  assert.equal(val('2pi'), '6.2831853072');
  assert.equal(val('round(2.6)'), '3');
  assert.equal(val('log(1000)'), '3');
});

test('not sums: plain numbers, words, dates, phone numbers, half-typed', () => {
  for (const q of ['42', 'pi', '-5', 'youtube', 'notion', '2026-12-19', '19/12/2026', '555-0134', '2+', '(2', '1/0', 'e', 'hello world', '!so 1+1', 'a-b'])
    assert.equal(answer(q), null, q);
});

test('unit conversions', () => {
  assert.equal(val('5 km in miles'), '3.10686 mi');
  assert.equal(val('5km to mi'), '3.10686 mi');
  assert.equal(val('10 kg in lb'), '22.0462 lb');
  assert.equal(val('100 c to f'), '212 °F');
  assert.equal(val('32 f in celsius'), '0 °C');
  assert.equal(val('0 k in c'), '-273.15 °C');
  assert.equal(val('1 gb in mb'), '1,000 MB');
  assert.equal(val('2 hours in minutes'), '120 min');
  assert.equal(val('6 ft in cm'), '182.88 cm');
  assert.equal(val('100 km/h in mph'), '62.1371 mph');
  assert.equal(val('1 cup in ml'), '236.588 ml');
  assert.equal(val('2*3 km in m'), '6,000 m');
  assert.equal(answer('5 km in miles').detail, '5 km =');
  assert.equal(copy('5 km in miles'), '3.10686');
});

test('units that do not mix, or that we do not know, give nothing', () => {
  assert.equal(answer('5 km in kg'), null);
  assert.equal(answer('100 usd in inr'), null);
  assert.equal(answer('5 foo in bar'), null);
});

test('time somewhere else', () => {
  const zone = (n) => ({ tokyo: { name: 'Tokyo', tz: 'Asia/Tokyo' }, utc: { name: 'UTC', tz: 'UTC' } }[n] || null);
  const now = new Date(Date.UTC(2026, 11, 19, 12, 0)); // 12:00 UTC is 21:00 in Tokyo
  const a = answer('time in tokyo', { zone, now });
  assert.equal(a.kind, 'time');
  assert.equal(a.value, '9:00 pm');
  assert.match(a.detail, /^Tokyo · Sat 19 Dec · /);
  assert.equal(answer('Tokyo time', { zone, now }).value, '9:00 pm');
  assert.equal(answer('what is the time in utc?', { zone, now }).value, '12:00 pm');
  assert.equal(answer('time in atlantis', { zone, now }), null);
  assert.equal(answer('prime time', { zone, now }), null);
});

test('number formatting', () => {
  assert.equal(fmtNum(1234567.891), '1,234,567.891');
  assert.equal(fmtNum(1e20), '1e+20');
  assert.equal(fmtNum(Infinity), null);
  assert.equal(calc('1/0'), null);
});
