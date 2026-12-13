// Real chroma keyer: a JPEG figure on flat #00ff00 becomes an RGBA cut-out.
//
// Read with sharp, decide with hue and saturation, never with a hard-coded
// rectangle. A pixel is keyed when it sits near the chroma hue (120 degrees)
// with real saturation; the band between `solid` and `clear` gets a partial
// alpha so the silhouette keeps an anti-aliased edge instead of a stair-step.
// The green that survives on the edge pixels is despilled by capping the green
// channel at max(red, blue).
//
// Nothing here reads the clock, the locale or a random source, and the PNG is
// written by scripts/lib/png.mjs (fixed filter, one IDAT, no timestamp), so two
// runs on the same input write byte-identical files.
//
// The sources are the committed raws in references/, so a fresh clone can run
// this without any download. Two targets: the bystander family goes to extras/,
// the canon cast goes to cutouts/ with its inventory filled from what the shot
// proves (front view, full body, camera gaze).
//
// Usage: node scripts/key.mjs [--in references] [--margin 4]

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { writePng } from './lib/png.mjs';

// The chroma reference. Not a sample of one image: #00ff00 is hue 120, sat 1.
// A second backdrop is in use: #ff7a00 is hue 28.7, sat 1. Orange sits close to
// skin, so it gets a tighter hue window, a higher despill floor (pale skin scores
// about 0.14 and must not be despilled) and a red-channel despill instead of a
// green one. Same keyer, different numbers, no per-file fixes.
// A third backdrop: #e00000 is hue 0, sat 1. Red is a narrow hue window around
// 0, and the hue distance is circular, so the magenta hair at hue ~300 is 60
// degrees away and outside the window. Skin at hue 20-25 is outside it too.
export const KEYS = {
  green: { hue: 120, hueSpan: 55, minValue: 0.25, despillFrom: 0.12, despill: 'green' },
  orange: { hue: 28.7, hueSpan: 20, minValue: 0.3, despillFrom: 0.35, despill: 'red' },
  // Red carries a hard dark floor. A jaw shadow is a dark warm red-brown, and
  // without the floor the alpha ramp reached into it and left a mottled
  // translucent band on Shinon's neck. No pixel darker than 0.55 value may score
  // as backdrop; the #e00000 plate sits at 0.878, so it still clears.
  red: { hue: 0, hueSpan: 20, minValue: 0.3, darkFloor: 0.55, despillFrom: 0.35, despill: 'red' },
  // The Shinon re-shoots use a lighter orange plate: #ff9a2a, hue 32, sat 0.835.
  // Keyed with the `orange` numbers a backdrop pixel only scores 0.70, a thin
  // margin over `clear`, so JPEG noise in the plate leaks a translucent haze
  // (measured soft edge 8.9k-11.5k px against 2k-4k with the hue matched).
  'orange-bright': { hue: 32, hueSpan: 45, minValue: 0.25, despillFrom: 0.12, despill: 'red-band' },
};

export const CHROMA = KEYS.green;

// Key score bands. score >= clear -> alpha 0, score <= solid -> alpha 255,
// between the two a linear ramp. These are keyer settings, not per-file fixes.
export const ALPHA = { clear: 0.55, solid: 0.28 };

// Despill starts above this score so untouched interior pixels keep their colour.
export const DESPILL_FROM = KEYS.green.despillFrom;

export const MARGIN = 4;

// A detached alpha component smaller than this is noise, not drawing. The keyer
// found 1-px specks on the frame edge of two full-body raws (alpha 7, 18 and 62):
// too faint to see, but enough for the content box to grow to the whole canvas,
// after which the corner test fails two corners. A real detail (a strand, a
// highlight, a chain link) is attached to the figure and never this small, so one
// floor in one place replaces a per-file fix.
export const MIN_COMPONENT = 8;

