// js/assist.js: answers about your own day, from a snapshot of Tabscape's data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { assist, parseDay } from '../js/assist.js';

// Saturday 19 December 2026, 10:00 local time.
const NOW = new Date(2026, 11, 19, 10, 0);
const at = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m);
const iso = (d, h) => `2026-12-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:00`;
const ask = (q, data = {}, now = NOW) => assist(q, data, now);

/* ---------- dates ---------- */

test('days until a date', () => {
  assert.equal(ask('days until 25 dec').value, '6 days');
  assert.equal(ask('how many days until christmas?').value, '6 days');
  assert.equal(ask('days until dec 20').value, 'Tomorrow');
  assert.equal(ask('days until 1 jan').detail, 'until Fri 1 Jan 2027');
  assert.equal(ask('until friday').value, '6 days');
  assert.equal(ask('days until 2027-03-01').copy, '72');
});

test('dates from now, weekdays and week numbers', () => {
  assert.equal(ask('in 10 days').value, 'Tue 29 Dec');
  assert.equal(ask('2 weeks from now').value, 'Sat 2 Jan 2027');
  assert.equal(ask('3 days ago').value, 'Wed 16 Dec');
  assert.equal(ask('what day is 1 jan').value, 'Friday');
  assert.equal(ask('week number').value, 'Week 51');
  assert.match(ask("what's the date").value, /Saturday 19 December 2026/);
});

test('parseDay', () => {
  assert.equal(parseDay('friday', NOW).getDate(), 25);
  assert.equal(parseDay('saturday', NOW).getDate(), 26); // a Saturday asked on a Saturday is next week's
  assert.equal(parseDay('march 3rd', NOW).getFullYear(), 2027);
  assert.equal(parseDay('31 feb', NOW), null);
  assert.equal(parseDay('banana', NOW), null);
});

test('ordinary searches are left alone', () => {
  for (const q of ['youtube', 'today', 'tomorrow', 'date', 'week', 'netflix', 'work', 'notion', 'task manager', 'rainbow six', 'weather app download', 'leetcode', 'todoist'])
    assert.equal(ask(q), null, q);
});

/* ---------- weather ---------- */

const weather = {
  temp: 21.4, feels: 18, code: 2, place: 'Pune',
  hourly: [9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => ({ time: iso(19, h), rain: h >= 15 ? 70 : 10 })),
  daily: [
    { date: '2026-12-19', high: 24, low: 13, code: 61, rain: 70, sunrise: iso(19, 7), sunset: '2026-12-19T18:05' },
    { date: '2026-12-20', high: 22, low: 12, code: 1, rain: 5, sunrise: iso(20, 7), sunset: '2026-12-20T18:06' },
    { date: '2026-12-21', high: 20, low: 11, code: 3, rain: 45 },
  ],
};
const describe = (c) => ({ 1: 'Clear', 2: 'Partly cloudy', 3: 'Cloudy', 61: 'Rain' }[c] || 'Fine');

test('rain today looks at the hours left', () => {
  const a = ask('will it rain today?', { weather, describe });
  assert.equal(a.value, 'Yes, from 3 pm');
  assert.match(a.detail, /up to 70%.*umbrella · Pune/);
  assert.equal(ask('umbrella', { weather, describe }).value, 'Yes, from 3 pm');
  assert.equal(ask('rain tomorrow', { weather, describe }).value, 'No rain expected');
  assert.equal(ask('rain this week', { weather, describe }).value, 'Rain likely today');
});

test('weather, sunrise and sunset', () => {
  assert.equal(ask('weather', { weather, describe }).value, '21° Partly cloudy');
  assert.match(ask('weather', { weather, describe }).detail, /^Now · feels 18° · 24° \/ 13° today · rain 70%/);
  assert.equal(ask('weather tomorrow', { weather, describe }).value, '22° / 12°');
  assert.equal(ask('sunset', { weather, describe }).value, '6:05 pm');
  assert.equal(ask('sunset', { weather, describe }, at(19, 19)).detail, 'Sunset tomorrow · Pune'); // today's has gone
});

test('weather not loaded, not set up, or offline', () => {
  assert.equal(ask('weather').need, 'weather');
  assert.deepEqual(ask('rain', { weather: null }).act, { type: 'settings', section: 'weather' });
  assert.match(ask('rain', { weather: false }).value, /Couldn’t/);
});

/* ---------- to-dos and notes ---------- */

test('adding a to-do is an action', () => {
  const a = ask('todo buy milk', { todos: [{ title: 'Home', items: [] }] });
  assert.deepEqual(a.act, { type: 'todo-add', text: 'Buy milk' });
  assert.equal(a.detail, 'Add to Home');
  assert.deepEqual(ask('add call bank to my todo').act, { type: 'todo-add', text: 'Call bank' });
  assert.deepEqual(ask('remind me to water plants').act, { type: 'todo-add', text: 'Water plants' });
  assert.equal(ask('todo buy milk').detail, 'Add to a new To-do widget');
});

test('the to-do list', () => {
  const todos = [{ title: 'Home', items: [{ text: 'Milk', done: false }, { text: 'Gym', done: true }] }, { title: 'Work', items: [{ text: 'PR review', done: false }] }];
  const a = ask('todos', { todos });
  assert.equal(a.value, '2 things to do');
  assert.deepEqual(a.lines, ['Milk', 'PR review']);
  assert.equal(ask('my tasks', { todos: [{ title: 'Home', items: [] }] }).value, 'All done');
});

