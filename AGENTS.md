# AGENTS.md

This repo is an asset store, not an application. Read this before you add, move or delete a file.

## What goes here

Any binary the manhwa pipeline needs: character cutouts, scene plates, view masks, props, effects, fonts, palettes, reference sheets.

What does not go here: code, story text, beat data, page recipes, build output of the code repo.

## Rules

1. Sort, do not dump. A new file belongs in the folder that matches what it is. Root stays clean.
2. File names: lowercase, ASCII, hyphens. Pattern `<subject>-<variant>.<ext>`.
3. Every added, moved or deleted file updates `index/assets.json` in the same commit. The index is the truth, the folders are the shelves.
4. Every asset entry needs: path, width, height, bytes, sha256, licence, origin, and the tool or source that made it.
5. Do not delete or overwrite an asset. If it changes, add the variant with a new name and mark the old one `supersededBy`.
6. Do not move a file the code repo references without a matching change in `vannon-Art/Webkit-Factory`. Check the reference first.
7. No secrets, no keys, no personal data, no third-party art without a licence note.
8. `inbox/` is a waiting room. Do not let files age there.

## When you finish

Say what you added, where it sits, and which index entries changed. Do not claim an asset is registered unless `index/assets.json` shows it.
