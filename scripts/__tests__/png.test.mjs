import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { alphaStats, cornerPixels, isPng, parsePng, pixelAt, unfilter } from '../lib/png.mjs';
import { makePng, tinyCutout } from './fixtures.mjs';

test('reads IHDR of a real 3x3 RGBA PNG', () => {
  const png = parsePng(makePng(tinyCutout()));
  assert.equal(png.width, 3);
  assert.equal(png.height, 3);
  assert.equal(png.bitDepth, 8);
  assert.equal(png.colorType, 6);
  assert.equal(png.hasAlpha, true);
  assert.equal(isPng(makePng(tinyCutout())), true);
});

test('rejects a file that is not a PNG', () => {
  assert.throws(() => parsePng(Buffer.from('not a png at all')), /bad signature|not a PNG/);
});

test('inflates IDAT and finds the one opaque pixel', () => {
  const png = parsePng(makePng(tinyCutout()));
  assert.deepEqual(pixelAt(png, 1, 1), [255, 0, 0, 255]);
  assert.deepEqual(pixelAt(png, 0, 0), [0, 0, 0, 0]);
  assert.equal(pixelAt(png, 3, 0), null);
});

test('unfilters Sub, Up and Paeth rows back to the same pixels', () => {
  const rows = tinyCutout();
  for (const filter of [0, 1, 2, 4]) {
    const png = parsePng(makePng(rows, { filterRow: filter }));
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 3; x += 1) {
        assert.deepEqual(pixelAt(png, x, y), rows[y][x], `filter ${filter} at ${x},${y}`);
      }
    }
  }
});

test('reports all four corners transparent for a cutout', () => {
  const png = parsePng(makePng(tinyCutout()));
  const corners = cornerPixels(png);
  assert.deepEqual(Object.values(corners).map((px) => px[3]), [0, 0, 0, 0]);
  const stats = alphaStats(png);
  assert.equal(stats.cornersTransparent, true);
  assert.equal(stats.transparentPixels, 8);
  assert.equal(stats.minAlpha, 0);
});

test('reports an opaque corner', () => {
  const rows = [
    [[255, 255, 255, 255], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0]],
  ];
  const stats = alphaStats(parsePng(makePng(rows)));
  assert.equal(stats.cornersTransparent, false);
});

test('colour type 6 without a tRNS chunk still has alpha, colour type 2 does not', () => {
  const rgbRows = [
    [[10, 20, 30], [40, 50, 60]],
    [[70, 80, 90], [1, 2, 3]],
  ];
  const rgb = parsePng(makePng(rgbRows, { colorType: 2 }));
  assert.equal(rgb.colorType, 2);
  assert.equal(rgb.hasAlpha, false);
  assert.deepEqual(pixelAt(rgb, 1, 0), [40, 50, 60, 255]);
  assert.equal(alphaStats(rgb).cornersTransparent, false);
});

test('unfilter rejects a scanline with an unknown filter type', () => {
  const raw = Buffer.alloc(13);
  raw[0] = 9;
  assert.throws(() => unfilter(raw, 3, 1, 4, 8), /unknown filter/);
});

test('reads a real cutout from the store and finds real transparency', () => {
  const file = join(process.cwd(), 'cutouts', 'vannon-stand-wary.png');
  if (!existsSync(file)) return;
  const png = parsePng(readFileSync(file));
  assert.equal(png.width, 400);
  assert.equal(png.height, 1182);
  const stats = alphaStats(png);
  assert.equal(stats.hasAlphaChannel, true);
  assert.equal(stats.cornersTransparent, true);
  assert.ok(stats.transparentPixels > 1000, `expected real transparency, got ${stats.transparentPixels}`);
  assert.equal(stats.minAlpha, 0);
});
