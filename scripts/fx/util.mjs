// Shared drawing helpers for the generated fx overlays.
//
// Every overlay is white (255,255,255) with a varying alpha, drawn into one
// RGBA buffer. Overlapping strokes are max-composited, so a second pass never
// darkens the first and the result does not depend on draw order details.
// Nothing here reads the clock, the locale or a random source.

// Below this the pixel is dropped completely. It keeps "coverage" equal to what
// the eye can actually see instead of counting invisible one-step fringes.
export const MIN_VISIBLE_ALPHA = 4;

export function createCanvas(size) {
  return new Uint8ClampedArray(size * size * 4);
}

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// One pixel, white, max-composited.
export function put(canvas, size, x, y, alpha) {
  if (!(alpha > 0)) return;
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || py < 0 || px >= size || py >= size) return;
  const i = (py * size + px) * 4;
  const a = alpha > 255 ? 255 : alpha;
  if (a <= canvas[i + 3]) return;
  canvas[i] = 255;
  canvas[i + 1] = 255;
  canvas[i + 2] = 255;
  canvas[i + 3] = a;
}

// Soft round mark: solid-ish core, smooth rim out to `radius`.
export function stamp(canvas, size, cx, cy, radius, alpha, softness = 0.5) {
  if (!(alpha > 0) || !(radius > 0)) return;
  const inner = radius * clamp(softness, 0, 0.98);
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(size - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(size - 1, Math.ceil(cy + radius + 1));
  for (let y = y0; y <= y1; y += 1) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > radius) continue;
      const falloff = d <= inner ? 1 : 1 - smoothstep(inner, radius, d);
      put(canvas, size, x, y, alpha * falloff);
    }
  }
}

// Drops alpha below the floor, and the colour with it, so a transparent pixel
// is really (0,0,0,0) and the file compresses instead of carrying white noise.
export function floorAlpha(canvas, min = MIN_VISIBLE_ALPHA) {
  for (let i = 0; i < canvas.length; i += 4) {
    if (canvas[i + 3] < min) {
      canvas[i] = 0;
      canvas[i + 1] = 0;
      canvas[i + 2] = 0;
      canvas[i + 3] = 0;
    }
  }
}

// Fades the weakest alphas out smoothly. A field that ends at a small alpha
// would otherwise leave a faint outline where the pixel floor cuts it, which is
// visible as a thin ring or rim on a dark plate.
export function easeTail(canvas, width = 28) {
  for (let i = 0; i < canvas.length; i += 4) {
    const a = canvas[i + 3];
    if (!a) continue;
    const next = Math.round(a * smoothstep(0, width, a));
    if (next < MIN_VISIBLE_ALPHA) {
      canvas[i] = 0;
      canvas[i + 1] = 0;
      canvas[i + 2] = 0;
      canvas[i + 3] = 0;
    } else {
      canvas[i + 3] = next;
    }
  }
  return canvas;
}

// Fades to nothing in the four corners. The fade is symmetric in x and in y
// (it uses the distance to the nearest frame edge), so a tileable pattern keeps
// its left/right and top/bottom edge match.
export function cornerMask(canvas, size, radius) {
  if (!(radius > 0)) return canvas;
  const last = size - 1;
  for (let y = 0; y < size; y += 1) {
    const dy = Math.min(y, last - y);
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const a = canvas[i + 3];
      if (!a) continue;
      const dx = Math.min(x, last - x);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= radius) continue;
      const next = Math.round(a * smoothstep(0, 1, d / radius));
      if (next < MIN_VISIBLE_ALPHA) {
        canvas[i] = 0;
        canvas[i + 1] = 0;
        canvas[i + 2] = 0;
        canvas[i + 3] = 0;
      } else {
        canvas[i + 3] = next;
      }
    }
  }
  return canvas;
}

// Non-transparent pixels over all pixels, 0..1.
export function coverage(canvas, size) {
  let open = 0;
  for (let i = 3; i < canvas.length; i += 4) if (canvas[i] > 0) open += 1;
  return open / (size * size);
}

export function cornerAlphas(canvas, size) {
  const last = size - 1;
  const at = (x, y) => canvas[(y * size + x) * 4 + 3];
  return [at(0, 0), at(last, 0), at(0, last), at(last, last)];
}

// Largest channel difference between the left and right column, and between the
// top and bottom row. Both 0 means the tile repeats without a visible seam.
export function tileEdges(canvas, size) {
  const last = size - 1;
  let column = 0;
  let row = 0;
  for (let i = 0; i < size; i += 1) {
    for (let c = 0; c < 4; c += 1) {
      column = Math.max(column, Math.abs(canvas[(i * size) * 4 + c] - canvas[(i * size + last) * 4 + c]));
      row = Math.max(row, Math.abs(canvas[i * 4 + c] - canvas[(last * size + i) * 4 + c]));
    }
  }
  return { column, row };
}

// Keeps only the strongest alphas until the given share of the canvas is left.
// Used by the soft effects: a cloud has no edge, so its "edge" is defined by how
// much of the frame it is allowed to cover.
export function thresholdToCoverage(canvas, size, targetFraction) {
  const total = size * size;
  const hist = new Uint32Array(256);
  for (let i = 3; i < canvas.length; i += 4) hist[canvas[i]] += 1;
  const want = Math.round(targetFraction * total);
  let kept = 0;
  let cut = MIN_VISIBLE_ALPHA;
  for (let a = 255; a >= MIN_VISIBLE_ALPHA; a -= 1) {
    if (kept + hist[a] > want) {
      cut = a + 1;
      break;
    }
    kept += hist[a];
    cut = a;
  }
  if (cut > 255) cut = 255;
  let open = 0;
  for (let i = 0; i < canvas.length; i += 4) {
    const a = canvas[i + 3];
    if (a >= cut && a >= MIN_VISIBLE_ALPHA) {
      open += 1;
    } else {
      canvas[i] = 0;
      canvas[i + 1] = 0;
      canvas[i + 2] = 0;
      canvas[i + 3] = 0;
    }
  }
  return { cut, coverage: open / total };
}

// Deterministic value noise on an integer lattice, 0..1.
function hash2(x, y, seed) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(seed | 0, 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function valueNoise(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = smoothstep(0, 1, x - xi);
  const v = smoothstep(0, 1, y - yi);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

export function fbm(x, y, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * valueNoise(x * freq, y * freq, seed + o * 17);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}
