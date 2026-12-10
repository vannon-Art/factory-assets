// fx/fog-vignette.png - fog that eats the frame edges. The fog reaches in from
// the nearest frame edge, but how far it reaches is driven by a slow drift field
// (25 to 175 px), so it comes in as banks and tongues and not as a border. A
// finer grain field breaks the density up.
//
// This is the one overlay that is allowed to reach the frame corners.
// Scenes: stairwell, door-alley, rooftop-night.

import { clamp, createCanvas, easeTail, fbm, floorAlpha } from './util.mjs';

export const SEED = 1404;
const DEPTH_BASE = 25;
const DEPTH_SPREAD = 150;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const last = size - 1;

  for (let y = 0; y < size; y += 1) {
    const ey = Math.min(y, last - y);
    for (let x = 0; x < size; x += 1) {
      const edge = Math.min(ey, x, last - x);
      const macro = fbm((x / size) * 3.2, (y / size) * 3.2, seed, 3);
      const depth = DEPTH_BASE + DEPTH_SPREAD * Math.pow(macro, 1.4);
      if (edge >= depth) continue;
      const base = 1 - edge / depth;
      // banks: bright clumps with dim gaps between them, so the fog has no
      // constant rim of brightness along the frame
      const banks = Math.pow(fbm((x / size) * 6.5, (y / size) * 6.5, seed + 301, 3), 2.2);
      const grain = fbm((x / size) * 13, (y / size) * 13, seed + 91, 3);
      const density = base * (0.18 + 1.85 * banks + 0.35 * grain);
      const alpha = clamp(Math.round(density * 210), 0, 205);
      if (alpha <= 0) continue;
      const i = (y * size + x) * 4;
      canvas[i] = 255;
      canvas[i + 1] = 255;
      canvas[i + 2] = 255;
      canvas[i + 3] = alpha;
    }
  }

  easeTail(canvas, 26);
  floorAlpha(canvas);
  return canvas;
}

export default build;
