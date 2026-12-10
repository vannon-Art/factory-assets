# factory-assets

Private store for every cutout and image asset of the Webkit-Factory manhwa pipeline.
The code stays in `vannon-Art/Webkit-Factory`. Assets live here, sorted, once, forever.

## Why this repo exists

Webkit-Factory is a code repo. Every PNG committed there makes a clone slower and every diff unreadable. This repo holds the binaries. The code repo holds the rule for reading them.

## Structure

```
cast/            character cutouts, one folder per character
  <character>/   <character>-<pose>.png + .masks/ (alpha, hair, rim)
backgrounds/     scene plates from the background kit
  <scene>/       scene.json + one folder per view: front, left, back, right
  <scene>/<view>/ plate.svg, glass.svg, frame.svg, opening.svg, silhouette.svg, reflection.svg
props/           objects, doors, signs, small set pieces
fx/              overlays: rain, steam, speed lines, halftone
palettes/        colour tokens and grades
fonts/           fonts, only with a licence that allows storing the binary
references/      contact sheets and source sheets
inbox/           raw drops, not sorted yet
licenses/        licence texts and per-asset notes
index/           assets.json: the one sorted list of everything
```

## Naming

- Lowercase, hyphens, no spaces, no umlauts, ASCII only.
- Cutout: `<character>-<pose>.png`
- Scene view: `<scene>/<view>/plate.svg`
- Mask: `<scene>/<view>/<mask>.svg` with mask in glass, frame, opening, silhouette, reflection
- Never rename a file that is referenced by the code without updating `index/assets.json` in the same commit.

## Rules

1. Every asset is listed in `index/assets.json` with path, size, sha256, licence and origin.
2. No loose files in the root. Files land in `inbox/` first, get sorted, then get filed.
3. One asset, one home. If two scenes need the same plate, they reference the same file.
4. A file over 5 MB needs a note in `licenses/` that says where the original comes from.
5. Nothing here is generated at runtime. If a build step makes a file, the build step is recorded in the asset entry.
