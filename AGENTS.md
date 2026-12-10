# AGENTS.md

Read this before you touch a file. This repo is an asset store with one rule.

## Layout is flat

One level of folders, no nesting: `cutouts/`, `backgrounds/`, `props/`, `fx/`, `palettes/`, `fonts/`, `references/`, `index/`, `licenses/`, `inbox/`.

A scene with four views is four files in `backgrounds/`: `backstreet-front.svg`, `backstreet-left.svg`, `backstreet-back.svg`, `backstreet-right.svg`. Not a folder per scene. Name carries the structure.

## The one rule: consistency

`npm run assets:check` must pass. It compares each file with its family and fails on:

- a name that does not match `<subject>-<variant>[-<view>].<ext>`, lowercase ASCII
- a size or aspect that differs from the family standard
- a cutout that is not a transparent PNG, or has no transparent corner
- a colour palette that drifts from the family palette beyond the tolerance
- the same sha256 twice under different names
- a file with no index entry, or an index entry with no file

A failing file is never deleted and never silently fixed. It is marked `status: regenerate` in its family index and it shows up in the README under `Regenerate`. That section is the work list for new images.

## Index

`index/<family>.json` is written by hand or by a tool, one file per family. `index/assets.json` is built from them, never edited.
Every entry: `path`, `kind`, `width`, `height`, `bytes`, `sha256`, `license`, `origin`, `status` (`keep` or `regenerate`), `notes`.

## Rules of work

1. Sort, do not dump. Root stays empty. New files land in `inbox/` and get filed in the same commit.
2. Never delete an asset. A changed asset gets a new name and the old entry gets `supersededBy`.
3. No code in this repo except `scripts/` and `package.json`.
4. No secrets, no personal data, no art without a licence note.
5. `npm run assets:check` green before you claim anything. Say the exit code.
6. Two agents never own the same family. If you did not create `index/<family>.json`, do not touch it.
