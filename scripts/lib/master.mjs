// One master plate per outdoor place, and the gate every weather state runs
// against it. The master and the facade variant are named in
// locks/master-<place>.json.
//
// Three checks:
//   1. geometry  - scale and shift against the master, inside TOLERANCE
//   2. structure - full-resolution edge correlation, above STRUCTURE_MIN
//   3. facade    - the entry must declare the same facade variant as the master
//
// What the facade check cannot do: see STRUCTURE_MIN. A repaint that keeps the
// brick and the big shapes (a barred window turned into a steel-framed door,
// lettering removed, a bigger awning) still scores 0.5 to 0.65 on the structure
// number, exactly like a state that only changed the light. No threshold splits
// those two groups on this batch - measured, see the report - so the facade is
// a declared fact in the index entry, and the gate refuses a plate that does not
// declare it or declares a different one.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

// A state may drift by a few pixels and still be the same camera.
export const TOLERANCE = { offsetPx: 4, scale: 0.01 };

// Full-resolution edge correlation. Measured on the twelve plates of
// 2026-12-13: kept states 0.489 to 0.603, repainted states 0.397 to 0.628.
// The two ranges overlap, so this is a floor, not a discriminator: it catches
// "another camera or another street" (a different place measures 0.02 to 0.26),
// not "another facade". 0.4 is the low end of the kept range with a small margin.
export const STRUCTURE_MIN = 0.4;

// Weather tokens that end an `ext-<place>-<weather>` name. Longest first, and
// the place is lazy: `ext-backstreet-steel-door-clear-night` is place
// backstreet-steel-door, weather clear-night, not place backstreet-steel-door-clear.
const WEATHERS = ['clear-night', 'rain-night', 'fog-night', 'dawn', 'day', 'dusk', 'night', 'rain', 'fog'];
const NAME = new RegExp(`^ext-(.+?)-(${[...WEATHERS].sort((a, b) => b.length - a.length).join('|')})\\.(jpe?g|png)$`);
const MASTER_FILE = /^master-([a-z0-9-]+)\.json$/;
const INDEX = 'index/backgrounds.json';

export function parsePlateName(file) {
  const match = NAME.exec(file);
  if (!match) return null;
  return { place: match[1], weather: match[2] };
}

export function loadMasters(root) {
  const dir = join(root, 'locks');
  const masters = new Map();
  if (!existsSync(dir)) return masters;
  for (const file of readdirSync(dir).sort()) {
    const match = MASTER_FILE.exec(file);
    if (!match) continue;
    const lock = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    masters.set(lock.place ?? match[1], { ...lock, file: `locks/${file}` });
  }
  return masters;
}

export function loadEntries(root) {
  const file = join(root, INDEX);
  if (!existsSync(file)) return new Map();
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  const entries = Array.isArray(parsed) ? parsed : parsed.entries;
  return new Map(entries.map((entry) => [entry.path, entry]));
}

// Every `backgrounds/ext-<place>-<weather>.<ext>` file, grouped by place.
export function platesByPlace(root) {
  const dir = join(root, 'backgrounds');
  const places = new Map();
  if (!existsSync(dir)) return places;
  for (const file of readdirSync(dir).sort()) {
    const parsed = parsePlateName(file);
    if (!parsed) continue;
    const list = places.get(parsed.place) ?? [];
    list.push({ path: `backgrounds/${file}`, weather: parsed.weather });
    places.set(parsed.place, list);
  }
  return places;
}

const W = 832;
const H = 1248;

async function rescaled(path, scale) {
  const buf = await sharp(path).removeAlpha().greyscale().raw().toBuffer();
  const info = await sharp(path).metadata();
  if (Math.abs(scale - 1) < 1e-6) return { buf, w: info.width, h: info.height };
  const w = Math.round(info.width * scale), h = Math.round(info.height * scale);
  const small = await sharp(buf, { raw: { width: info.width, height: info.height, channels: 1 } })
    .resize(w, h, { fit: 'fill' })
    .raw()
    .toBuffer();
  const out = Buffer.alloc(W * H);
  const ox = Math.round((W - w) / 2), oy = Math.round((H - h) / 2);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sx = x - ox, sy = y - oy;
      if (sx >= 0 && sy >= 0 && sx < w && sy < h) out[y * W + x] = small[sy * w + sx];
    }
  }
  return { buf: out, w: W, h: H };
}

function edges(buf, w, h) {
  const g = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -buf[i - w - 1] - 2 * buf[i - 1] - buf[i + w - 1] + buf[i - w + 1] + 2 * buf[i + 1] + buf[i + w + 1];
      const gy = -buf[i - w - 1] - 2 * buf[i - w] - buf[i - w + 1] + buf[i + w - 1] + 2 * buf[i + w] + buf[i + w + 1];
      g[i] = Math.hypot(gx, gy);
    }
  }
  return g;
}

function pearson(a, b, aW, bW, w, h, dx, dy) {
  let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let y = Math.max(0, -dy) + 1; y < h - 1 - Math.max(0, dy); y++) {
    for (let x = Math.max(0, -dx) + 1; x < w - 1 - Math.max(0, dx); x++) {
      const va = a[y * aW + x], vb = b[(y + dy) * bW + (x + dx)];
      n++; sa += va; sb += vb; saa += va * va; sbb += vb * vb; sab += va * vb;
    }
  }
  if (!n) return 0;
  const cov = sab / n - (sa / n) * (sb / n);
  const va = saa / n - (sa / n) ** 2, vb = sbb / n - (sb / n) ** 2;
  return cov / Math.sqrt(Math.max(1e-9, va * vb));
}

