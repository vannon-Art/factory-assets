// assets:weather-edit - make a weather state without repainting the facade.
//
// Takes the master plate of a place and a light source plate, keeps the master's
// pixels, swaps the sky and grades the tone to the light plate. The window, the
// awning and the pipes stay the master's drawing, so the facade cannot drift;
// `assets:master-check` then measures the result against the master.
//
// Usage:
//   node scripts/weather-edit.mjs --place backstreet --light <plate> --out <plate>
//        [--mask-out <png>] [--no-write]
//
// Nothing is filed by this script: it writes the plate you name, and the index
// entry is a separate, reviewed step.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { loadMasters } from './lib/master.mjs';
import { applyGrade, feather, gradeFit, share, skyMask, SKY_EDGE_MAX, SKY_MAX_SHARE, SKY_MIN_SHARE } from './lib/relight.mjs';

function flag(name, fallback = null) {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

async function rgb(path) {
  const info = await sharp(path).metadata();
  const data = await sharp(path).removeAlpha().toColourspace('srgb').raw().toBuffer();
  return { data, width: info.width, height: info.height };
}

async function main() {
  const root = resolve(process.env.ASSET_ROOT ?? process.cwd());
  const place = flag('place');
  const lightPath = flag('light');
  const outPath = flag('out');
  if (!place || !lightPath || !outPath) {
    console.error('usage: node scripts/weather-edit.mjs --place <place> --light <plate> --out <plate> [--mask-out <png>] [--no-write]');
    process.exit(2);
  }
  const lock = loadMasters(root).get(place);
  if (!lock) {
    console.error(`no master for place "${place}": locks/master-${place}.json is missing`);
    process.exit(2);
  }
  const masterPath = join(root, lock.master);
  const light = join(root, lightPath);
  for (const file of [masterPath, light]) {
    if (!existsSync(file)) {
      console.error(`missing file: ${file}`);
      process.exit(2);
    }
  }

  const master = await rgb(masterPath);
  const source = await rgb(light);
  if (master.width !== source.width || master.height !== source.height) {
    console.error(`canvas differs: master ${master.width}x${master.height}, light ${source.width}x${source.height}`);
    process.exit(2);
  }
  const w = master.width, h = master.height;

  // Gray of the master only: the sky is what the master shows, not what the
  // light plate shows.
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = (master.data[i * 3] * 0.299 + master.data[i * 3 + 1] * 0.587 + master.data[i * 3 + 2] * 0.114);
  }
  // The facade: the panels the lock names, minus the sky. Those pixels stay the
  // master's drawing; everything else comes from the light plate.
  const panels = lock.panels ?? [];
  if (!panels.length) {
    console.error(`locks/master-${place}.json names no panels - no facade to keep`);
    process.exit(2);
  }
  const sky = skyMask(gray, w, h, SKY_EDGE_MAX, lock.skyline ?? h);
  const skyShare = share(sky);
  if (skyShare < SKY_MIN_SHARE || skyShare > SKY_MAX_SHARE) {
    console.error(`sky mask covers ${(skyShare * 100).toFixed(1)}% - outside ${SKY_MIN_SHARE * 100}%..${SKY_MAX_SHARE * 100}%, refusing`);
    process.exit(1);
  }
  // One mask per panel: each panel is graded against the light plate's own pixels
  // under it, so a neon-lit patch does not drag the whole wall pink.
  const patch = new Uint8Array(w * h);
  const which = new Int8Array(w * h).fill(-1);
  panels.forEach((panel, k) => {
    const [x0, y0, pw, ph] = panel.rect;
    for (let y = Math.max(0, y0); y < Math.min(h, y0 + ph); y++) {
      for (let x = Math.max(0, x0); x < Math.min(w, x0 + pw); x++) {
        const i = y * w + x;
        if (sky[i]) continue;
        patch[i] = 1;
        which[i] = k;
      }
    }
  });
  const patchShare = share(patch);
  if (patchShare < 0.01) {
    console.error('facade patch is empty - check the panel rects');
    process.exit(1);
  }
  const alpha = feather(patch, w, h, 4);
  const fits = panels.map((panel, k) => {
    const own = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) own[i] = which[i] === k ? 1 : 0;
    return { panel, fit: gradeFit(master.data, source.data, own) };
  });
  const fallback = gradeFit(master.data, source.data, alpha);
  const out = Buffer.alloc(master.data.length);
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i];
    const fit = (fits[which[i]] ?? { fit: fallback }).fit;
    const graded = applyGrade([master.data[i * 3], master.data[i * 3 + 1], master.data[i * 3 + 2]], fit);
    for (let c = 0; c < 3; c++) {
      out[i * 3 + c] = Math.max(0, Math.min(255, Math.round((1 - a) * source.data[i * 3 + c] + a * graded[c])));
    }
  }

  const maskOut = flag('mask-out');
  if (maskOut) {
    const png = Buffer.alloc(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const v = Math.round(alpha[i] * 255);
      png[i * 3] = v; png[i * 3 + 1] = v; png[i * 3 + 2] = v;
    }
    mkdirSync(dirname(resolve(root, maskOut)), { recursive: true });
    await sharp(png, { raw: { width: w, height: h, channels: 3 } }).png().toFile(resolve(root, maskOut));
  }

  if (!process.argv.includes('--no-write')) {
    mkdirSync(dirname(resolve(root, outPath)), { recursive: true });
    await sharp(out, { raw: { width: w, height: h, channels: 3 } })
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4' })
      .toFile(resolve(root, outPath));
  }
  console.log(
    `${outPath}: facade ${(patchShare * 100).toFixed(1)}% of the frame kept from the master, ` +
      `sky ${(skyShare * 100).toFixed(1)}% taken from the light plate`,
  );
  for (const { panel, fit } of fits) {
    console.log(`  ${panel.name.padEnd(20)} gain ${fit.map((f) => f.gain.toFixed(2)).join('/')}  offset ${fit.map((f) => Math.round(f.offset)).join('/')}`);
  }
}

main();