// The canon cast: same keyer, target cutouts/. The inventory is the part of the
// shot that can be checked by looking: one figure, whole body, facing the
// camera, no lettering, figure on the backdrop edges. Emotion and gaze differ per
// shot, so each source carries its own; these two defaults apply when it does not.
const CAST_INVENTORY = {
  pose: 'stand',
  emotion: 'neutral',
  angle: 'front',
  framing: 'full',
  gaze: 'camera',
  hasText: false,
  emptyBackground: true,
};

export const SOURCES = [
  {
    name: 'extra-salaryman-umbrella',
    family: 'extras',
    role: 'tired office worker with a closed umbrella',
  },
  { name: 'extra-courier-phone', family: 'extras', role: 'courier with backpack and phone' },
  { name: 'extra-guard-cap', family: 'extras', role: 'broad security guard with cap' },
  { name: 'extra-woman-jacket', family: 'extras', role: 'young woman, hands in pockets' },
  { name: 'extra-oldman-cane', family: 'extras', role: 'old man with a cane' },
  { name: 'extra-cat-stray', family: 'extras', role: 'wet stray cat' },
  { name: 'vannon-stand-neutral', family: 'cutouts', character: 'vannon' },
  // Shinon's four stand emotions exist twice on purpose: this row reproduces the
  // kept green cut (`-green.png`) from the green raw, the orange row further down
  // writes the live file from the orange re-shoot.
  { name: 'shinon-stand-neutral-green', family: 'cutouts', character: 'shinon', file: 'shinon-stand-neutral' },
  { name: 'lhytaria-stand-neutral', family: 'cutouts', character: 'lhytaria' },
  { name: 'lillith-stand-neutral', family: 'cutouts', character: 'lillith' },
  // Batch cast emotions 1: three emotions per character, same pose and framing.
  { name: 'vannon-stand-shocked', family: 'cutouts', character: 'vannon', emotion: 'shocked', gaze: 'camera' },
  { name: 'shinon-stand-shocked-green', family: 'cutouts', character: 'shinon', emotion: 'shocked', gaze: 'camera', file: 'shinon-stand-shocked' },
  { name: 'lhytaria-stand-shocked', family: 'cutouts', character: 'lhytaria', emotion: 'shocked', gaze: 'camera' },
  { name: 'lillith-stand-shocked', family: 'cutouts', character: 'lillith', emotion: 'shocked', gaze: 'camera' },
  { name: 'vannon-stand-afraid', family: 'cutouts', character: 'vannon', emotion: 'afraid', gaze: 'camera' },
  { name: 'shinon-stand-afraid-green', family: 'cutouts', character: 'shinon', emotion: 'afraid', gaze: 'camera', file: 'shinon-stand-afraid' },
  { name: 'lhytaria-stand-afraid', family: 'cutouts', character: 'lhytaria', emotion: 'afraid', gaze: 'camera' },
  { name: 'lillith-stand-afraid', family: 'cutouts', character: 'lillith', emotion: 'afraid', gaze: 'camera' },
  { name: 'vannon-stand-embarrassed', family: 'cutouts', character: 'vannon', emotion: 'embarrassed', gaze: 'left' },
  { name: 'shinon-stand-embarrassed-green', family: 'cutouts', character: 'shinon', emotion: 'embarrassed', gaze: 'left', file: 'shinon-stand-embarrassed' },
  // Batch cast emotions 2: angry for all four, and Shinon's four stand emotions
  // re-shot on the orange backdrop so the green key stops touching her hair.
  {
    name: 'shinon-stand-neutral',
    family: 'cutouts',
    character: 'shinon',
    file: 'shinon-stand-neutral-orange',
    key: 'orange-bright',
  },
  {
    name: 'shinon-stand-shocked',
    family: 'cutouts',
    character: 'shinon',
    emotion: 'shocked',
    gaze: 'camera',
    file: 'shinon-stand-shocked-orange',
    key: 'orange-bright',
  },
  {
    name: 'shinon-stand-afraid',
    family: 'cutouts',
    character: 'shinon',
    emotion: 'afraid',
    gaze: 'camera',
    file: 'shinon-stand-afraid-orange',
    key: 'orange-bright',
  },
  {
    name: 'shinon-stand-embarrassed',
    family: 'cutouts',
    character: 'shinon',
    emotion: 'embarrassed',
    gaze: 'left',
    file: 'shinon-stand-embarrassed-orange',
    key: 'orange-bright',
  },
  {
    name: 'shinon-stand-angry',
    family: 'cutouts',
    character: 'shinon',
    emotion: 'angry',
    gaze: 'camera',
    file: 'shinon-stand-angry-orange',
    key: 'orange-bright',
  },
  { name: 'vannon-stand-angry', family: 'cutouts', character: 'vannon', emotion: 'angry', gaze: 'camera' },
  { name: 'lhytaria-stand-angry', family: 'cutouts', character: 'lhytaria', emotion: 'angry', gaze: 'camera' },
  { name: 'lillith-stand-angry', family: 'cutouts', character: 'lillith', emotion: 'angry', gaze: 'camera' },
  { name: 'lhytaria-stand-embarrassed', family: 'cutouts', character: 'lhytaria', emotion: 'embarrassed', gaze: 'left' },
  { name: 'lillith-stand-embarrassed', family: 'cutouts', character: 'lillith', emotion: 'embarrassed', gaze: 'left' },
  // Batch hero/antagonist/animal 1. The four leads in the hero pose, two new
  // antagonists, two animals. `inventory` overrides the default stand/neutral
  // cell for the rows where the shot proves something else.
  {
    name: 'vannon-hero-heroic',
    family: 'cutouts',
    character: 'vannon',
    inventory: { pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'shinon-hero-heroic',
    family: 'cutouts',
    character: 'shinon',
    inventory: { pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'lhytaria-hero-heroic',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'lillith-hero-heroic',
    family: 'cutouts',
    character: 'lillith',
    inventory: { pose: 'hero', emotion: 'heroic' },
  },
  // `cold` and `tense` are not matrix emotions, so the emotion stays unknown and
  // counts as a gap. The pose is the plain stand the shot shows.
  { name: 'vex-stand-cold', family: 'cutouts', character: 'vex', inventory: { pose: 'stand' } },
  { name: 'morrow-stand-tense', family: 'cutouts', character: 'morrow', inventory: { pose: 'stand' } },
  { name: 'animal-crow-perched', family: 'extras', role: 'black crow, perched' },
  { name: 'animal-dog-stray', family: 'extras', role: 'wet stray dog' },
  // Batch challenged 1: the last missing lead emotion, plus the Vex retry with a
  // clean ground line. Shinon was shot on orange, the rest on green.
  { name: 'vex-stand-cold-v2', family: 'cutouts', character: 'vex', inventory: { pose: 'stand' } },
  {
    name: 'vannon-stand-challenged',
    family: 'cutouts',
    character: 'vannon',
    inventory: { emotion: 'challenged' },
  },
  {
    name: 'shinon-stand-challenged-orange',
    family: 'cutouts',
    character: 'shinon',
    key: 'orange',
    inventory: { emotion: 'challenged' },
  },
  {
    name: 'lhytaria-stand-challenged',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { emotion: 'challenged' },
  },
  {
    name: 'lillith-stand-challenged',
    family: 'cutouts',
    character: 'lillith',
    inventory: { emotion: 'challenged' },
  },
  // Batch close 1: the close/stand/neutral cell for all four leads, plus the red
  // retry of Shinon's challenged full body. Shinon is on red now, not orange.
  {
    name: 'vannon-close-neutral',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'neutral' },
  },
  {
    name: 'shinon-close-neutral-red',
    family: 'cutouts',
    character: 'shinon',
    key: 'red',
    inventory: { framing: 'close', pose: 'stand', emotion: 'neutral' },
  },
  {
    name: 'lhytaria-close-neutral',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'neutral' },
  },
  {
    name: 'lillith-close-neutral',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'neutral' },
  },
  {
    name: 'shinon-stand-challenged-red',
    family: 'cutouts',
    character: 'shinon',
    key: 'red',
    inventory: { emotion: 'challenged' },
  },
  // Batch close emotions 1: wary and focused for all four leads, close framing.
  // Shinon is on red again, with a solid hair mass in the prompt.
  {
    name: 'vannon-close-wary',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'wary' },
  },
  {
    name: 'shinon-close-wary-red',
    family: 'cutouts',
    character: 'shinon',
    key: 'red',
    inventory: { framing: 'close', pose: 'stand', emotion: 'wary' },
  },
  {
    name: 'lhytaria-close-wary',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'wary' },
  },
  {
    name: 'lillith-close-wary',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'wary' },
  },
  {
    name: 'vannon-close-focused',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'focused' },
  },
  {
    name: 'shinon-close-focused-red',
    family: 'cutouts',
    character: 'shinon',
    key: 'red',
    inventory: { framing: 'close', pose: 'stand', emotion: 'focused' },
  },
  {
    name: 'lhytaria-close-focused',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'focused' },
  },
  {
    name: 'lillith-close-focused',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'focused' },
  },
  // Batch close desk 1: the close/desk/neutral cell for all four leads. Waist-up,
  // seated at a desk edge, one hand on the desk. All four on green; green was
  // never Shinon's problem and is the shortest path.
  {
    name: 'vannon-close-desk-neutral',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'neutral' },
  },
  {
    name: 'shinon-close-desk-neutral',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'neutral' },
  },
  {
    name: 'lhytaria-close-desk-neutral',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'desk', emotion: 'neutral' },
  },
  {
    name: 'lillith-close-desk-neutral',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'desk', emotion: 'neutral' },
  },
  // Batch close desk 2: the wary and focused emotions of the same cell. Same green
  // plate, same waist-up desk framing. Green for all four, Shinon included.
  {
    name: 'vannon-close-desk-wary',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'shinon-close-desk-wary',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'lhytaria-close-desk-wary',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'lillith-close-desk-wary',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'vannon-close-desk-focused',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'focused' },
  },
  {
    name: 'shinon-close-desk-focused',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'focused' },
  },
  {
    name: 'lhytaria-close-desk-focused',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'desk', emotion: 'focused' },
  },
  {
    name: 'lillith-close-desk-focused',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'desk', emotion: 'focused' },
  },
  // Batch hero + re-shoots. The four close/hero/heroic busts fill a hole that was
  // empty for every character. The other four re-shoot files this store already
  // rejected: one severed hair strand and three faces that read as angry, not wary.
  {
    name: 'vannon-close-hero-heroic',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'shinon-close-hero-heroic',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'lhytaria-close-hero-heroic',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'lillith-close-hero-heroic',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'hero', emotion: 'heroic' },
  },
  {
    name: 'vannon-close-desk-focused-v2',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'focused' },
  },
  {
    name: 'shinon-close-desk-wary-v2',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'lhytaria-close-desk-wary-v2',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  {
    name: 'lillith-close-desk-wary-v2',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'desk', emotion: 'wary' },
  },
  // Batch close stand emotions: the two cheapest slots left in close/stand, the
  // row that already had art. Head and shoulders, front view, green plate, and
  // vannon's hair again drawn as one closed mass.
  {
    name: 'vannon-close-skeptical',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  {
    name: 'shinon-close-skeptical',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  {
    name: 'lhytaria-close-skeptical',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  {
    name: 'lillith-close-skeptical',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  {
    name: 'vannon-close-challenged',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'challenged' },
  },
  {
    name: 'shinon-close-challenged',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'challenged' },
  },
  {
    name: 'lhytaria-close-challenged',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'challenged' },
  },
  {
    name: 'lillith-close-challenged',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'challenged' },
  },
  // Third try at Shinon skeptical. The first two came back as a scowl; this shot
  // asks for one brow high, one corner of the mouth up, no lowered brows.
  {
    name: 'shinon-close-skeptical-v2',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  // Batch vex close set: the antagonist had one unlabeled file, so no Vex panel in
  // the chapter proof could compose. Seven close busts and one full figure, all on
  // green, same character lock as his existing plate.
  {
    name: 'vex-close-neutral',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'neutral' },
  },
  {
    name: 'vex-close-wary',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'wary' },
  },
  {
    name: 'vex-close-challenged',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'challenged' },
  },
  {
    name: 'vex-close-amused',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'amused' },
  },
  {
    name: 'vex-close-angry',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'angry' },
  },
  {
    name: 'vex-close-skeptical',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'skeptical' },
  },
  {
    name: 'vex-close-defensive',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'defensive' },
  },
  {
    name: 'vex-stand-neutral',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'full', pose: 'stand', emotion: 'neutral' },
  },
  // Batch movement poses: the block the chapter proof kept failing on. Full body,
  // front, green. Vex's prompt now names his outfit so the walk matches his busts.
  {
    name: 'vannon-walk-neutral',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'full', pose: 'walk', emotion: 'neutral' },
  },
  {
    name: 'shinon-walk-neutral',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'full', pose: 'walk', emotion: 'neutral' },
  },
  {
    name: 'lillith-walk-neutral',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'full', pose: 'walk', emotion: 'neutral' },
  },
  {
    name: 'vex-walk-wary',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'full', pose: 'walk', emotion: 'wary' },
  },
  {
    name: 'vannon-command-focused',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'full', pose: 'command', emotion: 'focused' },
  },
  {
    name: 'shinon-command-focused',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'full', pose: 'command', emotion: 'focused' },
  },
  {
    name: 'shinon-guard-wary',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'full', pose: 'guard', emotion: 'wary' },
  },
  {
    name: 'lhytaria-sit-focused',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'full', pose: 'sit', emotion: 'focused' },
  },
  // Batch slot exact faces: the slots the chapter script names, in the emotion it
  // names. The last batch walked with neutral faces; these walk with the right one.
  {
    name: 'vannon-walk-focused',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'full', pose: 'walk', emotion: 'focused' },
  },
  {
    name: 'shinon-walk-wary',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'full', pose: 'walk', emotion: 'wary' },
  },
  {
    name: 'lillith-walk-focused',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'full', pose: 'walk', emotion: 'focused' },
  },
  {
    name: 'shinon-close-arms-crossed-focused',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'arms-crossed', emotion: 'focused' },
  },
  {
    name: 'lillith-lean-amused',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'full', pose: 'lean', emotion: 'amused', angle: 'three-quarter' },
  },
  {
    name: 'lillith-guard-defensive',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'full', pose: 'guard', emotion: 'defensive' },
  },
  {
    name: 'vex-stand-defensive',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'full', pose: 'stand', emotion: 'defensive' },
  },
  {
    name: 'vannon-close-concerned',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'concerned' },
  },

  // Batch close emotions 2: the close-range faces the chapter needs, plus Vex
  // walking three-quarter.
  {
    name: 'lhytaria-close-afraid',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'afraid' },
  },
  {
    name: 'lhytaria-close-concerned',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'concerned' },
  },
  {
    name: 'lhytaria-close-shocked',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'shocked' },
  },
  {
    name: 'shinon-close-concerned-v2',
    family: 'cutouts',
    character: 'shinon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'concerned' },
  },
  {
    name: 'lillith-close-defensive',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'defensive' },
  },
  {
    name: 'lillith-close-angry',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'close', pose: 'stand', emotion: 'angry' },
  },
  {
    name: 'vannon-close-angry',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'angry' },
  },
  {
    name: 'vex-walk-challenged',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'full', pose: 'walk', emotion: 'challenged', angle: 'three-quarter' },
  },

  // Batch props family and renders: re-shoots for the slots that failed, plus the
  // first two props. The props are single objects on green, 1024x1024.
  {
    name: 'vannon-close-angry-v2',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'close', pose: 'stand', emotion: 'angry' },
  },
  {
    name: 'vannon-stand-defensive',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'full', pose: 'stand', emotion: 'defensive' },
  },
  {
    name: 'vannon-walk-focused-v2',
    family: 'cutouts',
    character: 'vannon',
    inventory: { framing: 'full', pose: 'walk', emotion: 'focused' },
  },
  {
    name: 'vex-command-challenged',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'full', pose: 'command', emotion: 'challenged' },
  },
  {
    name: 'vex-close-defensive-tq',
    family: 'cutouts',
    character: 'vex',
    inventory: { framing: 'close', pose: 'stand', emotion: 'defensive', angle: 'three-quarter' },
  },
  {
    name: 'lillith-lean-amused-v2',
    family: 'cutouts',
    character: 'lillith',
    inventory: { framing: 'full', pose: 'lean', emotion: 'amused', angle: 'three-quarter' },
  },
  {
    name: 'badge',
    family: 'props',
    inventory: { framing: 'object' },
  },
  {
    name: 'data-drive',
    family: 'props',
    inventory: { framing: 'object' },
  },

  // Close the chapter: the one angle gap with no front sibling, and the last prop.
  {
    name: 'lhytaria-close-defensive-tq',
    family: 'cutouts',
    character: 'lhytaria',
    inventory: { framing: 'close', pose: 'stand', emotion: 'defensive', angle: 'three-quarter' },
  },
  {
    name: 'door-handle',
    family: 'props',
    inventory: { framing: 'object' },
  },
];

