# wave-1 — 18 raw renders

Agent 1 (asset generator). Branch `feat/wave-1`. Raw drops only: nothing is sorted,
nothing is keyed, nothing is named `keep`. That call belongs to Agent 2.

Base: `main` at `fdeb28b`. Store read before rendering: `MANIFEST.json`,
`AGENTS.md`, `LICENSING.md`, `locks/characters.json`, `locks/style.json`,
`locks/location-*.json`, `scripts/lib/matrix.mjs` (read only, not changed).

## What this wave actually found

1. **"Vex und Morrow haben keine einzige Cutout-Datei" is false.** `cutouts/` holds
   15 `vex-*` files and 1 `morrow-*` file. Vex has 12 filed slots (7 close, 5 full);
   Morrow has 1 file (`morrow-stand-tense.png`) and it is unfiled, because `tense`
   is not a value in the emotion list.
2. **Two of the five requested names are not contract slots.**
   `vex-close-neutral-front` and `morrow-close-neutral-front` have no pose token
   (`matrix.mjs` would read pose = `unknown` and file both under `unfiled`). Both are
   delivered with the pose token `stand`, which is what every other close-up in the
   store uses. Mapping is in the table below.
3. **Two of the five are duplicates, not gaps.** Slots `vex-stand-full-neutral-front`
   (carried by `vex-stand-neutral.png`, 392x1175) and `vex-stand-close-neutral-front`
   (carried by `vex-close-neutral.png`, 832x1209) are already filled. Delivered
   anyway, as asked. Both are duplicate candidates for Agent 2, nothing overwritten.
4. **The chroma is green, not `#00ff00`.** Measured on the delivered bytes: corner
   pixels run from `#08d10b` to `#52e745`. A keyer needs tolerance, not exact match.
   Eight close-ups have a dark corner, because hair or shoulder reaches the edge.

## The 18 files

All 832x1248, 2:3, same canvas as the generated scene plates. Cutouts PNG, plates
JPG. `corner` = the four corner pixels of the delivered file.

### 1. The Vex and Morrow set (as ordered)

| file | slot | note |
|---|---|---|
| `vex-stand-full-neutral-front.png` | vex-stand-full-neutral-front | Full body, head to toe, feet have only 8 px margin at the bottom. Undercut reads as a swept-back cut, not the hard undercut in the lock. Coat, dark red lining and open dark red collar are all correct. Hands are clean, mouth closed. Best Vex of the set. |
| `vex-command-full-neutral-front.png` | vex-command-full-neutral-front | The raised hand reads as a wave, not as an order: the arm is up and open but the body stays passive. Weakest of the five. Everything else is right: coat, lining, full body, closed mouth. |
| `vex-stand-close-neutral-front.png` | vex-stand-close-neutral-front | Tight head and shoulders, cropped at the chest. Face matches the full body. Grey eyes, cold. Slight: the top of the hair almost touches the frame, so a crop of the top hairline has no room. |
| `morrow-stand-full-neutral-front.png` | morrow-stand-full-neutral-front | Strong full body: shaved head, vest over grey shirt, heavy boots, taped knuckles. The scar is an X across the whole brow, not one scar. Chroma green shows between the fingers; a low-tolerance key punches holes in the fist. |
| `morrow-stand-close-neutral-front.png` | morrow-stand-close-neutral-front | Head and shoulders, flat hard stare, mouth closed. The X-shaped scar reads cartoonish at this size and reaches the middle of the forehead. Shoulders touch the bottom corners, so the bottom edge is not pure green. |

### 2. Angle gaps, taken from `MANIFEST.json`

Picked from the 331 missing angles on the 116 cells that already have a front,
ordered by the store's own ranks (`FRAMING_PRIORITY` x `POSE_USAGE` x
`EMOTION_PRIORITY` x `ANGLE_PRIORITY`) and then cut to a set that a page can use:
the four leads get a three-quarter of their most used close-up cell, three get a
profile for conversation framing, four get a full body three-quarter.

| file | slot | note |
|---|---|---|
| `vannon-stand-close-neutral-three-quarter.png` | vannon-stand-close-neutral-three-quarter | All locks present: messy dark brown hair, amber eyes, stubble, brown techwear jacket, black over-ears. The body turns less than the head, so it reads as a near-front rather than a clean 40 degree turn. |
| `shinon-stand-close-neutral-three-quarter.png` | shinon-stand-close-neutral-three-quarter | Clean 3/4, high bun with loose strands, cyan trim. Mouth is a thin closed line, not a smirk. Good. |
| `lhytaria-stand-close-neutral-three-quarter.png` | lhytaria-stand-close-neutral-three-quarter | **Breaks the brief: a stylus is in her hand at her chin.** Props are not allowed. Also a wide close: hand and half the torso are in frame, not head and shoulders. Locks themselves are right. |
| `lillith-stand-close-neutral-three-quarter.png` | lillith-stand-close-neutral-three-quarter | Magenta-violet hair, violet eyes, asymmetric coat, silver chain. **The mouth is a smirk, so this is `amused`, not `neutral`.** Use it as amused or re-shoot. |
| `vannon-stand-close-neutral-profile.png` | vannon-stand-close-neutral-profile | True side view, one amber eye, stubble. The jaw is heavy and reads older than 27. Bottom right corner is black (shoulder). |
| `shinon-stand-close-neutral-profile.png` | shinon-stand-close-neutral-profile | The best profile of the three: clean silhouette of nose and chin, one eye, cyan collar. Nothing to fix. |
| `lillith-stand-close-neutral-profile.png` | lillith-stand-close-neutral-profile | Good profile, chain visible, mouth closed. Hair hides the jawline on the far side, which is correct for a profile. |
| `vannon-stand-full-neutral-three-quarter.png` | vannon-stand-full-neutral-three-quarter | Best of the set. Head to toe, clean 3/4, cargo trousers, boots, hands empty, no shadow. |
| `lhytaria-stand-full-neutral-three-quarter.png` | lhytaria-stand-full-neutral-three-quarter | Full body, gloves, silver clasps, violet highlights. Hands are small but not deformed. No prop this time. |
| `shinon-stand-full-neutral-three-quarter.png` | shinon-stand-full-neutral-three-quarter | Second best. Full body, boots, clean turn, empty hands. The face stays almost frontal while the body turns. |
| `vex-stand-full-neutral-three-quarter.png` | vex-stand-full-neutral-three-quarter | Full body and 3/4 both present, but he reads younger here than in the front view: same coat, softer face. Small brown smudges on the fingertips. |

