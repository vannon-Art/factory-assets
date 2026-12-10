// fx/rain-heavy.png - dense downpour. Long diagonal streaks, two widths, a few
// brighter foreground drops.
// Scenes: backstreet, rooftop-night, robot-rain.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, put, stamp } from './util.mjs';

export const SEED = 1202;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const count = Math.round(size * 0.38);

  for (let i = 0; i < count; i += 1) {
    const x0 = range(rng, -size * 0.35, size * 1.1);
    const y0 = range(rng, -size * 0.3, size);
    const length = range(rng, size * 0.2, size * 0.42);
    const drift = range(rng, -0.62, -0.3) * length;
    const thickness = range(rng, 0.5, 1.15);
    const strength = range(rng, 60, 215);
    const foreground = rng() < 0.18;
    const wobble = range(rng, 0, Math.PI * 2);

    const steps = Math.max(2, Math.ceil(length));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const y = y0 + length * t;
      if (y < -1 || y > size) continue;
      const x = x0 + drift * t;
      const taper = Math.pow(Math.sin(Math.PI * t), 0.4);
      const flicker = 0.85 + 0.15 * Math.sin(wobble + s * 0.4);
      const a = strength * taper * flicker;
      put(canvas, size, x, y, a);
      if (thickness > 0.75) {
        put(canvas, size, x + 0.8, y, a * 0.55);
        put(canvas, size, x - 0.8, y, a * 0.35);
      }
      if (foreground) {
        put(canvas, size, x + 1.6, y, a * 0.5);
        put(canvas, size, x - 1.6, y, a * 0.3);
        if (t > 0.7) stamp(canvas, size, x, y, 2.2, a * 0.6, 0.15);
      }
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.08));
  floorAlpha(canvas);
  return canvas;
}

export default build;