function round(value, digits = 3) {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

// Compares one plate with one master. Returns the measurements.
export async function measure(root, masterPath, platePath) {
  const master = await sharp(join(root, masterPath)).removeAlpha().greyscale().raw().toBuffer();
  const masterEdge = edges(master, W, H);

  let best = { corr: -2, scale: 1, dx: 0, dy: 0 };
  for (let scale = 0.98; scale <= 1.0201; scale += 0.005) {
    const plate = await rescaled(join(root, platePath), scale);
    const plateEdge = edges(plate.buf, W, H);
    for (let dy = -6; dy <= 6; dy += 2) {
      for (let dx = -6; dx <= 6; dx += 2) {
        const corr = pearson(masterEdge, plateEdge, W, W, W, H, dx, dy);
        if (corr > best.corr) best = { corr, scale: round(scale, 3), dx, dy };
      }
    }
  }
  const plate = await rescaled(join(root, platePath), best.scale);
  const plateEdge = edges(plate.buf, W, H);
  for (let dy = best.dy - 1; dy <= best.dy + 1; dy++) {
    for (let dx = best.dx - 1; dx <= best.dx + 1; dx++) {
      const corr = pearson(masterEdge, plateEdge, W, W, W, H, dx, dy);
      if (corr > best.corr) best = { corr, scale: best.scale, dx, dy };
    }
  }
  return {
    scale: best.scale,
    dx: best.dx,
    dy: best.dy,
    structure: round(pearson(masterEdge, plateEdge, W, W, W, H, best.dx, best.dy)),
  };
}

// The verdict for one plate, from its measurements, its index entry and the
// lock of its place. Pure: no disk, no clock. A missing measurement (no master,
// no file) becomes a failure, never a pass.
export function judge({ plate, lock, entry, measurement, listed }) {
  const failures = [];
  if (!lock) failures.push('no master: locks/master-<place>.json is missing');
  if (!entry) failures.push('no index entry');
  if (lock && !listed) failures.push(`not listed in ${lock.file}`);
  if (!entry?.facade) {
    failures.push('no facade: the entry must name the facade variant, e.g. "barred-window"');
  } else if (lock && entry.facade !== lock.facade) {
    failures.push(
      `facade "${entry.facade}" is not the master facade "${lock.facade}" - ` +
        'a repainted facade is another place, it needs a new name',
    );
  }
  if (measurement) {
    if (Math.abs(measurement.dx) > TOLERANCE.offsetPx || Math.abs(measurement.dy) > TOLERANCE.offsetPx) {
      failures.push(`geometry: shift ${measurement.dx},${measurement.dy} px exceeds ${TOLERANCE.offsetPx} px`);
    }
    if (Math.abs(measurement.scale - 1) > TOLERANCE.scale) {
      failures.push(`geometry: scale ${measurement.scale} exceeds ${TOLERANCE.scale}`);
    }
    if (measurement.structure < STRUCTURE_MIN) {
      failures.push(`structure: edge correlation ${measurement.structure} is below ${STRUCTURE_MIN}`);
    }
  }
  return { plate, ok: failures.length === 0, failures, measurement: measurement ?? null, entry, lock: lock ?? null };
}

// Every outdoor plate in the store, against the master of its place. A place's
// plates are the `ext-<place>-<weather>` files plus everything its lock lists,
// so a legacy name (`backstreet-dawn.jpg`) is still checked.
export async function auditMasters(root) {
  const masters = loadMasters(root);
  const entries = loadEntries(root);
  const byPlace = platesByPlace(root);
  for (const [place, lock] of masters) {
    const list = byPlace.get(place) ?? [];
    for (const variant of lock.variants ?? []) {
      if (!list.some((plate) => plate.path === variant.plate)) list.push({ path: variant.plate, weather: null });
    }
    byPlace.set(place, list);
  }

  const results = [];
  for (const [place, plates] of byPlace) {
    const lock = masters.get(place);
    const listed = new Set((lock?.variants ?? []).map((variant) => variant.plate));
    for (const plate of plates) {
      const entry = entries.get(plate.path);
      if (lock && plate.path === lock.master) {
        results.push({ plate: plate.path, ok: true, failures: [], measurement: null, entry, lock, self: true });
        continue;
      }
      if (!existsSync(join(root, plate.path))) {
        results.push({
          plate: plate.path, ok: false, measurement: null, entry: entry ?? null, lock: lock ?? null,
          failures: [lock ? `listed in ${lock.file} but no such file on disk` : 'no master: locks/master-<place>.json is missing'],
        });
        continue;
      }
      if (!lock || !existsSync(join(root, lock.master))) {
        results.push(judge({ plate: plate.path, lock, entry, measurement: null, listed: false }));
        continue;
      }
      const measurement = await measure(root, lock.master, plate.path);
      results.push(judge({ plate: plate.path, lock, entry, measurement, listed: listed.has(plate.path) }));
    }
  }
  return results;
}
