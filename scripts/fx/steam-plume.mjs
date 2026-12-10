// fx/steam-plume.png - soft steam rising from the lower edge. Each plume is a
// chain of overlapping puffs that grow and drift as they climb, so the edge is
// billowed instead of a silhouette.
//
// Puffs are stacked with max compositing, so the core builds up to a soft veil
// and nothing is ever painted solid white.
// Scenes: backstreet, workshop, stairwell.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, easeTail, floorAlpha, stamp } from './util.mjs';

export const SEED = 1303;

const PLUMES = [
  { x: 0.28, rise: 0.52, lean: 0.08, size: 0.85, salt: 1.7 },
  { x: 0.52, rise: 0.72, lean: -0.05, size: 1.1, salt: 3.1 },
  { x: 0.74, rise: 0.4, lean: 0.1, size: 0.75, salt: 5.3 },
];

const STATIONS = 18;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);

  for (const plume of PLUMES) {
    for (let s = 0; s < STATIONS; s += 1) {
      const t = s / (STATIONS - 1); // 0 at the lower edge, 1 at the top of the plume
      const y = size - t * plume.rise * size;
      const x = (plume.x + plume.lean * t) * size + Math.sin(t * 4.2 + plume.salt) * size * 0.025;
      const radius = (0.045 + 0.09 * t) * size * plume.size;
      const alpha = 34 + 16 * t;

      stamp(canvas, size, x, y, radius, alpha, 0.12);
      for (let k = 0; k < 2; k += 1) {
        const ox = range(rng, -0.7, 0.7) * radius;
        const oy = range(rng, -0.3, 0.3) * radius;
        stamp(canvas, size, x + ox, y + oy, radius * range(rng, 0.45, 0.8), alpha * range(rng, 0.35, 0.65), 0.1);
      }
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.1));
  easeTail(canvas, 26);
  floorAlpha(canvas);
  return canvas;
}

export default build;