// r,g,b in 0..255 -> hue in degrees, saturation and value in 0..1.
export function hsv(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const value = max / 255;
  const saturation = max === 0 ? 0 : delta / max;
  let hue = 0;
  if (delta > 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
  }
  if (hue < 0) hue += 360;
  return { hue, saturation, value };
}

// How close a pixel is to the chroma green, 0..1. Hue distance is circular and
// weighted down, saturation scales it, and a very dark pixel cannot be the flat
// bright background even when its hue is close.
export function keyScore(r, g, b, key = CHROMA) {
  const { hue, saturation, value } = hsv(r, g, b);
  // A key may refuse to key anything darker than a floor. Green, orange and
  // orange-bright have no floor, so their output stays byte-identical.
  if (key.darkFloor && value < key.darkFloor) return 0;
  const distance = Math.abs(hue - key.hue);
  const circular = Math.min(distance, 360 - distance);
  const hueWeight = Math.max(0, 1 - circular / key.hueSpan);
  const valueWeight = Math.min(1, value / key.minValue);
  return saturation * hueWeight * valueWeight;
}

export function alphaFor(score) {
  if (score >= ALPHA.clear) return 0;
  if (score <= ALPHA.solid) return 255;
  return Math.round((255 * (ALPHA.clear - score)) / (ALPHA.clear - ALPHA.solid));
}

