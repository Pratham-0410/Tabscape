// Where the app bar sits: along the bottom (the default), the top, or standing up on the left or
// right edge. Kept apart from app.js so the rules can be tested without a browser.

export const BAR_POSITIONS = ['bottom', 'top', 'left', 'right'];

/** A saved value, or 'bottom' for anything unknown (older saves have no value at all). */
export function normalizeBarPos(v) {
  return BAR_POSITIONS.includes(v) ? v : 'bottom';
}

export const isVertical = (pos) => pos === 'left' || pos === 'right';

/**
 * The screen edge nearest to a point, for dropping the bar after dragging it.
 * Distances are measured as a share of the width or height, so a wide screen doesn't
 * favour the top and bottom.
 */
export function nearestEdge(x, y, width, height) {
  if (!(width > 0) || !(height > 0)) return 'bottom';
  const fx = Math.min(1, Math.max(0, x / width));
  const fy = Math.min(1, Math.max(0, y / height));
  const d = { bottom: 1 - fy, top: fy, left: fx, right: 1 - fx };
  // Ties go to the bottom, then the sides, so the usual spot wins when in doubt.
  return ['bottom', 'left', 'right', 'top'].reduce((best, k) => (d[k] < d[best] ? k : best), 'bottom');
}
