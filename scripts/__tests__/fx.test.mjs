// Every fx overlay, measured from the PNG the generator writes: canvas, colour
// type, coverage band, corner rule, neutral colour, and the same hash on two
// builds. Nothing here trusts the generator's own counters.

import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { audit, fxCoverageRange } from '../check.mjs';
import { OVERLAYS, SIZE, generate } from '../fx/build.mjs';
import { sha256 } from '../lib/image.mjs';
import { alphaCoverage, cornerPixels, parsePng, writePng } from '../lib/png.mjs';

const built = new Map();

async function pixelsOf(name) {
  if (!built.has(name)) {
    const overlay = OVERLAYS.find((item) => item.name === name);
    assert.ok(overlay, `no overlay named ${name}`);
    built.set(name, await generate(overlay));
  }
  return built.get(name);
}

async function pngOf(name) {
  return writePng(await pixelsOf(name), SIZE, SIZE);
}

test('the writer round-trips RGBA pixels and rejects a wrong length', () => {
  const pixels = new Uint8ClampedArray([1, 2, 3, 4, 5, 6, 7, 8]);
  const png = parsePng(writePng(pixels, 2, 1));
  assert.equal(png.width, 2);
  assert.equal(png.height, 1);
  assert.equal(png.colorType, 6);
  assert.deepEqual([...png.pixels], [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.throws(() => writePng(pixels, 3, 1), /is not 3x1 RGBA/);
});

test('there is one module for each of the twelve overlays', () => {
  assert.equal(OVERLAYS.length, 12);
  assert.deepEqual(
    OVERLAYS.map((overlay) => overlay.name),
    [
      'rain-fine',
      'rain-heavy',
      'steam-plume',
      'fog-vignette',
      'speed-lines-radial',
      'speed-lines-horizontal',
      'halftone-dots',
      'scanlines',
      'dust-motes',
      'window-glare',
      'sparks',
      'neon-bloom',
    ],
  );
});

for (const overlay of OVERLAYS) {
  test(`fx/${overlay.name}.png is a 1024x1024 RGBA overlay`, async () => {
    const pixels = await pixelsOf(overlay.name);
    assert.equal(pixels.length, SIZE * SIZE * 4);
    const png = parsePng(await pngOf(overlay.name));
    assert.equal(png.width, 1024);
    assert.equal(png.height, 1024);
    assert.equal(png.colorType, 6);
    assert.equal(png.bitDepth, 8);
    assert.equal(png.hasAlpha, true);
  });

  test(`fx/${overlay.name}.png covers its band`, async () => {
    const range = fxCoverageRange(overlay.name);
    assert.ok(range, `no coverage band for ${overlay.name}`);
    const percent = alphaCoverage(parsePng(await pngOf(overlay.name))) * 100;
    assert.ok(
      percent >= range[0] && percent <= range[1],
      `${overlay.name} covers ${percent.toFixed(2)}%, want ${range[0]}-${range[1]}%`,
    );
  });

  test(`fx/${overlay.name}.png is neutral white and fully transparent in the corners`, async () => {
    const pixels = await pixelsOf(overlay.name);
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue;
      assert.ok(
        pixels[i] === pixels[i + 1] && pixels[i + 1] === pixels[i + 2],
        `${overlay.name}: colour at pixel ${i / 4} is not neutral (${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`,
      );
    }
    const corners = Object.values(cornerPixels(parsePng(await pngOf(overlay.name))));
    assert.equal(corners.length, 4);
    if (overlay.cornerRule === 'vignette') return;
    assert.deepEqual(corners.map((px) => px[3]), [0, 0, 0, 0], `${overlay.name} corners must be transparent`);
  });
}

test('two builds of every overlay give the same bytes', async () => {
  for (const overlay of OVERLAYS) {
    const first = sha256(await pngOf(overlay.name));
    const again = sha256(writePng(await generate(overlay), SIZE, SIZE));
    assert.equal(again, first, `${overlay.name} is not deterministic`);
  }
});

test('the committed fx files are the ones the generator writes', async () => {
  for (const overlay of OVERLAYS) {
    const file = join(process.cwd(), 'fx', `${overlay.name}.png`);
    if (!existsSync(file)) continue;
    assert.equal(sha256(readFileSync(file)), sha256(await pngOf(overlay.name)), `${overlay.name}.png is stale, run npm run fx:build`);
  }
});

test('an entry marked supersededBy is listed but not measured against the family rules', () => {
  const root = mkdtempSync(join(tmpdir(), 'factory-assets-fx-'));
  try {
    mkdirSync(join(root, 'props'));
    mkdirSync(join(root, 'index'));
    const small = writePng(new Uint8ClampedArray(3 * 3 * 4).fill(255), 3, 3);
    const wide = writePng(new Uint8ClampedArray(6 * 3 * 4).fill(255), 6, 3);
    writeFileSync(join(root, 'props', 'door-a.png'), small);
    writeFileSync(join(root, 'props', 'door-b.png'), small);
    writeFileSync(join(root, 'props', 'door-old.png'), wide);
    const entry = (path, width, sha, extra = {}) => ({
      path,
      kind: 'prop',
      width,
      height: 3,
      bytes: 1,
      sha256: sha,
      license: 'CC-BY-4.0',
      origin: 'test fixture',
      status: 'keep',
      notes: '',
      ...extra,
    });
    writeFileSync(
      join(root, 'index', 'props.json'),
      JSON.stringify([
        entry('props/door-a.png', 3, sha256(small)),
        entry('props/door-b.png', 3, sha256(small) + 'b'),
        entry('props/door-old.png', 6, sha256(wide), { supersededBy: 'props/door-a.png' }),
      ], null, 2),
    );
    const reasons = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.deepEqual(reasons.filter((line) => line.includes('door-old')), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('every committed overlay has an index entry that matches its file', () => {
  const file = join(process.cwd(), 'index', 'fx.json');
  if (!existsSync(file)) return;
  // superseded entries stay in the index as history; the current overlays are
  // exactly the twelve modules in OVERLAYS
  const entries = JSON.parse(readFileSync(file, 'utf8')).filter((entry) => !entry.supersededBy);
  assert.deepEqual(
    entries.map((entry) => entry.path).sort(),
    OVERLAYS.map((overlay) => `fx/${overlay.name}.png`).sort(),
  );
  for (const entry of entries) {
    assert.equal(entry.kind, 'fx');
    const bytes = readFileSync(join(process.cwd(), entry.path));
    assert.equal(entry.bytes, bytes.length, `${entry.path} bytes`);
    assert.equal(entry.sha256, sha256(bytes), `${entry.path} sha256`);
    assert.match(entry.origin, /^generated by scripts\/fx\/[a-z-]+\.mjs, seed \d+$/);
  }
});