// RGBA pixels in, keyed RGBA pixels out, plus the content box before the margin.
// Zeroes every alpha component smaller than `min`. Returns the pixel count.
// Four-way connectivity: a diagonal neighbour is not enough to keep a speck.
function dropSpecks(out, width, height, min) {
  if (min <= 1) return 0;
  const seen = new Uint8Array(width * height);
  const stack = new Int32Array(width * height);
  let removed = 0;
  for (let start = 0; start < width * height; start += 1) {
    if (seen[start] || out[start * 4 + 3] === 0) continue;
    let top = 0;
    stack[top++] = start;
    seen[start] = 1;
    const members = [];
    while (top > 0) {
      const p = stack[--top];
      members.push(p);
      const x = p % width;
      if (x > 0 && !seen[p - 1] && out[(p - 1) * 4 + 3] > 0) { seen[p - 1] = 1; stack[top++] = p - 1; }
      if (x < width - 1 && !seen[p + 1] && out[(p + 1) * 4 + 3] > 0) { seen[p + 1] = 1; stack[top++] = p + 1; }
      if (p >= width && !seen[p - width] && out[(p - width) * 4 + 3] > 0) { seen[p - width] = 1; stack[top++] = p - width; }
      if (p < width * (height - 1) && !seen[p + width] && out[(p + width) * 4 + 3] > 0) { seen[p + width] = 1; stack[top++] = p + width; }
    }
    if (members.length >= min) continue;
    for (const p of members) {
      out[p * 4] = 0;
      out[p * 4 + 1] = 0;
      out[p * 4 + 2] = 0;
      out[p * 4 + 3] = 0;
      removed += 1;
    }
  }
  return removed;
}

