// The cast matrix: the only allowed values, and the rules that fill them.
//
// One principle: a field is filled from what the file name or the source sheet
// proves, never from what would look nice. Everything else is `unknown`, and
// `unknown` is a gap. It counts as one in every table and every gap list.

import { basename } from 'node:path';

export const UNKNOWN = 'unknown';

export const CHARACTERS = ['vannon', 'lillith', 'shinon', 'lhytaria', 'vex', 'morrow'];
export const POSES = ['stand', 'desk', 'lean', 'walk', 'arms-crossed', 'command', 'sit', 'guard', 'hero', 'challenge'];
export const EMOTIONS = [
  'neutral',
  'wary',
  'focused',
  'skeptical',
  'amused',
  'challenged',
  'concerned',
  'angry',
  'afraid',
  'defensive',
  'shocked',
  'embarrassed',
  'heroic',
];
export const ANGLES = ['front', 'three-quarter', 'profile', 'back', UNKNOWN];
export const FRAMINGS = ['close', 'full'];
export const GAZES = ['camera', 'left', 'right', 'away', UNKNOWN];
export const FLAGS = [true, false, UNKNOWN];

// The family folder that carries the cast. Template sheets live in it too, with
// `kind: reference`, because they are cut from the same raw shots.
export const CUTOUT_FAMILY = 'cutouts';

export const INVENTORY_KEYS = [
  'character',
  'pose',
  'emotion',
  'angle',
  'framing',
  'gaze',
  'hasText',
  'emptyBackground',
];

// Allowed values per key. `unknown` is allowed for everything but the character:
// a cutout with no character in its name is not in the cast at all.
export const LISTS = {
  character: [...CHARACTERS, UNKNOWN],
  pose: [...POSES, UNKNOWN],
  emotion: [...EMOTIONS, UNKNOWN],
  angle: ANGLES,
  framing: [...FRAMINGS, UNKNOWN],
  gaze: GAZES,
  hasText: FLAGS,
  emptyBackground: FLAGS,
};

// Fixed ranks, not measurements. They answer one question: which empty slot hurts
// a page first. A pose the story stages in most beats is worth more than a rare
// one, a front view more than a back view, a close shot more than a full shot.
export const POSE_USAGE = {
  stand: 10,
  hero: 8,
  desk: 9,
  lean: 7,
  'arms-crossed': 7,
  command: 6,
  walk: 5,
  sit: 4,
  guard: 3,
  hero: 8,
  challenge: 6,
};

export const EMOTION_PRIORITY = {
  neutral: 10,
  wary: 9,
  focused: 9,
  skeptical: 8,
  challenged: 8,
  concerned: 7,
  defensive: 6,
  amused: 5,
  angry: 4,
  afraid: 3,
  shocked: 6,
  embarrassed: 4,
  heroic: 7,
};

export const ANGLE_PRIORITY = {
  front: 10,
  'three-quarter': 7,
  profile: 4,
  back: 2,
  [UNKNOWN]: 1,
};

export const FRAMING_PRIORITY = { close: 10, full: 8 };

// What the file name proves. The name is read as a bag of tokens: a token that is
// a matrix value fills its field, every other token fills nothing. Template names
// carry an extra angle marker `a` / `b`, which is NOT a camera angle (b is a
// mirror of a), so it is kept as `nameAngle` and the angle stays `unknown`.
// Values may span more than one token (`arms-crossed`), so the token list is
// searched for a run of tokens, earliest run first, list order on a tie.
function findValue(tokens, list) {
  for (let index = 0; index < tokens.length; index += 1) {
    for (const value of list) {
      const parts = value.split('-');
      if (parts.every((part, offset) => tokens[index + offset] === part)) return value;
    }
  }
  return UNKNOWN;
}

export function factsFromName(file) {
  const base = basename(String(file ?? '')).replace(/\.[a-z0-9]+$/, '');
  const tokens = base.split('-');
  const last = tokens[tokens.length - 1];
  return {
    character: findValue(tokens, CHARACTERS),
    pose: findValue(tokens, POSES),
    emotion: findValue(tokens, EMOTIONS),
    angle: findValue(tokens, ANGLES),
    framing: findValue(tokens, FRAMINGS),
    gaze: findValue(tokens, GAZES),
    nameAngle: base.startsWith('tpl-') && (last === 'a' || last === 'b') ? last : null,
  };
}