test('notes: save, find, list', () => {
  assert.deepEqual(ask('note: Call Mum at 6').act, { type: 'note-add', text: 'Call Mum at 6' });
  const notes = [
    { id: 'a', title: 'Pasta recipe', body: 'garlic, chilli', at: 1 },
    { id: 'b', title: '', body: 'Trip ideas\nGoa, recipe for fish curry', at: 2, star: true },
  ];
  const f = ask('notes recipe', { notes });
  assert.equal(f.value, 'Pasta recipe'); // a title match beats a body match
  assert.equal(f.detail, '2 notes match');
  assert.deepEqual(f.act, { type: 'open-notes', id: 'a' });
  assert.equal(ask('find notes goa', { notes }).value, 'Trip ideas');
  assert.equal(ask('notes zebra', { notes }).value, 'No notes match');
  assert.equal(ask('my notes', { notes }).value, '2 notes');
  assert.equal(ask('notes recipe').need, 'notes');
});

/* ---------- calendar and contests ---------- */

const events = [
  { title: 'Standup', start: at(19, 10, 30), end: at(19, 10, 45), url: 'https://meet.example/x' },
  { title: 'Lunch with Sam', start: at(19, 13), end: at(19, 14), loc: 'Cafe' },
  { title: 'Holiday', start: at(20), allDay: true },
  { title: 'Earlier', start: at(19, 8), end: at(19, 9) },
];

test('next meeting, today, tomorrow', () => {
  const n = ask('next meeting', { events });
  assert.equal(n.value, 'Standup');
  assert.match(n.detail, /^in 30 min · 10:30 am/);
  assert.equal(n.url, 'https://meet.example/x');
  const t = ask("what's on today", { events });
  assert.equal(t.value, '2 events left');
  assert.deepEqual(t.lines, ['10:30 am · Standup', '1:00 pm · Lunch with Sam']);
  assert.deepEqual(ask('tomorrow events', { events }).lines, ['All day · Holiday']);
});

test('am I free', () => {
  assert.equal(ask('am i free at 1:30', { events }).value, 'Busy');
  const f = ask('am i free at 11', { events });
  assert.equal(f.value, 'Free');
  assert.match(f.detail, /until Lunch with Sam at 1:00 pm/);
});

test('calendar not connected or not loaded', () => {
  assert.equal(ask('next meeting').need, 'events');
  assert.equal(ask('next meeting', { events: null }).value, 'No calendar connected');
});

test('next contest', () => {
  const contests = [
    { site: 'leetcode', name: 'Weekly Contest 480', start: at(20, 8).getTime(), len: 90 * 60e3, url: 'https://leetcode.com/contest/weekly-contest-480/' },
    { site: 'codeforces', name: 'Round 999 (Div. 2)', start: at(19, 20, 5).getTime(), len: 2 * 3600e3, url: 'https://codeforces.com/contests/999' },
    { site: 'codeforces', name: 'Old round', start: at(18, 20).getTime(), len: 3600e3, url: 'x' },
  ];
  const a = ask('next contest', { contests });
  assert.equal(a.value, 'Round 999 (Div. 2)');
  assert.match(a.detail, /^Codeforces · in 10 h 5 min/);
  assert.equal(a.url, 'https://codeforces.com/contests/999');
  assert.equal(ask('leetcode contest', { contests }).value, 'Weekly Contest 480');
  assert.equal(ask('next contest').need, 'contests');
});

/* ---------- modes and Keep watching ---------- */

const modes = [{ id: 'chill', name: 'Chill' }, { id: 'work', name: 'Work' }];
const schedule = { on: true, slots: [{ mode: 'work', days: [1, 2, 3, 4, 5], from: '09:00', to: '18:00' }], otherwise: 'chill' };

test('switching modes and the schedule', () => {
  assert.deepEqual(ask('work mode', { modes, activeMode: 'chill' }).act, { type: 'mode', id: 'work' });
  assert.deepEqual(ask('switch to work', { modes, activeMode: 'chill' }).act, { type: 'mode', id: 'work' });
  assert.equal(ask('chill mode', { modes, activeMode: 'chill' }).value, 'You’re in Chill');
  const monday = new Date(2026, 11, 21, 11, 0);
  assert.equal(ask('when does work end', { modes, schedule }, monday).value, 'Work ends 6:00 pm');
  assert.equal(ask('when does work start', { modes, schedule }).value, 'Work starts Monday 9:00 am');
  assert.equal(ask('when does work end', { modes, schedule: { ...schedule, on: false } }).value, 'No schedule set');
});

test('continue watching', () => {
  const watch = [{ title: 'Dark', service: 'Netflix', episode: 'S2 E3', position: 600, duration: 3000, url: 'https://www.netflix.com/watch/1' }];
  const a = ask('continue', { watch });
  assert.equal(a.value, 'Dark');
  assert.equal(a.detail, 'Netflix · S2 E3 · 40 min left');
  assert.equal(a.url, 'https://www.netflix.com/watch/1');
  assert.equal(ask('continue', { watch: [] }).value, 'Nothing to continue');
});

test('"remind me to … at a time" sets a reminder; without a time it is still a to-do', () => {
  const a = ask('remind me to call mum at 6pm');
  assert.equal(a.act.type, 'reminder-add');
  assert.equal(a.act.text, 'Call mum');
  assert.equal(a.act.at, +at(19, 18));
  assert.equal(a.detail, 'Remind me today 6 pm');
  assert.equal(ask('remind me to stretch in 30 min').act.at, +at(19, 10, 30));
  assert.equal(ask('remind me to water plants').act.type, 'todo-add');
});
