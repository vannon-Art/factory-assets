// fx/halftone-dots.png - screentone dot grid, tileable. Dots grow and get
// stronger towards the frame edge, so the alpha falls off towards the middle.
//
// Tiling: period 32 divides 1024, and every dot centre sits at k*32 - 0.5, which
// puts half a dot on each frame edge. Column 0 and column 1023 are therefore the
// same phase, and the same is true for the rows. The corner fade depends only on
// the distance to the nearest edge, so it does not break that match.

import { clamp, cornerMask, createCanvas, floorAlpha, smoothstep } from './util.mjs';

export const SEED = 1707;
const PERIOD = 32;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  // no seeded noise here: the pattern must stay exactly periodic
  void seed;

  for (let y = 0; y < size; y += 1) {
    const py = ((y + 0.5) % PERIOD + PERIOD) % PERIOD;
    const dy = Math.min(py, PERIOD - py);
    for (let x = 0; x < size; x += 1) {
      const px = ((x + 0.5) % PERIOD + PERIOD) % PERIOD;
      const dx = Math.min(px, PERIOD - px);
      const nd = Math.hypot(x - cx, y - cy) / (size * 0.5);
      const radius = 2.8 + 7.6 * smoothstep(0.02, 0.92, nd);
      const dist = Math.hypot(dx, dy);
      if (dist > radius + 0.6) continue;
      const edge = 1 - smoothstep(radius - 1.1, radius + 0.4, dist);
      const strength = (150 + 65 * smoothstep(0.02, 0.95, nd)) * edge;
      const alpha = clamp(Math.round(strength), 0, 240);
      if (alpha <= 0) continue;
      const i = (y * size + x) * 4;
      canvas[i] = 255;
      canvas[i + 1] = 255;
      canvas[i + 2] = 255;
      canvas[i + 3] = alpha;
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.1));
  floorAlpha(canvas);
  return canvas;
}

export default build;
