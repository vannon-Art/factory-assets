// fx/scanlines.png - thin horizontal CRT lines, tileable.
//
// Period 8 divides 1024. The line axis sits at k*8 - 0.5, which puts the two
// rows of each line at the same distance from the axis, and puts row 0 and row
// 1023 on the same phase. The pattern does not vary with x, so the left and
// right columns match trivially.

import { cornerMask, createCanvas, floorAlpha } from './util.mjs';

export const SEED = 1808;
const PERIOD = 8;
const LEVEL = 62; // alpha of a line row, 0..255

export function build(size, seed = SEED) {
  void seed;
  const canvas = createCanvas(size);
  for (let y = 0; y < size; y += 1) {
    const py = ((y + 0.5) % PERIOD + PERIOD) % PERIOD;
    const d = Math.min(py, PERIOD - py);
    if (d > 0.5) continue;
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      canvas[i] = 255;
      canvas[i + 1] = 255;
      canvas[i + 2] = 255;
      canvas[i + 3] = LEVEL;
    }
  }
  cornerMask(canvas, size, Math.round(size * 0.11));
  floorAlpha(canvas);
  return canvas;
}

export default build;
