// Builds MANIFEST.json: one file that answers what is here, what is missing and
// what is doubled. It reads the files, index/<family>.json and the cast matrix.
// It invents nothing: a field the name or the index does not prove is `unknown`.
//
// Deterministic on purpose: no clock, no randomness, no locale compare, no
// timestamps in the output. Same input, same bytes.

import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { audit, loadFamilies } from './check.mjs';
import { inspectFile } from './lib/image.mjs';
import {
  ANGLES,
  CHARACTERS,
  CUTOUT_FAMILY,
  EMOTIONS,
  FRAMINGS,
  LISTS,
  POSES,
  UNKNOWN,
  factsFromName,
  sourcePose,
} from './lib/matrix.mjs';

// `unknown` names a missing fact. It is not an angle the contract asks for, so it
// is not a slot a file can fill and never appears in `gaps`.
const REQUIRED_ANGLES = ANGLES.filter((angle) => angle !== UNKNOWN);
const STATUSES = ['keep', 'regenerate', 'drop', 'superseded', 'prototype'];

// Plain code unit compare. No locale, no Intl: "ä" and "a" never swap places.
function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function slotKey(fields) {
  return [fields.character, fields.pose, fields.framing, fields.emotion, fields.angle].join('-');
}

// The value the index proves wins over the value the name proves, because the
// index was written with the file open. Everything else is `unknown`.
function fieldOf(entry, facts, key) {
  const fromIndex = entry?.[key];
  if (fromIndex !== undefined && fromIndex !== null && LISTS[key]?.includes(fromIndex)) return fromIndex;
  const fromName = facts[key];
  if (fromName !== undefined && fromName !== null && LISTS[key]?.includes(fromName)) return fromName;
  return UNKNOWN;
}

// The cast slot of one file, or null when the file is not cast art. Template
// sheets (`kind: reference`) and the raw reference photographs are sources of
// cast art, not cast art, so they hold no slot and cannot double a slot.
function slotOf(family, entry, path) {
  if (family !== CUTOUT_FAMILY) return null;
  if ((entry?.kind ?? 'cutout') !== 'cutout') return null;
  const facts = factsFromName(path);
  const pose = fieldOf(entry, facts, 'pose');
  const fields = {
    character: fieldOf(entry, facts, 'character'),
    pose: pose !== UNKNOWN ? pose : sourcePose(entry?.origin),
    framing: fieldOf(entry, facts, 'framing'),
    emotion: fieldOf(entry, facts, 'emotion'),
    angle: fieldOf(entry, facts, 'angle'),
  };
  if (fields.character === UNKNOWN) return null;
  if (fields.pose === UNKNOWN) return null;
  return { slot: slotKey(fields), fields };
}

// A file that carries `-v2` is the second generation of its name. That is a name
// fact, not a guess, and it beats a commit date that a shallow clone cannot see.
function revision(path) {
  const match = /-v(\d+)\.[a-z0-9]+$/.exec(path);
  return match ? Number(match[1]) : 1;
}

// Youngest = last commit that touched the file. Read from the repo, never from
// the clock. A file with no history (not committed yet) counts as 0.
function commitTime(root, path, cache) {
  if (cache.has(path)) return cache.get(path);
  let time = 0;
  try {
    const out = execFileSync('git', ['-C', root, 'log', '-1', '--format=%ct', '--', path], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) time = Number(out) || 0;
  } catch {
    time = 0;
  }
  cache.set(path, time);
  return time;
}

// The winner of a slot: the file that passes `assets:check` and is the youngest.
// The rule, in order, all of it from the store, none of it from taste:
//   1. it passes assets:check (no violation names it)
//   2. higher revision suffix (-v2 beats -v1)
//   3. its file name is exactly its slot
//   4. younger commit
//   5. higher path in code unit order, so a tie still has one answer
export function winnerOf(candidates, root, cache) {
  const ranked = candidates.map((candidate) => ({
    ...candidate,
    pass: candidate.passes ? 1 : 0,
    revision: revision(candidate.path),
    exact: candidate.path.endsWith(`/${candidate.slot}.${candidate.path.split('.').pop()}`) ? 1 : 0,
    time: commitTime(root, candidate.path, cache),
  }));
  const passing = ranked.filter((candidate) => candidate.pass === 1);
  const pool = passing.length ? passing : [];
  if (!pool.length) return null;
  pool.sort(
    (a, b) => b.revision - a.revision || b.exact - a.exact || b.time - a.time || cmp(b.path, a.path),
  );
  return pool[0].path;
}

