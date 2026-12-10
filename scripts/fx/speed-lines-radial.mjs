// fx/speed-lines-radial.png - focus lines converging on the centre, thin at the
// middle and widening outward, transparent centre.
// Scenes: any close-up.

import { makeRng, range } from './rng.mjs';
import { cornerMask, createCanvas, floorAlpha, put, smoothstep, stamp } from './util.mjs';

export const SEED = 1505;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const rng = makeRng(seed);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const inner = size * 0.19;
  const count = Math.round(size * 0.15);

  for (let i = 0; i < count; i += 1) {
    const angle = range(rng, 0, Math.PI * 2);
    const reach = range(rng, size * 0.58, size * 0.95);
    const baseWidth = range(rng, 0.7, 1.4);
    const strength = range(rng, 110, 245);
    const bend = range(rng, -0.02, 0.02);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    for (let r = inner; r <= reach; r += 0.75) {
      const t = (r - inner) / (reach - inner);
      // thin at the centre, wider and brighter at the far end
      const width = baseWidth + t * 3.0;
      const a = strength * smoothstep(0, 0.22, t) * (0.55 + 0.45 * t);
      const shift = bend * (r - inner);
      const x = cx + cos * r - sin * shift;
      const y = cy + sin * r + cos * shift;
      if (width < 1.1) {
        put(canvas, size, x, y, a);
      } else {
        stamp(canvas, size, x, y, width * 0.5, a, 0.15);
      }
    }
    if (rng() < 0.3) {
      // a few blunt tips so the outer ends are not all the same length
      const tip = cx + cos * (reach + 12);
      const tipY = cy + sin * (reach + 12);
      stamp(canvas, size, tip, tipY, 2.6, strength * 0.5, 0.1);
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.09));
  floorAlpha(canvas);
  return canvas;
}

export default build;
