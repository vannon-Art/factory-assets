// fx/neon-bloom.png - soft radial glow, neutral white so the scene can tint it
// with its own neon. A tight core inside a wide halo, with a slow grain so the
// falloff is not a perfect circle.
//
// The falloff is a compact polynomial: no threshold, no visible rim, and the
// frame corners stay empty.
// Scenes: backstreet, city-street.

import { clamp, cornerMask, createCanvas, easeTail, fbm, floorAlpha } from './util.mjs';

export const SEED = 2212;

function falloff(d, reach) {
  return Math.pow(Math.max(0, 1 - d / reach), 1.8);
}

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const d = Math.hypot(x - cx, y - cy) / (size * 0.5);
      const value = falloff(d, 0.3) * 0.4 + falloff(d, 0.65) * 0.55;
      if (value <= 0) continue;
      const grain = 0.86 + 0.28 * fbm((x / size) * 4.5, (y / size) * 4.5, seed, 3);
      const alpha = clamp(Math.round(value * grain * 232), 0, 236);
      if (alpha <= 0) continue;
      const i = (y * size + x) * 4;
      canvas[i] = 255;
      canvas[i + 1] = 255;
      canvas[i + 2] = 255;
      canvas[i + 3] = alpha;
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.06));
  easeTail(canvas, 30);
  floorAlpha(canvas);
  return canvas;
}

export default build;
