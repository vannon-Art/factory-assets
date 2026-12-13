// The master gate: name parsing, and the verdict for one plate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRUCTURE_MIN, TOLERANCE, judge, parsePlateName } from '../lib/master.mjs';

const lock = {
  file: 'locks/master-backstreet.json',
  place: 'backstreet',
  master: 'backgrounds/backstreet-rain-night-front.jpg',
  facade: 'barred-window',
  variants: [
    { plate: 'backgrounds/backstreet-rain-night-front.jpg', verdict: 'master' },
    { plate: 'backgrounds/ext-backstreet-steel-door-rain.jpg', verdict: 'keep' },
  ],
};
const entry = { path: 'backgrounds/ext-backstreet-steel-door-rain.jpg', status: 'keep', facade: 'barred-window' };
const good = { scale: 1, dx: 0, dy: 0, structure: 0.62 };
const plate = 'backgrounds/ext-backstreet-steel-door-rain.jpg';

test('a place name may contain the weather word', () => {
  assert.deepEqual(parsePlateName('ext-backstreet-steel-door-clear-night.jpg'), {
    place: 'backstreet-steel-door',
    weather: 'clear-night',
  });
  assert.deepEqual(parsePlateName('ext-city-street-rain-night.png'), { place: 'city-street', weather: 'rain-night' });
  assert.deepEqual(parsePlateName('ext-corridor-lobby-night.jpg'), { place: 'corridor-lobby', weather: 'night' });
  assert.deepEqual(parsePlateName('ext-backstreet-white-frame-fog-night.jpg'), {
    place: 'backstreet-white-frame',
    weather: 'fog-night',
  });
});

test('a plate that is not ext-<place>-<weather> is not a weather state', () => {
  assert.equal(parsePlateName('backstreet-rain-night-front.jpg'), null);
  assert.equal(parsePlateName('ext-backstreet-steel-door-fog-front.jpg'), null);
  assert.equal(parsePlateName('backstreet-dawn.jpg'), null);
});

test('a plate that matches its master and declares its facade passes', () => {
  const result = judge({ plate, lock, entry, measurement: good, listed: true });
  assert.equal(result.ok, true, result.failures.join('; '));
});

test('a different facade fails even when the structure number is high', () => {
  const result = judge({ plate, lock, entry: { ...entry, facade: 'steel-door' }, measurement: good, listed: true });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /another place/);
});

test('a plate without a declared facade fails', () => {
  const result = judge({ plate, lock, entry: { ...entry, facade: undefined }, measurement: good, listed: true });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /no facade/);
});

test('a plate missing from its master lock fails', () => {
  const result = judge({ plate, lock, entry, measurement: good, listed: false });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /not listed/);
});

test('a missing index entry fails', () => {
  const result = judge({ plate, lock, entry: null, measurement: good, listed: true });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /no index entry/);
});

test('a missing master fails', () => {
  const result = judge({ plate, lock: null, entry, measurement: null, listed: false });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /no master/);
});

test('geometry outside the tolerance fails', () => {
  const shift = judge({ plate, lock, entry, measurement: { ...good, dx: TOLERANCE.offsetPx + 1 }, listed: true });
  assert.equal(shift.ok, false);
  assert.match(shift.failures.join(' '), /geometry: shift/);
  const scale = judge({ plate, lock, entry, measurement: { ...good, scale: 1 + TOLERANCE.scale + 0.005 }, listed: true });
  assert.equal(scale.ok, false);
  assert.match(scale.failures.join(' '), /geometry: scale/);
});

test('structure below the floor fails', () => {
  const result = judge({ plate, lock, entry, measurement: { ...good, structure: STRUCTURE_MIN - 0.01 }, listed: true });
  assert.equal(result.ok, false);
  assert.match(result.failures.join(' '), /structure:/);
});
