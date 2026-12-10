import assert from 'node:assert/strict';
import test from 'node:test';
import { familyStandard, NAME_PATTERN, sortEntries } from '../check.mjs';

const valid = [
  'vannon-stand-wary.png',
  'lhytaria-arms-crossed.png',
  'backstreet-front.svg',
  'backstreet-front-panel.svg',
  'rain-heavy.png',
  'night-rain.json',
  'barlow-medium.ttf',
];
const invalid = [
  'Vannon-Stand-Wary.png',
  'vannon_stand_wary.png',
  'vannon stand wary.png',
  'vannon--stand.png',
  '-vannon.png',
  'vannon.png.png',
  'vannon .png',
  'vannon',
  '.png',
  'vannon-stand-wary.PNG',
];

test('name rule accepts the family naming style', () => {
  for (const name of valid) assert.equal(NAME_PATTERN.test(name), true, name);
});

test('name rule rejects uppercase, spaces, underscores, double hyphens and no extension', () => {
  for (const name of invalid) assert.equal(NAME_PATTERN.test(name), false, name);
});

test('family standard is the most common size, not a chosen number', () => {
  const standard = familyStandard([
    { width: 1024, height: 1536 },
    { width: 1024, height: 1536 },
    { width: 1024, height: 1536 },
    { width: 512, height: 512 },
  ]);
  assert.equal(standard.key, '1024x1536');
  assert.equal(standard.count, 3);
});

test('family standard is null when every size differs', () => {
  const standard = familyStandard([
    { width: 400, height: 1182 },
    { width: 904, height: 1182 },
    { width: 567, height: 1170 },
  ]);
  assert.equal(standard, null);
});

test('family standard ignores unreadable sizes and ties resolve by first seen', () => {
  const standard = familyStandard([
    { width: null, height: null },
    { width: 10, height: 20 },
    { width: 30, height: 40 },
    { width: 10, height: 20 },
  ]);
  assert.equal(standard.key, '10x20');
});

test('entries sort by kind, then path', () => {
  const sorted = sortEntries([
    { kind: 'cutout', path: 'cutouts/b.png' },
    { kind: 'background', path: 'backgrounds/z.svg' },
    { kind: 'cutout', path: 'cutouts/a.png' },
  ]).map((entry) => entry.path);
  assert.deepEqual(sorted, ['backgrounds/z.svg', 'cutouts/a.png', 'cutouts/b.png']);
});
