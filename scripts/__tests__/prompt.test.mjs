import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  ANCHOR_COUNT,
  PromptRefused,
  SHOT_COUNT,
  checkCharacter,
  checkLocation,
  loadLocation,
  locationIds,
} from '../prompt.mjs';

const root = process.cwd();
const LOCKED_SCENES = [
  'backstreet',
  'city-street',
  'corridor-lobby',
  'door-alley',
  'robot-rain',
  'rooftop-night',
  'server-room',
  'stairwell',
  'window-apartment',
  'workshop',
];

function run(...args) {
  return spawnSync(process.execPath, ['scripts/prompt.mjs', ...args], { cwd: root, encoding: 'utf8' });
}

const PROOF = [
  '--location',
  'backstreet',
  '--shot',
  '3',
  '--weather',
  'rain',
  '--base',
  'backgrounds/backstreet-rain-night-front.jpg',
];

test('one prompt contains all five anchors exactly once', () => {
  const result = run(...PROOF);
  assert.equal(result.status, 0, result.stderr);
  const location = loadLocation(root, 'backstreet');
  assert.equal(location.anchors.length, ANCHOR_COUNT);
  for (const anchor of location.anchors) {
    const hits = result.stdout.split(anchor).length - 1;
    assert.equal(hits, 1, `anchor "${anchor}" appears ${hits} times`);
  }
  assert.match(result.stdout, /^Style: /);
  assert.match(result.stdout, /Negative: /);
});

test('a location with fewer than five anchors is refused', () => {
  const location = loadLocation(root, 'backstreet');
  const short = { ...location, anchors: location.anchors.slice(0, ANCHOR_COUNT - 1) };
  assert.throws(
    () => checkLocation(short),
    (error) => error instanceof PromptRefused && error.exitCode === 2 && /anchor/.test(error.message),
  );
});

test('--weather without --base is refused', () => {
  const result = run('--location', 'backstreet', '--shot', '3', '--weather', 'rain');
  assert.equal(result.status, 2, `stdout: ${result.stdout}`);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /--base/);
});

test('an unknown shot is refused', () => {
  const result = run('--location', 'backstreet', '--shot', '9');
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /unknown shot "9"/);
});

test('an unknown location is refused', () => {
  const result = run('--location', 'moon-base', '--shot', '1');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /unknown location "moon-base"/);
});

test('an unverified location is refused until --allow-unverified is passed', () => {
  const location = { ...loadLocation(root, 'backstreet'), status: 'unverified' };
  assert.throws(
    () => checkLocation(location),
    (error) => error instanceof PromptRefused && error.exitCode === 2 && /unverified/.test(error.message),
  );
  assert.equal(checkLocation(location, { allowUnverified: true }).anchors.length, ANCHOR_COUNT);
});

test('a character with a missing reference field is refused', () => {
  assert.throws(
    () => checkCharacter({ id: 'ghost', name: 'Ghost', identity: 'a', hair: 'b', eyes: 'c' }),
    (error) => error instanceof PromptRefused && error.exitCode === 2 && /outfit/.test(error.message),
  );
});

test('the output is byte-stable across two runs', () => {
  const first = run(...PROOF);
  const second = run(...PROOF);
  assert.equal(first.status, 0, first.stderr);
  assert.ok(first.stdout.length > 0);
  assert.equal(first.stdout, second.stdout);
});

test('the ten scene locks are flat, five anchors and four shots each', () => {
  assert.deepEqual(locationIds(root), LOCKED_SCENES);
  for (const id of LOCKED_SCENES) {
    const location = loadLocation(root, id);
    assert.equal(location.anchors.length, ANCHOR_COUNT, `${id} anchors`);
    assert.equal(location.shots.length, SHOT_COUNT, `${id} shots`);
    assert.deepEqual(location.shots.map((shot) => shot.id), [1, 2, 3, 4], `${id} shot ids`);
    const verified = location.status === 'verified';
    assert.ok(verified || location.status === 'unverified', `${id} status`);
    if (verified) assert.ok(existsSync(join(root, location.plate)), `${id} plate ${location.plate} exists`);
  }
});