export function keyPixels(input, width, height, { margin = MARGIN, key = CHROMA, minComponent = MIN_COMPONENT } = {}) {
  const out = new Uint8ClampedArray(input.length);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = input[i];
      const g = input[i + 1];
      const b = input[i + 2];
      const score = keyScore(r, g, b, key);
      const alpha = alphaFor(score);
      // Despill asks a different question than alpha: is this pixel wearing the
      // backdrop's colour, even if it is too dark to key? The dark floor zeroes
      // the alpha score on a jaw shadow, and that shadow is still red-bounced, so
      // the despill test uses the score without the floor. Keys with no floor get
      // the same number either way, so their output does not move.
      const spill = key.darkFloor ? keyScore(r, g, b, { ...key, darkFloor: 0 }) : score;

      let red = r;
      let green = g;
      let blue = b;
      if (alpha === 0) {
        // Straight-alpha pixels that nobody sees: black keeps a green halo out
        // of the bilinear filter when the cut-out is scaled.
        red = 0;
        green = 0;
        blue = 0;
      } else {
        if (spill > key.despillFrom) {
          if (key.despill === 'red') {
            const cap = Math.max(green, blue);
            if (red > cap) red = cap;
          } else if (key.despill === 'red-band') {
            // Orange is also the colour of skin and lips. Only the anti-aliased
            // edge is touched, and only by the share of the score that belongs
            // to the backdrop, so an opaque cheek keeps its red.
            if (alpha < 255) {
              const weight = Math.min(1, (score - key.despillFrom) / (ALPHA.clear - key.despillFrom));
              const cap = Math.max(green, blue);
              if (red > cap) red -= (red - cap) * weight;
            }
          } else {
            const cap = Math.max(red, blue);
            if (green > cap) green = cap;
          }
        }
      }
      out[i] = red;
      out[i + 1] = green;
      out[i + 2] = blue;
      out[i + 3] = alpha;
    }
  }

  // Drop the specks before the content box is measured.
  const removed = dropSpecks(out, width, height, minComponent);

  // The content box is measured on the cleaned alpha, so one noise pixel on the
  // frame edge cannot grow the crop to the whole canvas and paint a corner.
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (out[(y * width + x) * 4 + 3] === 0) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0) return { pixels: out, width, height, empty: true, softEdge: 0, box: null, removed };

  const crop = {
    x: Math.max(0, minX - margin),
    y: Math.max(0, minY - margin),
    width: Math.min(width, maxX + 1 + margin) - Math.max(0, minX - margin),
    height: Math.min(height, maxY + 1 + margin) - Math.max(0, minY - margin),
  };

  const cropped = new Uint8ClampedArray(crop.width * crop.height * 4);
  let open = 0;
  let soft = 0;
  for (let y = 0; y < crop.height; y += 1) {
    for (let x = 0; x < crop.width; x += 1) {
      const from = ((y + crop.y) * width + (x + crop.x)) * 4;
      const to = (y * crop.width + x) * 4;
      cropped[to] = out[from];
      cropped[to + 1] = out[from + 1];
      cropped[to + 2] = out[from + 2];
      cropped[to + 3] = out[from + 3];
      if (out[from + 3] > 0) open += 1;
      if (out[from + 3] > 0 && out[from + 3] < 255) soft += 1;
    }
  }

  return {
    pixels: cropped,
    width: crop.width,
    height: crop.height,
    empty: false,
    softEdge: soft,
    removed,
    box: { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 },
    crop,
    coverage: (open / (crop.width * crop.height)) * 100,
  };
}

