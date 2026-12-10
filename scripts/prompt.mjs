// Prompt assembly from the lock files in locks/.
//
// A prompt is an order. The lock is the system. This script reads the locks,
// checks the request against them, and prints one prompt. Nothing else.
// A request that breaks a lock is refused with exit code 2, never repaired.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const EXIT_REFUSED = 2;
export const ANCHOR_COUNT = 5;
export const SHOT_COUNT = 4;
// The fields a character prompt cannot do without. `face` is optional, because
// the source lock only has it for one of the four.
export const CHARACTER_FIELDS = ['identity', 'hair', 'eyes', 'outfit'];
export const CHARACTER_FIELD_LABELS = { identity: 'identity', hair: 'hair', eyes: 'eyes', outfit: 'outfit' };

export class PromptRefused extends Error {
  constructor(message) {
    super(message);
    this.name = 'PromptRefused';
    this.exitCode = EXIT_REFUSED;
  }
}

function refuse(message) {
  return new PromptRefused(message);
}

function readJson(file, label) {
  if (!existsSync(file)) throw refuse(`missing lock file ${label}`);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw refuse(`cannot parse ${label}: ${error.message}`);
  }
}

function stringList(value, label) {
  if (!Array.isArray(value) || value.length === 0) throw refuse(`${label} must be a non-empty array`);
  const list = value.map((item) => (typeof item === 'string' ? item.trim() : ''));
  if (list.some((item) => !item)) throw refuse(`${label} must hold non-empty strings only`);
  return list;
}

export function loadStyle(root) {
  const file = join(root, 'locks', 'style.json');
  const lock = readJson(file, 'locks/style.json');
  return {
    style: stringList(lock.style, 'locks/style.json style'),
    quality: stringList(lock.quality, 'locks/style.json quality'),
    negative: stringList(lock.negative, 'locks/style.json negative'),
  };
}

export function locationIds(root) {
  const dir = join(root, 'locks');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.startsWith('location-') && file.endsWith('.json'))
    .map((file) => file.slice('location-'.length, -'.json'.length))
    .sort();
}

export function loadLocation(root, id) {
  const key = String(id ?? '').trim();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) {
    throw refuse(`unknown location "${id}": a location id is lowercase ASCII with hyphens`);
  }
  const relative = `locks/location-${key}.json`;
  const file = join(root, relative);
  if (!existsSync(file)) throw refuse(`unknown location "${key}": ${relative} does not exist`);
  const location = readJson(file, relative);
  if (location.id !== key) throw refuse(`${relative} says id "${location.id}", but its file name says "${key}"`);
  return location;
}

export function loadCharacters(root) {
  const lock = readJson(join(root, 'locks', 'characters.json'), 'locks/characters.json');
  if (!lock.characters || typeof lock.characters !== 'object') throw refuse('locks/characters.json has no characters object');
  return lock;
}

// Every reason a location lock is not usable. Throws on the first one.
export function checkLocation(location, { allowUnverified = false } = {}) {
  if (!location || typeof location !== 'object') throw refuse('location lock is not an object');
  const id = location.id ?? 'unknown';
  if (location.status === 'unverified' && !allowUnverified) {
    throw refuse(
      `location "${id}" is unverified: no plate in backgrounds/ proves its anchors. Pass --allow-unverified to use it anyway.`,
    );
  }
  const anchors = Array.isArray(location.anchors) ? location.anchors.map((anchor) => (typeof anchor === 'string' ? anchor.trim() : '')) : [];
  if (anchors.length !== ANCHOR_COUNT || anchors.some((anchor) => !anchor)) {
    throw refuse(`location "${id}" has ${anchors.filter(Boolean).length} anchor(s); exactly ${ANCHOR_COUNT} are required`);
  }
  if (new Set(anchors).size !== ANCHOR_COUNT) throw refuse(`location "${id}" repeats an anchor; each of the ${ANCHOR_COUNT} must be unique`);

  const shots = Array.isArray(location.shots) ? location.shots : [];
  if (shots.length !== SHOT_COUNT) throw refuse(`location "${id}" has ${shots.length} shot(s); exactly ${SHOT_COUNT} are required`);
  for (const shot of shots) {
    if (!Number.isInteger(shot?.id) || shot.id < 1 || shot.id > SHOT_COUNT) {
      throw refuse(`location "${id}" has a shot without an id from 1 to ${SHOT_COUNT}`);
    }
    for (const field of ['name', 'camera', 'freeSpace']) {
      if (typeof shot[field] !== 'string' || !shot[field].trim()) {
        throw refuse(`location "${id}" shot ${shot.id} has no ${field}`);
      }
    }
  }
  const ids = shots.map((shot) => shot.id).sort((a, b) => a - b);
  if (ids.join(',') !== '1,2,3,4') throw refuse(`location "${id}" shot ids are ${ids.join(', ')}, not 1, 2, 3, 4`);

  return { anchors, shots };
}

