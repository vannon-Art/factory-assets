import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { appendEntry } from '../new-entry.mjs';

function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'factory-assets-new-entry-'));
  mkdirSync(join(root, 'index'), { recursive: true });
  return root;
}

function entryFor(path) {
  return {
    path,
    kind: 'background',
    width: 832,
    height: 1248,
    bytes: 1,
    sha256: 'a'.repeat(64),
    license: 'CC-BY-4.0',
    origin: 'test fixture',
    status: 'keep',
    notes: '',
  };
}

// `--append` must not touch the top-level wrapper of a family index. Before the
// fix it wrote a bare array and backgrounds.json lost its `canvases` list, so
// the next assets:check measured a wrong family standard.
test('appendEntry keeps the canvases wrapper of a family index', () => {
  const root = workspace();
  try {
    const file = join(root, 'index', 'backgrounds.json');
    writeFileSync(
      file,
      `${JSON.stringify(
        {
          canvases: ['880x1184', '832x1248'],
          entries: [entryFor('backgrounds/old.png')],
        },
        null,
        2,
      )}\n`,
    );

    appendEntry(root, entryFor('backgrounds/new.png'));

    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    assert.equal(Array.isArray(parsed), false, 'the wrapper must stay an object');
    assert.deepEqual(parsed.canvases, ['880x1184', '832x1248'], 'canvases must survive the append');
    assert.deepEqual(
      parsed.entries.map((entry) => entry.path),
      ['backgrounds/new.png', 'backgrounds/old.png'],
      'the new entry is appended and the list stays sorted',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Control: an index that is a plain array keeps its shape.
test('appendEntry keeps a plain array index an array', () => {
  const root = workspace();
  try {
    const file = join(root, 'index', 'cutouts.json');
    writeFileSync(file, `${JSON.stringify([entryFor('cutouts/old.png')], null, 2)}\n`);

    appendEntry(root, entryFor('cutouts/new.png'));

    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    assert.equal(Array.isArray(parsed), true);
    assert.deepEqual(parsed.map((entry) => entry.path), ['cutouts/new.png', 'cutouts/old.png']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
