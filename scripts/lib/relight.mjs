// Weather relight without a repaint: keep the master's pixels, swap the sky and
// the tone. The window, awning and pipe stay byte for byte the master's drawing,
// so the facade cannot drift; only its light changes.
//
// Two pieces:
//   skyMask  - the smooth region of the master that the top edge can reach;
//              buildings, cables and the balcony block the fill.
//   gradeFit - one per-channel gain and offset, fitted on the facade only, so the
//              master is re-lit by the light plate without a local seam.

// A sky pixel is smooth: the blurred Sobel magnitude stays under this. Building
// edges in these plates measure 40 to 200.
export const SKY_EDGE_MAX = 9;

// The mask must stay plausible; a leak means the threshold is wrong for the plate.
export const SKY_MIN_SHARE = 0.02;
export const SKY_MAX_SHARE = 0.45;

export function sobelBlurred(gray, w, h) {
  const g = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1] + gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1];
      const gy = -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
      g[i] = Math.hypot(gx, gy) / 4;
    }
  }
  // 3x3 box blur, twice: cheap and enough to kill JPEG noise.
  let src = g;
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let sum = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) sum += src[(y + j) * w + x + i];
        out[y * w + x] = sum / 9;
      }
    }
    src = out;
  }
  return src;
}

// Sky = smooth pixels reachable from the top row, never below the horizon.
// The horizon matters: the steam plume and the wet asphalt are smooth too, so
// an uncapped fill runs down the plume and floods the road.
export function skyMask(gray, w, h, threshold = SKY_EDGE_MAX, skyline = h) {
  const g = sobelBlurred(gray, w, h);
  const mask = new Uint8Array(w * h);
  const top = Math.min(h, Math.max(1, Math.round(skyline)));
  const queue = [];
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < 3; y++) {
      const i = y * w + x;
      if (g[i] < threshold && !mask[i]) {
        mask[i] = 1;
        queue.push(i);
      }
    }
  }
  // A row-2 start above a rooftop edge cannot cross it: the edge is not smooth.
  while (queue.length) {
    const i = queue.pop();
    const x = i % w, y = (i - x) / w;
    const next = [i - 1, i + 1, i - w, i + w];
    for (let k = 0; k < 4; k++) {
      const j = next[k];
      if (j < 0 || j >= w * h || mask[j]) continue;
      if (k === 0 && x === 0) continue;
      if (k === 1 && x === w - 1) continue;
      if (k === 2 && y <= 1) continue;
      if (k === 3 && y >= top - 1) continue;
      if (g[j] >= threshold) continue;
      mask[j] = 1;
      queue.push(j);
    }
  }
  return mask;
}

export function share(mask) {
  let n = 0;
  for (let i = 0; i < mask.length; i++) n += mask[i];
  return n / mask.length;
}

// Erode a 0/1 mask by `r` so the light plate is only taken well inside the sky:
// nothing of its own roofline can appear inside the master's silhouette.
export function erode(mask, w, h, r) {
  if (r <= 0) return mask;
  const out = new Uint8Array(w * h);
  for (let y = r; y < h - r; y++) {
    for (let x = r; x < w - r; x++) {
      const i = y * w + x;
      if (!mask[i]) continue;
      let keep = 1;
      for (let j = -r; j <= r && keep; j++) {
        for (let k = -r; k <= r; k++) {
          if (!mask[(y + j) * w + x + k]) { keep = 0; break; }
        }
      }
      out[i] = keep;
    }
  }
  return out;
}

// Feathered alpha from a 0/1 mask.
export function feather(mask, w, h, radius) {
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = mask[i];
  for (let y = radius; y < h - radius; y++) {
    for (let x = radius; x < w - radius; x++) {
      let sum = 0;
      for (let j = -radius; j <= radius; j++) for (let k = -radius; k <= radius; k++) sum += mask[(y + j) * w + x + k];
      alpha[y * w + x] = sum / ((2 * radius + 1) ** 2);
    }
  }
  return alpha;
}

function percentile(values, p) {
  const sorted = Float64Array.from(values).sort();
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

// Per-channel gain and offset: the light plate's tone applied to the master.
// Fitted on the pasted facade only (alpha > 0.5), percentile based, so a few
// neon pixels cannot drag the fit.
export function gradeFit(master, light, alpha, channels = 3) {
  const px = master.length / channels;
  const fit = [];
  for (let c = 0; c < channels; c++) {
    const m = [], l = [];
    for (let i = 0; i < px; i++) {
      if (alpha[i] < 0.5) continue;
      m.push(master[i * channels + c]);
      l.push(light[i * channels + c]);
    }
    if (m.length < 1000) throw new Error('grade: too few facade pixels');
    const m10 = percentile(m, 0.1), m90 = percentile(m, 0.9);
    const l10 = percentile(l, 0.1), l90 = percentile(l, 0.9);
    const gain = Math.min(3, Math.max(0.4, (l90 - l10) / Math.max(1, m90 - m10)));
    fit.push({ gain, offset: l10 - gain * m10 });
  }
  return fit;
}

export function applyGrade(pixel, fit) {
  const c = fit.length;
  const out = new Uint8Array(c);
  for (let i = 0; i < c; i++) out[i] = Math.max(0, Math.min(255, Math.round(pixel[i] * fit[i].gain + fit[i].offset)));
  return out;
}

// out = alpha * light + (1 - alpha) * graded master
export function compose(master, light, alpha, fit) {
  const out = Buffer.alloc(master.length);
  for (let i = 0; i < master.length / 3; i++) {
    const a = alpha[i];
    const graded = applyGrade([master[i * 3], master[i * 3 + 1], master[i * 3 + 2]], fit);
    for (let c = 0; c < 3; c++) {
      out[i * 3 + c] = Math.max(0, Math.min(255, Math.round((1 - a) * graded[c] + a * light[i * 3 + c])));
    }
  }
  return out;
}
