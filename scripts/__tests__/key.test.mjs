// The keyer drops detached alpha components below MIN_COMPONENT. Two full-body
// raws carried 1-px specks on the frame edge (alpha 7, 18, 62); they grew the
// content box to the full canvas and the corner test failed two corners. These
// tests pin the floor: a speck is gone, a real detail at the floor stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { keyPixels, MIN_COMPONENT } from '../key.mjs';

const GREEN = [0x12, 0xd5, 0x0a];
const SKIN = [200, 150, 120];

function canvas(size, paint) {
  const rgba = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    rgba[i * 4] = GREEN[0];
    rgba[i * 4 + 1] = GREEN[1];
    rgba[i * 4 + 2] = GREEN[2];
    rgba[i * 4 + 3] = 255;
  }
  paint((x, y) => {
    const i = (y * size + x) * 4;
    rgba[i] = SKIN[0];
    rgba[i + 1] = SKIN[1];
    rgba[i + 2] = SKIN[2];
    rgba[i + 3] = 255;
  });
  return rgba;
}

function block(paint, size, x0, y0, w, h) {
  for (let y = y0; y < y0 + h; y += 1) for (let x = x0; x < x0 + w; x += 1) paint(x, y);
}

test('a detached 1 px speck is dropped and does not grow the content box', () => {
  const size = 32;
  const rgba = canvas(size, (paint) => {
    block(paint, size, 12, 12, 6, 6);
    paint(1, 1);
  });
  const keyed = keyPixels(rgba, size, size, { margin: 4 });
  assert.equal(keyed.removed, 1);
  assert.equal(keyed.width, 14, 'crop is the block plus the 4 px margin, not the frame');
  assert.equal(keyed.height, 14);
  assert.deepEqual(keyed.box, { x: 12, y: 12, width: 6, height: 6 });
  assert.equal(keyed.pixels[3], 0, 'the top-left crop corner is empty');
});

test('a detached component at the floor survives', () => {
  const size = 32;
  const rgba = canvas(size, (paint) => {
    block(paint, size, 12, 12, 6, 6);
    block(paint, size, 1, 1, Math.ceil(Math.sqrt(MIN_COMPONENT)), Math.ceil(Math.sqrt(MIN_COMPONENT)));
  });
  const keyed = keyPixels(rgba, size, size, { margin: 4 });
  assert.equal(keyed.removed, 0);
  assert.equal(keyed.box.x, 1, 'the second component is content');
});
