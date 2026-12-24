// js/palette.js: the glass strength slider and the wallpaper tint for the panels' glass.
import test from 'node:test';
import assert from 'node:assert/strict';
import { glassStrength, glassTint, rgbToHsl } from '../js/palette.js';

test('the middle of the slider is the original glass, and it rises toward dark', () => {
  assert.equal(glassStrength(50), 1);
  let last = -1;
  for (let v = 0; v <= 100; v += 5) { const k = glassStrength(v); assert.ok(k > last); last = k; }
  assert.ok(glassStrength(0) >= 0.5 && glassStrength(100) <= 1.4);
  assert.equal(glassStrength('nope'), 1);
  assert.equal(glassStrength(-20), glassStrength(0));
});

test('a tint is a valid dark colour for any wallpaper colour', () => {
  for (const hex of ['#ffffff', '#ff0000', '#ffd6aa', '#00ff88', '#000000', '#7a86ff']) {
    const t = glassTint(hex).split(' ').map(Number);
    assert.equal(t.length, 3);
    t.forEach((v) => assert.ok(Number.isInteger(v) && v >= 0 && v <= 255));
    assert.ok(rgbToHsl(...t)[2] <= 0.165, `${hex} stays dark`);
  }
  assert.notEqual(glassTint('#ffd6aa'), glassTint('#aad6ff')); // warm and cool differ
});

test('bad colours fall back to the plain glass', () => {
  assert.equal(glassTint(undefined), '8 12 14');
  assert.equal(glassTint('red'), '8 12 14');
});