export function buildManifest(root) {
  const result = audit(root);
  const families = loadFamilies(root);
  const violated = new Set(result.violations.map((violation) => violation.path));
  const entryByPath = new Map();
  for (const family of families) {
    for (const entry of family.entries) if (entry.path) entryByPath.set(entry.path, entry);
  }

  const assets = [];
  const byPath = new Map();
  for (const family of families) {
    for (const file of family.files) {
      const path = `${family.name}/${file}`;
      const entry = entryByPath.get(path);
      let info;
      try {
        info = inspectFile(join(family.dir, file));
      } catch {
        info = { bytes: null, sha256: null, width: null, height: null, hasAlpha: null };
      }
      const facts = factsFromName(path);
      const record = {
        path,
        family: family.name,
        character: fieldOf(entry, facts, 'character'),
        pose: fieldOf(entry, facts, 'pose'),
        framing: fieldOf(entry, facts, 'framing'),
        emotion: fieldOf(entry, facts, 'emotion'),
        angle: fieldOf(entry, facts, 'angle'),
        bytes: info.bytes,
        sha256: info.sha256,
        width: info.width,
        height: info.height,
        hasAlpha: info.hasAlpha,
        status: STATUSES.includes(entry?.status)
          ? entry.status
          : violated.has(path)
            ? 'regenerate'
            : 'keep',
        supersededBy: null,
      };
      // A JPEG or an SVG has no alpha channel, so `false` is measured too. A
      // font or a JSON file has no pixels at all: `null`, not a guess.
      if (record.hasAlpha === null && ['jpg', 'jpeg', 'svg'].includes(info.format ?? '')) record.hasAlpha = false;
      const placed = slotOf(family.name, entry, path);
      if (placed) {
        record.slot = placed.slot;
        Object.assign(record, placed.fields, {
          character: placed.fields.character,
          pose: placed.fields.pose,
          framing: placed.fields.framing,
          emotion: placed.fields.emotion,
          angle: placed.fields.angle,
        });
      }
      assets.push(record);
      byPath.set(path, record);
    }
  }
  assets.sort((a, b) => cmp(a.path, b.path));

  // Slots with more than one file. The winner stays; every other file is marked
  // superseded and points at the winner. No file is deleted and no file moves.
  const slotGroups = new Map();
  for (const record of assets) {
    if (!record.slot) continue;
    const group = slotGroups.get(record.slot) ?? [];
    group.push(record);
    slotGroups.set(record.slot, group);
  }
  const cache = new Map();
  const slotDuplicates = [];
  for (const slot of [...slotGroups.keys()].sort(cmp)) {
    const group = slotGroups.get(slot);
    if (group.length < 2) continue;
    const paths = group.map((record) => record.path).sort(cmp);
    const winner = winnerOf(
      group.map((record) => ({ path: record.path, slot, passes: !violated.has(record.path) })),
      root,
      cache,
    );
    const superseded = paths.filter((path) => path !== winner);
    if (winner) {
      for (const path of superseded) {
        if (byPath.get(path).status !== 'superseded') byPath.get(path).status = 'superseded';
        byPath.get(path).supersededBy = winner;
      }
    }
    slotDuplicates.push({ slot, files: paths, winner: winner ?? null, superseded: winner ? superseded : [] });
  }

  // Files with the same bytes. Reported, never resolved here: the same pixels in
  // two families can be a source and its cut-out, not a mistake.
  const hashGroups = new Map();
  for (const record of assets) {
    if (!record.sha256) continue;
    const group = hashGroups.get(record.sha256) ?? [];
    group.push(record.path);
    hashGroups.set(record.sha256, group);
  }
  const shaDuplicates = [...hashGroups.keys()]
    .sort(cmp)
    .filter((sha256) => hashGroups.get(sha256).length > 1)
    .map((sha256) => ({ sha256, paths: [...hashGroups.get(sha256)].sort(cmp) }));

  // The gaps: every slot the cast matrix asks for, minus the slots that hold a
  // file. A file with an `unknown` angle fills no slot, so it cannot close one.
  const filled = new Set([...slotGroups.keys()]);
  const gaps = [];
  for (const character of CHARACTERS) {
    for (const framing of FRAMINGS) {
      for (const pose of POSES) {
        for (const emotion of EMOTIONS) {
          for (const angle of REQUIRED_ANGLES) {
            const slot = slotKey({ character, pose, framing, emotion, angle });
            if (!filled.has(slot)) gaps.push(slot);
          }
        }
      }
    }
  }
  gaps.sort(cmp);
  const required = CHARACTERS.length * FRAMINGS.length * POSES.length * EMOTIONS.length * REQUIRED_ANGLES.length;

  // Counts: one sum per family, one sum per status, plus the slot arithmetic.
  const byFamily = {};
  for (const family of families) byFamily[family.name] = 0;
  for (const record of assets) byFamily[record.family] += 1;
  const byStatus = {};
  for (const status of STATUSES) byStatus[status] = 0;
  for (const record of assets) byStatus[record.status] += 1;

  return {
    version: 1,
    generatedBy: 'npm run assets:manifest',
    contract: {
      source: 'scripts/lib/matrix.mjs',
      characters: [...CHARACTERS],
      poses: [...POSES],
      framings: [...FRAMINGS],
      emotions: [...EMOTIONS],
      angles: [...REQUIRED_ANGLES],
      slot: '<character>-<pose>-<framing>-<emotion>-<angle>',
      requiredSlots: required,
    },
    assets: assets.map((record) => ({
      path: record.path,
      family: record.family,
      character: record.character,
      pose: record.pose,
      framing: record.framing,
      emotion: record.emotion,
      angle: record.angle,
      bytes: record.bytes,
      sha256: record.sha256,
      width: record.width,
      height: record.height,
      hasAlpha: record.hasAlpha,
      status: record.status,
      supersededBy: record.supersededBy,
    })),
    gaps,
    duplicates: {
      bySha256: shaDuplicates,
      slots: slotDuplicates,
    },
    counts: {
      files: assets.length,
      byFamily,
      byStatus,
      slots: {
        required,
        filled: required - gaps.length,
        gaps: gaps.length,
        withUnknownAngle: assets.filter((record) => record.slot && record.angle === UNKNOWN).length,
        groupsWithMoreThanOneFile: slotDuplicates.length,
        filesSuperseded: byStatus.superseded,
      },
    },
  };
}

function main() {
  const root = resolve(process.argv[2] ?? process.cwd());
  const manifest = buildManifest(root);
  const out = join(root, 'MANIFEST.json');
  writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `MANIFEST.json: ${manifest.counts.files} file(s), ${manifest.gaps.length} gap(s), ` +
      `${manifest.duplicates.slots.length} doubled slot(s), ${manifest.counts.byStatus.superseded} superseded`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