export function checkCharacter(character) {
  const name = character?.name ?? character?.id ?? 'unknown';
  for (const field of CHARACTER_FIELDS) {
    const value = character?.[field];
    if (typeof value !== 'string' || !value.trim()) {
      throw refuse(`character "${name}" has no ${CHARACTER_FIELD_LABELS[field]}; the reference lock is incomplete, so it cannot hold a figure`);
    }
  }
  return character;
}

export function findShot(shots, wanted, locationId) {
  const shot = shots.find((candidate) => String(candidate.id) === String(wanted).trim());
  if (!shot) {
    throw refuse(`unknown shot "${wanted}" for location "${locationId}"; the shots are ${shots.map((candidate) => candidate.id).join(', ')}`);
  }
  return shot;
}

export function parseArgs(argv) {
  const flags = { allowUnverified: false };
  const valueFlags = new Set(['location', 'shot', 'character', 'weather', 'base']);
  for (let index = 0; index < argv.length; index += 1) {
    const arg = String(argv[index]);
    if (!arg.startsWith('--')) throw refuse(`unexpected argument "${arg}"; every argument starts with --`);
    const name = arg.slice(2);
    if (name === 'allow-unverified') {
      flags.allowUnverified = true;
      continue;
    }
    if (!valueFlags.has(name)) throw refuse(`unknown flag "${arg}"`);
    const value = argv[index + 1];
    if (value === undefined || String(value).startsWith('--') || !String(value).trim()) {
      throw refuse(`--${name} needs a value`);
    }
    flags[name] = String(value).trim();
    index += 1;
  }
  return flags;
}

// The one prompt, in the lock order: style, quality, character, location with all
// five anchors, shot, weather, negative.
export function composePrompt({ style, location, shot, anchors, character, weather, base }) {
  const parts = [
    `Style: ${style.style.join(', ')}.`,
    `Quality: ${style.quality.join(', ')}.`,
  ];
  if (character) {
    const fields = [
      `identity ${character.identity}`,
      `hair ${character.hair}`,
      `eyes ${character.eyes}`,
    ];
    if (typeof character.face === 'string' && character.face.trim()) fields.push(`face ${character.face}`);
    fields.push(`outfit ${character.outfit}`);
    if (character.palette) fields.push(`key light ${character.palette.key}, fill ${character.palette.fill}`);
    parts.push(`Character: ${character.name ?? character.id} — ${fields.join('; ')}.`);
  }
  parts.push(`Location: ${location.label ?? location.id} (${location.id}). Anchors: ${anchors.join('; ')}.`);
  parts.push(`Shot ${shot.id} (${shot.name}): ${shot.camera}. Free space: ${shot.freeSpace}.`);
  if (weather) parts.push(`Weather: ${weather} from the reference plate ${base}.`);
  parts.push(`Negative: ${style.negative.join(', ')}.`);
  return parts.join(' ');
}

export function buildPrompt(argv, { root = resolve(import.meta.dirname, '..') } = {}) {
  const flags = parseArgs(argv);
  if (!flags.location) throw refuse('--location is required; there is no default place');
  if (flags.shot === undefined) throw refuse('--shot is required; there is no default camera');

  const style = loadStyle(root);
  const location = loadLocation(root, flags.location);
  const { anchors, shots } = checkLocation(location, { allowUnverified: flags.allowUnverified });
  const shot = findShot(shots, flags.shot, location.id);

  let character = null;
  if (flags.character) {
    const lock = loadCharacters(root);
    character = lock.characters[flags.character];
    if (!character) {
      throw refuse(
        `unknown character "${flags.character}"; the lock holds ${Object.keys(lock.characters).join(', ')}`,
      );
    }
    checkCharacter(character);
  }

  if (flags.weather && !flags.base) {
    throw refuse(
      '--weather needs --base: weather on a plate without a reference is a new place, not a variation of this one',
    );
  }

  return composePrompt({
    style,
    location,
    shot,
    anchors,
    character,
    weather: flags.weather,
    base: flags.base,
  });
}

function main() {
  try {
    const prompt = buildPrompt(process.argv.slice(2));
    process.stdout.write(`${prompt}\n`);
  } catch (error) {
    if (error instanceof PromptRefused) {
      process.stderr.write(`prompt refused: ${error.message}\n`);
      process.exit(EXIT_REFUSED);
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