function flag(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

async function readRgba(file) {
  const { data, info } = await sharp(file, { failOn: 'error' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) throw new Error(`${file}: ${info.channels} channels after ensureAlpha, want 4`);
  return { data, width: info.width, height: info.height };
}

// The exact `new-entry` line for one target, so no index field is typed by hand.
function entryCommand(row) {
  const base = `node scripts/new-entry.mjs ${row.family}/${row.name}.png --kind ${
    row.family === 'cutouts' ? 'cutout' : 'extra'
  } --origin "Freebuff image model, chroma green keyed by scripts/key.mjs" --notes "${row.notes}" --canvas own --append`;
  if (row.family === 'extras') {
    return `${base} --role "${row.role}" --view front --has-text false`;
  }
  // A row may carry its inventory flat (`pose`, `emotion`, `gaze`) or as one
  // `inventory` object. Both win over the stand/neutral default, so a row only
  // states what its shot proves.
  const inventory = { ...CAST_INVENTORY, ...(row.inventory ?? {}) };
  for (const key of ['pose', 'emotion', 'angle', 'framing', 'gaze']) {
    if (row[key]) inventory[key] = row[key];
  }
  return `${base} --character ${row.character} --pose ${inventory.pose} --emotion ${inventory.emotion} --angle ${inventory.angle} --framing ${inventory.framing} --gaze ${inventory.gaze} --has-text false --empty-background true`;
}

async function main() {
  // The positional root is optional; a leading flag must not be mistaken for it
  // (`key.mjs --only a,b` looked for a folder named `--only`).
  const first = process.argv[2];
  const root = resolve(first && !first.startsWith('--') ? first : process.cwd());
  const inDir = resolve(root, flag('in', 'references'));
  const margin = Number(flag('margin', String(MARGIN)));
  // `--only a,b` keys just those rows, so adding a batch never rewrites the
  // committed cut-outs of an earlier batch.
  const only = flag('only', null);
  const wanted = only ? new Set(only.split(',').map((name) => name.trim())) : null;

  const rows = [];
  for (const source of SOURCES) {
    if (wanted && !wanted.has(source.name)) continue;
    const input = join(inDir, `${source.file ?? source.name}.jpg`);
    let raw;
    try {
      raw = await readRgba(input);
    } catch (error) {
      console.error(`missing or unreadable source ${input}: ${error.message}`);
      process.exit(1);
    }
    const keyName = source.key ?? flag('key', 'green');
    const chroma = KEYS[keyName];
    if (!chroma) {
      console.error(`unknown key "${keyName}", known: ${Object.keys(KEYS).join(', ')}`);
      process.exit(2);
    }
    const keyed = keyPixels(raw.data, raw.width, raw.height, { margin, key: chroma });
    if (keyed.empty) {
      console.error(`${source.name}: every pixel keyed out, nothing to write`);
      process.exit(1);
    }
    const dir = join(root, source.family);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${source.name}.png`), writePng(keyed.pixels, keyed.width, keyed.height));
    const box = `${keyed.box.x},${keyed.box.y} ${keyed.box.width}x${keyed.box.height}`;
    const pose = source.pose ?? CAST_INVENTORY.pose;
    const emotion = source.emotion ?? CAST_INVENTORY.emotion;
    const lead = source.family === 'extras' ? source.role : `${source.character} ${pose} ${emotion}`;
    rows.push({
      ...source,
      pose,
      emotion,
      angle: source.angle ?? CAST_INVENTORY.angle,
      framing: source.framing ?? CAST_INVENTORY.framing,
      gaze: source.gaze ?? CAST_INVENTORY.gaze,
      width: keyed.width,
      height: keyed.height,
      coverage: keyed.coverage,
      softEdge: keyed.softEdge,
      box,
      key: keyName,
      notes: `${lead}, key ${keyName}, coverage ${keyed.coverage.toFixed(2)}%, soft edge ${keyed.softEdge} px, bbox ${box}, <defect or none>`,
    });
  }

  for (const row of rows) {
    console.log(
      `${row.name.padEnd(26)} ${row.family.padEnd(8)} ${row.width}x${row.height}  coverage ${row.coverage.toFixed(2)}%  bbox ${row.box}  soft edge ${row.softEdge} px`,
    );
  }
  console.log('');
  for (const row of rows) console.log(entryCommand(row));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