// The template sheets record their source: "source: official cast variant
// lhytaria-arms-crossed". That source sheet proves the pose even when the sheet's
// own name does not carry it. Nothing else is read from the source: the emotion
// and the framing of the sheet are its own.
export function sourcePose(origin) {
  const match = /official cast variant ([a-z0-9-]+)/.exec(String(origin ?? ''));
  if (!match) return UNKNOWN;
  return factsFromName(`${match[1]}.png`).pose;
}

// `emptyBackground` is measured, not guessed: the family inspector records the
// four corner pixels. All four transparent on an asset with an alpha channel
// means no backdrop reaches the edges, so the figure stands on nothing. A crop
// that fills the frame has no empty corner. No alpha data means unknown.
export function emptyBackgroundOf(entry) {
  const corners = entry?.alpha?.cornersTransparent;
  if (corners === true) return true;
  if (corners === false) return false;
  return UNKNOWN;
}

// The inventory for one cutout entry. Pure function of the entry and its file name.
export function inventoryFor(entry) {
  const facts = factsFromName(entry?.path);
  const pose = facts.pose !== UNKNOWN ? facts.pose : sourcePose(entry?.origin);
  return {
    character: facts.character,
    pose,
    emotion: facts.emotion,
    angle: facts.angle,
    framing: facts.framing,
    gaze: facts.gaze,
    // No file name in the store mentions lettering, and a text layer inside a
    // raster PNG is not measurable here. So: unknown, and it counts as a gap.
    hasText: UNKNOWN,
    emptyBackground: emptyBackgroundOf(entry),
  };
}

// Every reason an entry breaks the inventory rule. Empty array: the entry is fine.
export function inventoryViolations(entry) {
  const reasons = [];
  for (const key of INVENTORY_KEYS) {
    if (!Object.hasOwn(entry ?? {}, key)) {
      reasons.push(`cutout entry has no inventory key "${key}"`);
      continue;
    }
    const value = entry[key];
    const allowed = LISTS[key];
    if (key === 'hasText' || key === 'emptyBackground') {
      if (!FLAGS.includes(value)) {
        reasons.push(`inventory ${key} ${JSON.stringify(value)} is not true, false or unknown`);
      }
      continue;
    }
    if (!allowed.includes(value)) {
      reasons.push(`inventory ${key} "${value}" is not one of ${allowed.join(' | ')}`);
    }
  }
  return reasons;
}

function orderOf(list, value) {
  const index = list.indexOf(value);
  return index === -1 ? list.length : index;
}

// Orders two wanted cells deterministically: by score, then by matrix order.
function compareWanted(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  return a.order - b.order;
}

