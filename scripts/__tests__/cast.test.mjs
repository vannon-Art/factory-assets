import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANGLES,
  CHARACTERS,
  EMOTIONS,
  POSES,
  castForCharacter,
  factsFromName,
  inventoryFor,
  inventoryViolations,
  sourcePose,
} from '../lib/matrix.mjs';

const inventory = {
  character: 'vannon',
  pose: 'stand',
  emotion: 'wary',
  angle: 'unknown',
  framing: 'full',
  gaze: 'unknown',
  hasText: 'unknown',
  emptyBackground: true,
};

test('a name proves only the tokens it carries', () => {
  assert.deepEqual(factsFromName('cutouts/vannon-stand-wary.png'), {
    character: 'vannon',
    pose: 'stand',
    emotion: 'wary',
    angle: 'unknown',
    framing: 'unknown',
    gaze: 'unknown',
    nameAngle: null,
  });
  assert.equal(factsFromName('cutouts/lhytaria-arms-crossed.png').pose, 'arms-crossed');
  assert.equal(factsFromName('cutouts/lhytaria-close-skeptical.png').framing, 'close');
  assert.equal(factsFromName('cutouts/lhytaria-close-skeptical.png').pose, 'unknown');
});

test('a template sheet keeps its a/b marker and does not turn it into an angle', () => {
  const facts = factsFromName('cutouts/tpl-lhytaria-critical-strong-close-a.png');
  assert.equal(facts.character, 'lhytaria');
  assert.equal(facts.framing, 'close');
  assert.equal(facts.pose, 'unknown');
  assert.equal(facts.emotion, 'unknown');
  assert.equal(facts.angle, 'unknown');
  assert.equal(facts.nameAngle, 'a');
});

test('the source sheet proves the pose, and only the pose', () => {
  const origin =
    'Slot lhytaria-critical-strong-close-a of the 192-slot template matrix, derived from the official cast cutout ' +
    'lhytaria-arms-crossed: source: official cast variant lhytaria-arms-crossed; framing close derived from full source.';
  assert.equal(sourcePose(origin), 'arms-crossed');
  assert.equal(inventoryFor({ path: 'cutouts/tpl-lhytaria-critical-strong-close-a.png', origin }).pose, 'arms-crossed');
  assert.equal(inventoryFor({ path: 'cutouts/tpl-lhytaria-critical-strong-close-a.png', origin }).emotion, 'unknown');
  assert.equal(sourcePose('no source recorded'), 'unknown');
});

test('the inventory rule names a missing key and a value outside the lists', () => {
  assert.deepEqual(inventoryViolations({ ...inventory }), []);
  const missing = inventoryViolations({ path: 'cutouts/hero.png' });
  assert.equal(missing.length, 8);
  assert.ok(missing.every((reason) => reason.includes('no inventory key')));
  const sad = inventoryViolations({ ...inventory, emotion: 'sad' });
  assert.equal(sad.length, 1);
  assert.match(sad[0], /emotion "sad" is not one of/);
  const badAngle = inventoryViolations({ ...inventory, angle: 'side' });
  assert.equal(badAngle.length, 1);
  const badFlag = inventoryViolations({ ...inventory, hasText: 'maybe' });
  assert.equal(badFlag.length, 1);
});

test('a cast pack holds every pose and emotion, and only counts real angles', () => {
  const entries = [
    { path: 'cutouts/vannon-stand-wary.png', ...inventory, angle: 'unknown' },
    {
      path: 'cutouts/vannon-stand-wary-front.png',
      ...inventory,
      angle: 'front',
      framing: 'close',
    },
  ];
  const pack = castForCharacter('vannon', entries);
  assert.deepEqual(Object.keys(pack.cells), ['close', 'full']);
  assert.deepEqual(Object.keys(pack.cells.close.grid), POSES);
  assert.deepEqual(Object.keys(pack.cells.close.grid.stand), EMOTIONS);
  assert.equal(pack.cells.full.grid.stand.wary.angles.length, 1);
  assert.equal(pack.cells.full.grid.stand.wary.angles[0].angle, 'unknown');
  assert.equal(pack.cells.close.grid.stand.wary.angles[0].angle, 'front');
  assert.equal(pack.cells.full.filledCells, 1);
  assert.equal(pack.cells.full.emptyCells, POSES.length * EMOTIONS.length - 1);
  assert.equal(pack.counts.assets, 2);
  assert.equal(pack.wanted.length, 10);
  assert.equal(pack.wanted[0].angle, 'front');
  assert.equal(pack.byPoseAngle.full.stand.unknown, 1);
  assert.equal(pack.byPoseAngle.close.stand.front, 1);
});

test('a cast pack is deterministic and every character gets one', () => {
  const entries = [
    { path: 'cutouts/vannon-stand-wary.png', ...inventory },
    { path: 'cutouts/tpl-vannon-wary-standard-close-a.png', ...inventory, framing: 'close', angle: 'unknown' },
  ];
  const first = JSON.stringify(castForCharacter('vannon', entries));
  const second = JSON.stringify(castForCharacter('vannon', [...entries].reverse()));
  assert.equal(first, second);
  for (const character of CHARACTERS) {
    const pack = castForCharacter(character, entries);
    assert.equal(pack.counts.assets, character === 'vannon' ? 2 : 0);
    assert.equal(pack.wanted.length, 10);
    assert.deepEqual(pack.gaps.length, POSES.length * 2);
    assert.equal(Object.keys(pack.matrix.angles).length, ANGLES.length);
  }
});