### 3. Two background plates

Every one of the ten `locks/location-*.json` files already points at a plate that
exists, so the open place is not a named location: it is the one the story opens
for itself. `docs/chapter-01.json` ends on "There is no floor above us." /
"There is now." No plate exists for that floor and no lock names it.

| file | slot | note |
|---|---|---|
| `floor-above-corridor-night.jpg` | backgrounds/floor-above-corridor-night | Strong depth, one lit strip at the far end, damp floor. **The doors carry readable numerals (1)**, and the noticeboard has pseudo-lettering, so it is not text-free. Needs a cleanup pass or a re-shoot for the `no text` rule. |
| `floor-above-office-night.jpg` | backgrounds/floor-above-office-night | Clean plate: no figures, no lettering, one lit monitor, city lights outside, loosed ceiling cables that sell the wrong floor. Ready as is. |

Both plates have no `locks/location-*.json`. A lock is not mine to write; someone
has to decide the anchors before these get filed.

## Measured chroma per file

```
lhytaria-stand-close-neutral-three-quarter  #37ed01 #40ed03 #31323d #49474f  green 0.239
lhytaria-stand-full-neutral-three-quarter   #13e745 #23e745 #18e943 #20e94a  green 0.794
lillith-stand-close-neutral-profile         #0de40e #1cdd18 #08e70c #18181c  green 0.221
lillith-stand-close-neutral-three-quarter   #2bef05 #37eb0e #28ef04 #1d1b1f  green 0.175
morrow-stand-close-neutral-front            #1be303 #24e102 #737177 #75737c  green 0.339
morrow-stand-full-neutral-front             #10eb03 #21ec00 #13f103 #1cf305  green 0.696
shinon-stand-close-neutral-profile          #21eb04 #2ce905 #1be906 #1adf04  green 0.365
shinon-stand-close-neutral-three-quarter    #2bef04 #33ed03 #23ee05 #25e706  green 0.374
shinon-stand-full-neutral-three-quarter     #36e50d #46e616 #39e711 #40e614  green 0.809
vannon-stand-close-neutral-profile          #4de944 #52e745 #47e93e #775e4e  green 0.351
vannon-stand-close-neutral-three-quarter    #0deb27 #14eb21 #0af320 #090004  green 0.330
vannon-stand-full-neutral-three-quarter     #41ec56 #47e955 #40ec57 #46eb5c  green 0.790
vex-command-full-neutral-front              #0cdd03 #14d902 #0ddc06 #11dd06  green 0.703
vex-stand-close-neutral-front               #0ceb05 #13eb01 #272729 #505454  green 0.344
vex-stand-full-neutral-front                #0fd70e #18d60b #0ed70e #14da0f  green 0.724
vex-stand-full-neutral-three-quarter        #08d10b #10d108 #08d30b #0cd50c  green 0.746
```

Not one file is exactly `#00ff00`. That is a property of the image model, not of
this batch. A keyer with a 40-60 point tolerance on the green axis will work; an
exact-match key will not.

## What is left: wave 2

Not started, as ordered. In the order I would do it:

1. **Re-shoot 3 of wave 1 first.** `lhytaria-stand-close-neutral-three-quarter`
   (prop), `lillith-stand-close-neutral-three-quarter` (smirk, not neutral),
   `vex-command-full-neutral-front` (wave, not command). Cheap, and without them the
   wave-1 set is 15/18 usable.
2. **The 331 angle gaps.** 11 of 331 are done. The four leads still have no full
   body profile and no back view at all: `vannon-stand-full-neutral-profile` and
   `-back`, and the same for shinon, lhytaria, lillith.
3. **Vex and Morrow emotion coverage.** Vex appears on pages 15-28 in close
   `amused`, `challenged`, `skeptical`, `wary`, `defensive`, `angry` and in full
   `angry`, `defensive`, `wary`. Only `challenged` (full) and 7 close cells exist.
   Morrow has zero filed slots, so he needs a first block before chapter 2.
4. **Whole empty blocks, by the store's own rank:** close desk (0 of 13 cells) for
   all six characters, close hero, full desk, close lean, close arms-crossed. Those
   are 13 cells each and worth more than any single angle.
5. **Eight files sit on `status: regenerate`** (`stairwell-night-legacy`,
   `vannon-desk-night`, `vannon-street-night` and others). The cover needs a
   1600x2200 stairwell master; that is a background job, not a cutout job.
6. **The two new plates have no lock.** They need anchors before they are filable.
