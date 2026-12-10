// fx/window-glare.png - one diagonal glare band for a glass pane: a wide soft
// wash, a bright reflection line inside it, and a second thin line, over a slow
// grain. The band enters and leaves through the frame edges and never touches a
// corner.
//
// Every term dies to zero inside the band width, so the glare fades out at the
// edges instead of ending on a straight cut.
// Scenes: workshop, window-apartment, city-street.

import { clamp, cornerMask, createCanvas, easeTail, floorAlpha, fbm } from './util.mjs';

export const SEED = 2010;

export function build(size, seed = SEED) {
  const canvas = createCanvas(size);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const angle = (-38 * Math.PI) / 180;
  const acrossX = -Math.sin(angle);
  const acrossY = Math.cos(angle);
  const offset = size * 0.055;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const p = (x - cx) * acrossX + (y - cy) * acrossY - offset;
      const wash = Math.pow(Math.max(0, 1 - Math.abs(p) / 78), 1.8) * 0.55;
      const core = Math.pow(Math.max(0, 1 - Math.abs(p + 34) / 34), 1.6) * 0.95;
      const second = Math.pow(Math.max(0, 1 - Math.abs(p - 66) / 22), 1.6) * 0.45;
      const value = wash + core + second;
      if (value <= 0) continue;
      const grain = 0.82 + 0.36 * fbm((x / size) * 6, (y / size) * 6, seed, 3);
      const alpha = clamp(Math.round(value * grain * 232), 0, 238);
      if (alpha <= 0) continue;
      const i = (y * size + x) * 4;
      canvas[i] = 255;
      canvas[i + 1] = 255;
      canvas[i + 2] = 255;
      canvas[i + 3] = alpha;
    }
  }

  cornerMask(canvas, size, Math.round(size * 0.07));
  easeTail(canvas, 24);
  floorAlpha(canvas);
  return canvas;
}

export default build;
