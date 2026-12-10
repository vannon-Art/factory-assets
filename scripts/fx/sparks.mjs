// fx/sparks.png - short radial spark particles, dense at the centre and thinning
// out towards the edge. Each spark is a small streak along its own radius.
// Scenes: door-alley, server-room.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, put, stamp } from './util.mjs';

export const SEED = 2111;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const count = Math.round(size * 2.3);

  for (let i = 0; i < count; i += 1) {
    const radius = Math.pow(rng(), 1.75) * size * 0.44;
    const angle = range(rng, 0, Math.PI * 2);
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    const length = range(rng, 4, 16);
    const dir = angle + range(rng, -0.5, 0.5);
    const strength = range(rng, 95, 255);
    const thick = range(rng, 0.3, 0.85);
    const cos = Math.cos(dir);
    const sin = Math.sin(dir);
    const halo = rng() < 0.08;

    for (let s = 0; s <= length; s += 0.5) {
      const t = s / length;
      const px = x + cos * s;
      const py = y + sin * s;
      const fade = Math.pow(Math.sin(Math.PI * Math.min(1, t)), 0.6);
      const a = strength * fade;
      if (thick > 0.6) stamp(canvas, size, px, py, thick, a, 0.15);
      else put(canvas, size, px, py, a);
    }
    if (halo) stamp(canvas, size, x, y, 2.4, 60, 0.1);
  }

  cornerMask(canvas, size, Math.round(size * 0.07));
  floorAlpha(canvas);
  return canvas;
}

export default build;
