# AGENTS.md

Read `MANIFEST.json` first. It holds every file, every gap and every double.

## The record

A file name is the record: `<character>-<pose>-<framing>-<emotion>-<angle>.png`.
A value the name or `index/<family>.json` does not prove is `unknown`. Do not guess.

## Before you generate

1. A slot with no file is in `gaps`. Fill a gap before you add a second angle.
2. A slot with more than one file is in `duplicates.slots`. The winner is `keep`,
   the others are `superseded`. Do not overwrite, rename or delete them.
3. The new file is named after its slot, exactly, lowercase ASCII.
4. Add the file and its entry to `index/<family>.json` in the same commit, then
   run `npm run assets:index`. `npm run assets:check` must print `0 violation(s)`.
5. `MANIFEST.json` is generated. Never edit it by hand.

## Store rules

- Layout is flat, one level. Of this repo only `scripts/` and `package.json` hold code.
- No asset is ever deleted. An index entry may carry `supersededBy`.
- One family, one owner. If you did not create `index/<family>.json`, do not touch it.
- Sizes, hashes and alpha in `MANIFEST.json` are measured from the bytes on disk.

## One master per place

- An outdoor place has exactly one master plate, named in `locks/master-<place>.json`. Every `ext-<place>-<weather>` file is an edit of that one file.
- A weather state changes the light and the weather only. A new place, a new facade or a new camera is another place: give it a new name, not a new weather.
- `npm run assets:check` runs `assets:master-check`: geometry, full-resolution structure and the declared `facade` must pass, or the entry becomes `regenerate` and the check exits 1.
- A weather state is built, not rendered: `npm run assets:weather-edit -- --place <place> --light <plate> --out <plate>` takes the facade panels of the master lock and only the light and the sky from the light plate.
