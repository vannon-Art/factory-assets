# factory-assets

Private store for every image asset of the Webkit-Factory manhwa pipeline.

**This README is generated. Do not edit it by hand. Run `npm run assets:gallery`.**
It is the visual check: every asset appears once, grouped, so you can see what holds the style and what does not. Assets that fail the consistency check are listed under `Regenerate`.

## Flat on purpose

One level. Everything findable by name, nothing hidden in deep folders.

```
cutouts/       vannon-stand-wary.png, vannon-stand-wary-alpha.png, ...
backgrounds/   backstreet-front.svg, backstreet-front-panel.svg, ...
props/         door-service.png, ...
fx/            rain-heavy.png, ...
palettes/      night-rain.json, ...
fonts/         barlow-medium.ttf, ...
references/    chapter01-contact-sheet.jpg, ...
index/         one json per family, built into assets.json
licenses/      notes per asset family
inbox/         raw drops, not sorted yet
```

File name: `<subject>-<variant>[-<view>].<ext>`. Lowercase, ASCII, hyphens.

## Commands

```
npm run assets:index     rebuild index/assets.json from the family indexes
npm run assets:check     consistency check, exit 1 on any violation
npm run assets:gallery   rebuild this README plus GALLERY.md from the indexes
```

## The one rule

Consistency. An asset is allowed here when `assets:check` passes for it. The check compares every file with its family: pixel size, alpha, palette distance, naming, hash, index entry. A file that fails is not deleted. It is marked `regenerate` and shown in the `Regenerate` section so a new image can be made against the same slot.
