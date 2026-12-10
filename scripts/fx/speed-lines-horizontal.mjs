// fx/speed-lines-horizontal.png - horizontal motion streaks across the frame,
// bright head, fading tail, a few thick ones in front.
// Scenes: city-street, corridor-lobby.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, put, smoothstep, stamp } from './util.mjs';

export const SEED = 1606;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const count = Math.round(size * 0.2);

  for (let i = 0; i < count; i += 1) {
    const y = range(rng, -6, size + 6);
    const length = range(rng, size * 0.16, size * 0.72);
    const x0 = range(rng, -size * 0.15, size);
    const thickness = range(rng, 0.6, 2.2);
    const strength = range(rng, 70, 235);
    const heavy = rng() < 0.16;
    const wobble = range(rng, 0, Math.PI * 2);

    for (let s = 0; s <= length; s += 0.7) {
      const t = s / length;
      const x = x0 + s;
      const yy = y + Math.sin(wobble + t * 6) * 0.8;
      const a = strength * smoothstep(0.35, 1, t) * (0.75 + 0.25 * Math.sin(wobble + s * 0.05));
      if (thickness < 0.9) {
        put(canvas, size, x, yy, a);
      } else {
        stamp(canvas, size, x, yy, thickness * 0.9, a, 0.1);
      }
      if (heavy) {
        put(canvas, size, x, yy - 2.2, a * 0.45);
        put(canvas, size, x, yy + 2.2, a * 0.45);
      }
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.08));
  floorAlpha(canvas);
  return canvas;
}

export default build;
