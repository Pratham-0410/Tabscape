// js/barpos.js: where the app bar sits, and which edge it snaps to after a drag.
import test from 'node:test';
import assert from 'node:assert/strict';

const { normalizeBarPos, nearestEdge, isVertical } = await import('../js/barpos.js');

test('unknown or missing positions fall back to the bottom', () => {
  assert.equal(normalizeBarPos(undefined), 'bottom');
  assert.equal(normalizeBarPos('middle'), 'bottom');
  for (const p of ['bottom', 'top', 'left', 'right']) assert.equal(normalizeBarPos(p), p);
});

test('only the side positions stand the bar up', () => {
  assert.equal(isVertical('left'), true);
  assert.equal(isVertical('right'), true);
  assert.equal(isVertical('bottom'), false);
  assert.equal(isVertical('top'), false);
});

test('a drop snaps to the nearest edge', () => {
  const W = 1600, H = 900;
  assert.equal(nearestEdge(800, 880, W, H), 'bottom');
  assert.equal(nearestEdge(800, 20, W, H), 'top');
  assert.equal(nearestEdge(30, 450, W, H), 'left');
  assert.equal(nearestEdge(1570, 450, W, H), 'right');
});

test('edges are compared as a share of the screen, and ties go to the bottom', () => {
  // 100px from the left of a 1600px screen (6%) beats 100px from the bottom of 900px (11%).
  assert.equal(nearestEdge(100, 800, 1600, 900), 'left');
  assert.equal(nearestEdge(800, 450, 1600, 900), 'bottom'); // dead centre
  assert.equal(nearestEdge(-50, 9999, 1600, 900), 'bottom'); // off screen is clamped
  assert.equal(nearestEdge(10, 10, 0, 0), 'bottom');
});