// One character pack: the empty matrix, what fills it, and what is missing.
// Deterministic: same entries in, same object out, no clock, no randomness.
export function castForCharacter(character, entries) {
  const mine = (entries ?? []).filter((entry) => entry.character === character);
  const cells = {};
  const unfiled = [];

  for (const framing of FRAMINGS) {
    const grid = {};
    for (const pose of POSES) {
      grid[pose] = {};
      for (const emotion of EMOTIONS) grid[pose][emotion] = { filled: false, angles: [] };
    }
    cells[framing] = { filledCells: 0, emptyCells: 0, totalCells: POSES.length * EMOTIONS.length, grid };
  }

  for (const entry of mine) {
    const reasons = [];
    if (entry.framing === UNKNOWN || !FRAMINGS.includes(entry.framing)) reasons.push('framing unknown');
    if (entry.pose === UNKNOWN || !POSES.includes(entry.pose)) reasons.push('pose unknown');
    if (entry.emotion === UNKNOWN || !EMOTIONS.includes(entry.emotion)) reasons.push('emotion unknown');
    if (reasons.length) {
      unfiled.push({ path: entry.path, reasons });
      continue;
    }
    const cell = cells[entry.framing].grid[entry.pose][entry.emotion];
    cell.angles.push({
      angle: entry.angle,
      path: entry.path,
      nameAngle: factsFromName(entry.path).nameAngle,
    });
  }

  for (const framing of FRAMINGS) {
    const bucket = cells[framing];
    for (const pose of POSES) {
      for (const emotion of EMOTIONS) {
        const cell = bucket.grid[pose][emotion];
        cell.angles.sort(
          (a, b) => orderOf(ANGLES, a.angle) - orderOf(ANGLES, b.angle) || a.path.localeCompare(b.path),
        );
        cell.filled = cell.angles.length > 0;
        if (cell.filled) bucket.filledCells += 1;
      }
    }
    bucket.emptyCells = bucket.totalCells - bucket.filledCells;
  }

  // Blocks: one pose in one framing. The biggest blocks go first. The score says
  // how much a page loses while the block stays empty: usage × framing rank.
  const blocks = [];
  for (const framing of FRAMINGS) {
    for (const pose of POSES) {
      let missingCells = 0;
      for (const emotion of EMOTIONS) if (!cells[framing].grid[pose][emotion].filled) missingCells += 1;
      blocks.push({
        framing,
        pose,
        missingCells,
        totalCells: EMOTIONS.length,
        score: missingCells * FRAMING_PRIORITY[framing] * POSE_USAGE[pose],
      });
    }
  }
  blocks.sort(
    (a, b) =>
      b.score - a.score ||
      orderOf(FRAMINGS, a.framing) - orderOf(FRAMINGS, b.framing) ||
      orderOf(POSES, a.pose) - orderOf(POSES, b.pose),
  );

  // Wanted: each single missing cell, weighted so that a common pose in a front
  // view beats an exotic combination.
  const wanted = [];
  for (const framing of FRAMINGS) {
    for (const pose of POSES) {
      for (const emotion of EMOTIONS) {
        if (cells[framing].grid[pose][emotion].filled) continue;
        for (const angle of ANGLES) {
          wanted.push({
            framing,
            pose,
            emotion,
            angle,
            score:
              FRAMING_PRIORITY[framing] *
              POSE_USAGE[pose] *
              EMOTION_PRIORITY[emotion] *
              ANGLE_PRIORITY[angle],
            order:
              orderOf(FRAMINGS, framing) * 1000 +
              orderOf(POSES, pose) * 100 +
              orderOf(EMOTIONS, emotion) * 10 +
              orderOf(ANGLES, angle),
          });
        }
      }
    }
  }
  wanted.sort(compareWanted);

  // Assets per pose × angle, counted over every asset that has a framing - the
  // cells above need a known pose and emotion, this table does not, so nothing
  // that has a framing disappears from the README.
  const byPoseAngle = {};
  for (const framing of FRAMINGS) {
    byPoseAngle[framing] = {};
    for (const row of [...POSES, UNKNOWN]) {
      byPoseAngle[framing][row] = {};
      for (const angle of ANGLES) byPoseAngle[framing][row][angle] = 0;
    }
  }
  let unframed = 0;
  for (const entry of mine) {
    if (!FRAMINGS.includes(entry.framing)) {
      unframed += 1;
      continue;
    }
    const row = POSES.includes(entry.pose) ? entry.pose : UNKNOWN;
    const angle = ANGLES.includes(entry.angle) ? entry.angle : UNKNOWN;
    byPoseAngle[entry.framing][row][angle] += 1;
  }

  const inCells = FRAMINGS.reduce((sum, framing) => sum + cells[framing].filledCells, 0);
  // A cell is one pose × emotion and holds the angles that exist. A slot is one
  // pose × emotion × angle. Both counts are reported, because a cell that holds
  // only `unknown` looks filled in one count and empty in the other.
  let filledSlots = 0;
  for (const framing of FRAMINGS) {
    for (const pose of POSES) {
      for (const emotion of EMOTIONS) {
        // Distinct angles, not files: six sheets on the same unknown angle fill
        // one slot, not six.
        const angles = new Set(cells[framing].grid[pose][emotion].angles.map((hit) => hit.angle));
        filledSlots += angles.size;
      }
    }
  }
  return {
    character,
    generatedBy: 'npm run assets:cast',
    source: 'index/cutouts.json',
    matrix: {
      poses: POSES,
      emotions: EMOTIONS,
      angles: ANGLES,
      framings: FRAMINGS,
      cellsPerFraming: POSES.length * EMOTIONS.length,
      slotsPerFraming: POSES.length * EMOTIONS.length * ANGLES.length,
    },
    cells,
    byPoseAngle,
    counts: {
      unframed,
      assets: mine.length,
      unfiled: unfiled.length,
      filledCells: inCells,
      emptyCells: FRAMINGS.length * POSES.length * EMOTIONS.length - inCells,
      totalCombinations: FRAMINGS.length * POSES.length * EMOTIONS.length,
      filledSlots,
      emptySlots: FRAMINGS.length * POSES.length * EMOTIONS.length * ANGLES.length - filledSlots,
      totalSlots: FRAMINGS.length * POSES.length * EMOTIONS.length * ANGLES.length,
    },
    gaps: blocks,
    wanted: wanted.slice(0, 10).map(({ order, ...rest }) => rest),
    unfiled,
  };
}

// Counts for the README table: assets per pose × angle in one framing, across all
// emotions. Assets whose pose is unknown land in the `unknown` row, not in a pose.
export function poseAngleCounts(pack, framing) {
  return pack?.byPoseAngle?.[framing] ?? null;
}
