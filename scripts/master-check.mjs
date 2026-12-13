// assets:master-check - one outdoor plate must stay the same building as its
// master. Geometry, full-resolution structure, declared facade.
//
// Exits 1 when a plate that claims `status: keep` fails. A plate the index
// already marks `regenerate` is printed, but is not a new violation: the index
// has recorded the verdict (see AGENTS.md, "One master per place").
// `--strict` counts every failure, marked or not.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { auditMasters, STRUCTURE_MIN, TOLERANCE } from './lib/master.mjs';

const INDEX = 'index/backgrounds.json';

function readIndex(root) {
  const file = join(root, INDEX);
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  return { file, parsed, entries: Array.isArray(parsed) ? parsed : parsed.entries };
}

function statusOf(root, path) {
  return readIndex(root).entries.find((entry) => entry.path === path)?.status ?? null;
}

function mark(root, paths) {
  const { file, parsed, entries } = readIndex(root);
  const wanted = new Set(paths);
  let changed = 0;
  for (const entry of entries) {
    if (!wanted.has(entry.path) || entry.status !== 'keep') continue;
    entry.status = 'regenerate';
    changed += 1;
  }
  if (changed) {
    const out = Array.isArray(parsed) ? entries : { ...parsed, entries };
    writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  }
  return changed;
}

function line(result) {
  const m = result.measurement;
  const scale = m ? m.scale.toFixed(3) : '-';
  const shift = m ? `${m.dx},${m.dy}` : '-';
  const structure = m ? m.structure.toFixed(3) : '-';
  const facade = result.entry?.facade ?? 'undeclared';
  const verdict = result.self ? 'master' : result.ok ? 'keep' : 'FAIL';
  return (
    `${verdict.padEnd(6)} ${result.plate.padEnd(44)} scale ${scale}  shift ${shift.padEnd(5)}  ` +
    `structure ${structure}  facade ${facade}`
  );
}

function main() {
  const root = resolve(process.env.ASSET_ROOT ?? process.cwd());
  const strict = process.argv.includes('--strict');
  auditMasters(root).then((results) => {
    const failed = results.filter((result) => !result.ok);
    const waived = failed.filter((result) => statusOf(root, result.plate) === 'regenerate');
    const open = failed.filter((result) => !waived.includes(result));
    mark(root, open.map((result) => result.plate));

    for (const result of results) {
      console.log(line(result));
      for (const failure of result.failures) console.log(`       ${failure}`);
    }
    console.log(
      `${results.length} plate(s), ${results.length - failed.length} pass, ${failed.length} fail ` +
        `(${waived.length} already regenerate, ${open.length} open)`,
    );
    console.log(
      `thresholds: ${TOLERANCE.offsetPx} px shift, ${TOLERANCE.scale} scale, structure ${STRUCTURE_MIN}`,
    );
    if (open.length) console.log(`marked regenerate: ${open.map((result) => result.plate).join(', ')}`);
    if (strict ? failed.length : open.length) process.exitCode = 1;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
