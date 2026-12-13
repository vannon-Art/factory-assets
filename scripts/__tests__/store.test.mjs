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
    license: 'CC-BY-4.0',
    origin: 'test fixture',
    status: 'keep',
    notes: '',
    // The cast inventory every cutout entry must carry since the cast packs.
    character: 'vannon',
    pose: 'stand',
    emotion: 'neutral',
    angle: 'unknown',
    framing: 'full',
    gaze: 'unknown',
    hasText: 'unknown',
    emptyBackground: 'unknown',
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
      license: 'CC-BY-4.0',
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

test('check skips the size rule for a file with no measurable size', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'references'));
    const rows = tinyCutout();
    const a = makePng(rows);
    const b = makePng(rows.map((row) => row.map(([r, g, , alpha]) => [r, g, 1, alpha])));
    writeFileSync(join(root, 'references', 'vannon-portrait.png'), a);
    writeFileSync(join(root, 'references', 'shinon-portrait.png'), b);
    const source = '{"tool":"test"}';
    writeFileSync(join(root, 'references', 'sources.json'), source);
    const entry = (path, buffer, width) => ({
      path,
      kind: 'reference',
      width,
      height: width === null ? null : 3,
      bytes: buffer.length,
      sha256: sha256(buffer),
      license: 'CC-BY-4.0',
      origin: 'test',
      status: 'keep',
      notes: '',
    });
    writeFileSync(
      join(root, 'index', 'references.json'),
      JSON.stringify(
        [
          entry('references/vannon-portrait.png', a, 3),
          entry('references/shinon-portrait.png', b, 3),
          entry('references/sources.json', Buffer.from(source), null),
        ],
        null,
        2,
      ),
    );
    const reasons = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.deepEqual(reasons, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('check skips the size rule for an entry marked canvas: own', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'references'));
    const rows = tinyCutout();
    const good = makePng(rows);
    const other = makePng(rows.map((row) => row.map(([r, g, , alpha]) => [r, g, 1, alpha])));
    writeFileSync(join(root, 'references', 'vannon-portrait.png'), good);
    writeFileSync(join(root, 'references', 'shinon-portrait.png'), other);
    const red = [255, 0, 0, 255];
    const wide = [red, red, red, red, red, red];
    const sheet = makePng([wide, wide, wide]);
    writeFileSync(join(root, 'references', 'chapter01-contact-sheet.png'), sheet);
    const entry = (path, buffer, width, extra = {}) => ({
      path,
      kind: 'reference',
      width,
      height: 3,
      bytes: buffer.length,
      sha256: 'x' + path,
      license: 'CC-BY-4.0',
      origin: 'test',
      status: 'keep',
      notes: '',
      ...extra,
    });
    writeFileSync(
      join(root, 'index', 'references.json'),
      JSON.stringify(
        [
          entry('references/vannon-portrait.png', good, 3),
          entry('references/shinon-portrait.png', good, 3),
          entry('references/chapter01-contact-sheet.png', sheet, 6, {
            canvas: 'own',
            notes: 'montage sheet, own canvas',
          }),
        ],
        null,
        2,
      ),
    );
    const reasons = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.deepEqual(reasons, []);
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
      license: 'CC-BY-4.0',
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

test('an entry with license internal fails the check', () => {
  const root = workspace();
  try {
    mkdirSync(join(root, 'cutouts'), { recursive: true });
    const entry = entryFor(root, 'cutouts/vannon-stand.png', { license: 'internal' });
    const indexFile = join(root, 'index', 'cutouts.json');
    writeFileSync(indexFile, JSON.stringify([entry], null, 2));

    const refused = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.ok(
      refused.some((line) => line.includes('vannon-stand.png') && line.includes('license')),
      `an internal licence must be refused, got: ${refused.join(' | ')}`,
    );

    writeFileSync(indexFile, JSON.stringify([{ ...entry, license: 'CC-BY-4.0' }], null, 2));
    const accepted = audit(root).violations.map((violation) => `${violation.path} ${violation.reason}`);
    assert.ok(
      !accepted.some((line) => line.includes('license')),
      `CC-BY-4.0 must pass, got: ${accepted.join(' | ')}`,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
