// js/reminders.js: reading a time out of "call mum at 6pm", the quick picks, and the labels.
import test from 'node:test';
import assert from 'node:assert/strict';

const { parseWhen, presets, fmtWhen, cleanList, fromBackup, pending, due } = await import('../js/reminders.js');

// Thursday 17 Dec 2026, 2:00 pm local time.
const NOW = new Date(2026, 11, 17, 14, 0);
const when = (t, now = NOW) => parseWhen(t, now);
const hm = (d) => d && `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

test('times of day', () => {
  assert.deepEqual([when('call mum at 6pm').text, hm(when('call mum at 6pm').at)], ['Call mum', '17 18:00']);
  assert.equal(hm(when('standup 6:30 pm').at), '17 18:30');
  assert.equal(hm(when('deploy at 18:45').at), '17 18:45');
  assert.equal(hm(when('lunch at noon').at), '18 12:00'); // noon has passed today
  assert.equal(hm(when('stretch at 9am').at), '18 9:00');
});

test('"at 6" with no am/pm picks the next one to come', () => {
  assert.equal(hm(when('call at 6').at), '17 18:00');
  assert.equal(hm(when('call at 1').at), '18 1:00');
  assert.equal(hm(when('call at 6', new Date(2026, 11, 17, 5, 0)).at), '17 6:00');
});

test('a dot is only a time after "at" or "by", or with am/pm', () => {
  assert.deepEqual(when('lunch cost 12.50'), { text: 'Lunch cost 12.50', at: null });
  assert.equal(when('pay 9.30 to sam').at, null);
  assert.equal(hm(when('call at 6.30').at), '17 18:30');
  assert.equal(hm(when('leave by 6.30').at), '17 18:30');
  assert.equal(hm(when('leave 6.30pm').at), '17 18:30');
  assert.equal(hm(when('leave 18:30').at), '17 18:30'); // a colon is always a time
  // A price and a time in one line: the time is read, the price stays.
  assert.deepEqual([when('pay 12.50 at 6pm').text, hm(when('pay 12.50 at 6pm').at)], ['Pay 12.50', '17 18:00']);
});

test('in a while', () => {
  assert.equal(hm(when('tea in 20 min').at), '17 14:20');
  assert.equal(hm(when('check oven in an hour').at), '17 15:00');
  assert.equal(hm(when('break in half an hour').at), '17 14:30');
  assert.equal(hm(when('move car in 2 hours').at), '17 16:00');
  assert.equal(when('tea in 20 min').text, 'Tea');
});

test('days', () => {
  assert.equal(hm(when('pay rent tomorrow').at), '18 9:00');
  assert.equal(hm(when('pay rent tomorrow at 5').at), '18 17:00');
  assert.equal(hm(when('movie tonight').at), '17 20:00');
  assert.equal(hm(when('gym this evening').at), '17 18:00');
  assert.equal(hm(when('review on friday').at), '18 9:00');
  assert.equal(hm(when('review thursday at 4pm').at), '24 16:00'); // today is Thursday: next week's
  assert.equal(when('review on friday').text, 'Review');
  assert.equal(hm(when('demo on fri at 3pm').at), '18 15:00');
});

test('the reminder words come off and plain text has no time', () => {
  assert.equal(when('remind me to water plants in 10 min').text, 'Water plants');
  assert.deepEqual(when('buy milk'), { text: 'Buy milk', at: null });
  assert.equal(when('put on sun cream').at, null);       // "sun" is not Sunday
  assert.equal(when('good morning team').at, null);
  assert.equal(when('at 99').at, null);
});

test('quick picks are all later than now', () => {
  for (const h of [8, 14, 17, 19, 23]) {
    const now = new Date(2026, 11, 17, h, 30);
    for (const p of presets(now)) assert.ok(p.at > now, `${p.label} at ${h}:30`);
  }
  assert.ok(!presets(new Date(2026, 11, 17, 21, 0)).some((p) => p.id === 'eve'));
});

test('labels', () => {
  assert.equal(fmtWhen(new Date(2026, 11, 17, 18, 0), NOW), 'today 6 pm');
  assert.equal(fmtWhen(new Date(2026, 11, 18, 9, 30), NOW), 'tomorrow 9:30 am');
  assert.equal(fmtWhen(new Date(2026, 11, 19, 9, 0), NOW), 'Sat 9 am');
  assert.equal(fmtWhen(new Date(2027, 0, 2, 9, 0), NOW), 'Sat 2 Jan 2027 9 am');
});

test('a backup only brings in complete reminders, with only known fields', () => {
  const at = +NOW;
  assert.deepEqual(fromBackup({ asked: true, list: [
    { id: 'a1', text: 'Call mum', at, done: false, extra: 'no' },
    { id: 'b2', text: 'Rent', at, done: true, doneAt: at },
    { id: 'a1', text: 'Same id', at },
    { id: '"><img src=x>', text: 'Bad id', at },
    { id: 'c3', text: ' ', at }, { id: 'd4', text: 'No time' }, { id: 'e5', text: 'Not a date', at: 1e300 },
    { id: 'f6', text: 'x'.repeat(500), at }, null, 'text',
  ] }), [
    { id: 'a1', text: 'Call mum', at, done: false },
    { id: 'b2', text: 'Rent', at, done: true, doneAt: at },
    { id: 'f6', text: 'x'.repeat(160), at, done: false },
  ]);
  assert.deepEqual(fromBackup(undefined), []);
  assert.deepEqual(fromBackup({ list: 'nope' }), []);
});

test('saved lists are tidied and sorted', () => {
  const t = +NOW;
  const list = cleanList({ list: [
    { id: 'b', text: 'Later', at: t + 5e6 },
    { id: 'a', text: 'Soon', at: t - 1000 },
    { id: 'old', text: 'Done long ago', at: t - 2 * 864e5, done: true },
    { id: 'bad', at: 'nope' },
  ] }, t);
  assert.deepEqual(list.map((r) => r.id), ['a', 'b']);
  assert.deepEqual(due(list, t).map((r) => r.id), ['a']);
  assert.equal(pending(list).length, 2);
  assert.deepEqual(cleanList(undefined), []);
});
