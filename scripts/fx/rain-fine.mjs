// fx/rain-fine.png - light drizzle. Thin, near vertical streaks, a small drift
// so it is not a comb, a soft head on a few of them.
// Scenes: backstreet, city-street, rooftop-night.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, put, stamp } from './util.mjs';

export const SEED = 1101;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const count = Math.round(size * 0.8);

  for (let i = 0; i < count; i += 1) {
    const x0 = range(rng, -size * 0.05, size * 1.05);
    const y0 = range(rng, -size * 0.25, size);
    const length = range(rng, size * 0.05, size * 0.16);
    const drift = range(rng, -0.06, 0.06) * length;
    const wide = rng() < 0.35;
    const strength = range(rng, 50, 165);
    const wobble = range(rng, 0, Math.PI * 2);
    const head = rng() < 0.14 ? 1 : 0;

    const steps = Math.max(2, Math.ceil(length));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const y = y0 + length * t;
      if (y < -1 || y > size) continue;
      const x = x0 + drift * t;
      // thin at both ends, so a streak reads as a falling drop and not a dash
      const taper = Math.pow(Math.sin(Math.PI * t), 0.55);
      const flicker = 0.82 + 0.18 * Math.sin(wobble + s * 0.55);
      const a = strength * taper * flicker;
      put(canvas, size, x, y, a);
      if (wide) {
        put(canvas, size, x - 0.7, y, a * 0.35);
        put(canvas, size, x + 0.7, y, a * 0.35);
      }
      if (head && t > 0.86) stamp(canvas, size, x, y, 1.6, a * 0.75, 0.2);
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.075));
  floorAlpha(canvas);
  return canvas;
}

export default build;
