import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { makePng, tinyCutout } from './fixtures.mjs';
import { sha256 } from '../lib/image.mjs';
import { audit, markRegenerate } from '../check.mjs';
import { buildGallery } from '../gallery.mjs';

function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'factory-assets-'));
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, 'index'), { recursive: true });
  copyFileSync(join(process.cwd(), 'scripts', 'gallery-template.md'), join(root, 'scripts', 'gallery-template.md'));
  return root;
}

function entryFor(root, path, extra = {}) {
  const png = makePng(tinyCutout());
  writeFileSync(join(root, path), png);
  return {
    path,
    kind: 'cutout',
    width: 3,
    height: 3,
    bytes: png.length,
    sha256: sha256(png),
    license: 'internal',
    origin: 'test fixture',
    status: 'keep',
    notes: '',
    ...extra,
  };
}

test('gallery lists every file with its real size and the generated note', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'cutouts'));
    const entry = entryFor(root, 'cutouts/hero-stand.png');
    writeFileSync(join(root, 'index', 'cutouts.json'), JSON.stringify([entry], null, 2));
    const readme = buildGallery(root);
    assert.match(readme, /npm run assets:gallery/);
    assert.match(readme, /## cutouts/);
    assert.match(readme, /<img src="cutouts\/hero-stand.png" width="240">/);
    assert.match(readme, /3x3/);
    assert.match(readme, /## Regenerate/);
    assert.match(readme, /Nothing to regenerate/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('gallery puts a marked entry under Regenerate with a reason', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'cutouts'));
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';
    writeFileSync(join(root, 'cutouts', 'hero-stand.svg'), svg);
    const entry = {
      path: 'cutouts/hero-stand.svg',
      kind: 'cutout',
      width: 10,
      height: 10,
      bytes: Buffer.byteLength(svg),
      sha256: sha256(Buffer.from(svg)),
      license: 'internal',
      origin: 'test fixture',
      status: 'regenerate',
      notes: '',
    };
    writeFileSync(join(root, 'index', 'cutouts.json'), JSON.stringify([entry], null, 2));
    const readme = buildGallery(root);
    assert.match(readme, /\| `cutouts\/hero-stand.svg` \| cutout is a svg, not a PNG/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('check fails a duplicate hash, a missing entry and a wrong name, and marks the offenders', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'cutouts'));
    const entry = entryFor(root, 'cutouts/hero-stand.png');
    const copy = entryFor(root, 'cutouts/Hero Copy.png');
    writeFileSync(join(root, 'index', 'cutouts.json'), JSON.stringify([entry, copy], null, 2));

    const result = audit(root);
    const reasons = result.violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.ok(reasons.some((line) => line.includes('Hero Copy.png') && line.includes('does not match')));
    assert.ok(reasons.some((line) => line.includes('sha256')));

    const marked = markRegenerate(root, result);
    assert.ok(marked.length > 0);
    const second = audit(root);
    assert.equal(second.violations.length, result.violations.length);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('check fails a missing index entry and an entry with no file', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'cutouts'));
    const entry = entryFor(root, 'cutouts/hero-stand.png');
    writeFileSync(join(root, 'cutouts', 'ghost-run.png'), makePng(tinyCutout()));
    writeFileSync(
      join(root, 'index', 'cutouts.json'),
      JSON.stringify([entry, { ...entry, path: 'cutouts/gone-screen.png' }], null, 2),
    );
    const reasons = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.ok(reasons.some((line) => line.includes('ghost-run.png') && line.includes('no entry')));
    assert.ok(reasons.some((line) => line.includes('gone-screen.png') && line.includes('missing file')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('check fails a size that differs from the family standard', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'props'));
    const rows = tinyCutout();
    const good = makePng(rows);
    writeFileSync(join(root, 'props', 'door-a.png'), good);
    writeFileSync(join(root, 'props', 'door-b.png'), good);
    const red = [255, 0, 0, 255];
    const wide = [red, red, red, red, red, red];
    const big = makePng([wide, wide, wide]);
    writeFileSync(join(root, 'props', 'door-c.png'), big);
    const entry = (path, bytes, width) => ({
      path,
      kind: 'prop',
      width,
      height: 3,
      bytes,
      sha256: 'x' + path,
      license: 'internal',
      origin: 'test',
      status: 'keep',
      notes: '',
    });
    writeFileSync(
      join(root, 'index', 'props.json'),
      JSON.stringify(
        [
          entry('props/door-a.png', good.length, 3),
          entry('props/door-b.png', good.length, 3),
          entry('props/door-c.png', big.length, 6),
        ],
        null,
        2,
      ),
    );
    const reasons = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.ok(reasons.some((line) => line.includes('door-c.png') && line.includes('family standard 3x3')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
