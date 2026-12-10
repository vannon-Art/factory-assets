// fx/dust-motes.png - sparse floating specks, a few of them with a soft halo,
// a slow upward drift so the field is not a uniform sprinkle.
// Scenes: workshop, corridor-lobby, window-apartment.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, stamp } from './util.mjs';

export const SEED = 1909;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const count = Math.round(size * 0.95);

  for (let i = 0; i < count; i += 1) {
    const x = range(rng, -2, size + 2);
    const y = range(rng, -2, size + 2);
    // small motes are common, big ones are rare
    const r = 0.7 + Math.pow(rng(), 2.2) * 2.9;
    const alpha = range(rng, 50, 205);
    const halo = rng() < 0.07;
    if (halo) stamp(canvas, size, x, y, r * 3.4, alpha * 0.22, 0.1);
    stamp(canvas, size, x, y, r, alpha, 0.3);
  }

  // a second, finer pass so the field has two scales of dust
  for (let i = 0; i < Math.round(count * 1.8); i += 1) {
    const x = range(rng, 0, size);
    const y = range(rng, 0, size);
    stamp(canvas, size, x, y, range(rng, 0.45, 0.8), range(rng, 35, 105), 0.5);
  }

  cornerMask(canvas, size, Math.round(size * 0.06));
  floorAlpha(canvas);
  return canvas;
}

export default build;
