# wave-2 — layered proof, one place, one camera

Agent 1. Branch `feat/wave-2-layers`. Base `main` at `fdeb28b`.
Six parts, one place: **`workshop`**. Two composite proofs on top, because a layer
stack that nobody pasted together is a claim, not a proof.

## Why this place

`workshop` is the only place in the store that already has all four things a layer
proof needs:

1. a lock (`locks/location-workshop.json`),
2. an existing plate to check against (`backgrounds/workshop-night.jpg`, 832x1248),
3. the most panels in `docs/chapter-01.json` of any interior — pages 1, 2, 4, 5, 7, 20,
4. a window with a described outside: the existing plate's own note says "a window
   onto the night street". That is exactly the opening -> exterior chain, and the
   desk already exists in the store only as the flat `workshop-desk-close.jpg`,
   never as its own layer.

## The camera, measured — not guessed

The camera is not invented here. It is read back out of `room-workshop-bare.jpg` and
then checked against the plate. Every layer of this place must use these numbers.

| value | setting |
|---|---|
| canvas | 832 x 1248 px, 2:3, portrait |
| sensor | 36 x 24 mm, used portrait, so 24 mm across 832 px and 36 mm across 1248 px |
| scale | 34.667 px per mm on the sensor |
| focal length | 28 mm, so **f = 970.7 px** on both axes |
| principal point | **(412, 548)** — that is a lens shift of -4 px in x and -76 px in y from the image centre (416, 624) |
| pitch / roll | **0° / 0°** — the principal point is shifted, the camera is not tilted, so every world vertical stays exactly vertical in the image |
| camera height | **1.55 m** above the floor |
| distance to the window wall | **4.55 m** |
| perspective | one-point, one single vanishing point at (412, 548) |
| wall scale | 213.3 px per metre at the window wall |

Projection for this place:

```
x_px = 412 + 970.7 * x_m / z_m
y_px = 548 - 970.7 * (y_m - 1.55) / z_m      (y_m = height above the floor, z_m = distance from camera)
```

Room and openings in metres and in pixels:

| element | metres | pixels |
|---|---|---|
| floor line on the window wall | y = 0 | y 879 |
| ceiling line on the window wall | y = 2.80 | y 282 |
| far wall width visible | 3.90 | x 0..832 |
| window, outer frame | 1.37 wide, sill 0.88, head 2.16 | **x 266..558, y 418..691** |
| window, centred | x = -0.684 .. +0.684 | centre x 412 |
| desk target, front face | 1.60 wide, z 3.85 | x 210..614 |
| desk target, top back edge | y 0.75, z 4.55 | y 719 |
| desk target, top front edge | y 0.75, z 3.85 | y 750 |
| desk target, legs on the floor | z 3.85 | y 939 |

Cross-check, formula against the pixels actually measured in the plate:

```
floor    878.7 vs 879      ceiling  281.3 vs 282
sill     690.9 vs 691      head     417.9 vs 418
left     266.1 vs 266      right    557.9 vs 558
```

Every value lands within 1 px. The plate is self-consistent under this camera,
which is the only reason the next five layers are worth anything.

`room-workshop-cluttered.jpg` was then measured the same way: window frame
x 266..557, y 422..691, skirting 847..879, wall top 279..282. The camera held to
within **4 px** (the top edge of the window frame sits 4 px lower).

## The six parts

All 832 x 1248. Plates JPG, greenscreens PNG. `green` = share of pixels that key out
at `g > r+40 and g > b+40`.

| file | slot | note |
|---|---|---|
| `room-workshop-bare.jpg` | room-workshop-bare | The camera plate and the reference for the whole place. One-point perspective holds, verticals are vertical, the window is where the maths says it is. Weak spot: the two hanging lamps are lit, so the room is not "off" — a bare plate should probably be unlit for a night scene. |
| `room-workshop-cluttered.jpg` | room-workshop-cluttered | Built as an edit of the bare plate, so the camera is inherited, not re-guessed. Shelves, boxes, motor, cable drums, gas bottle, pegboard, oil stains, loose bolts — all detail, no new geometry, and nothing in front of the window. The window frame drifted 4 px down. |
| `ext-workshop-rain-night.jpg` | ext-workshop-rain-night | Exterior of the street in front of the workshop, heavy rain, one-point down the street, camera at 1.55 m. Puddles and reflections work. The street is generically East-Asian, not the alley of `backstreet`, so it does not match any existing exterior plate. |
| `ext-workshop-dawn.jpg` | ext-workshop-dawn | Built as an edit of the rain plate, so framing and camera are inherited. Light and weather are right: amber low sun, dry asphalt with damp patches, neon off. But the buildings drifted — the rain plate and the dawn plate are not the same street any more. Same place, different houses. |
| `opening-workshop-window-wide.png` | opening-workshop-window-wide | green **0.9786**, frame bbox x 250..573, y 415..684. The glass keys out cleanly and the hole works. The 12 px wall strip I asked for did not survive — the model turned all of it green. That is the better outcome for compositing: no wall colour to match. Defect: the frame it drew is **8 px wider on the left and 15 px wider on the right** than the frame in the room plate, so it covers the wall but leaves a rim of the room's own frame visible. |
| `prop-workshop-desk.png` | prop-workshop-desk | green **0.8550**, object bbox x 90..731, y 464..846. One clean isolated bench, no floor, no wall, no text. **Three defects:** it carries a soft drop shadow on the green at the lower left, which violates "no background behind it"; the bbox includes that shadow; and its top face is drawn from a camera near 1.0 m, not from 1.55 m. |

## The check you asked for: did it compose?

Two proofs, real pastes, not mock-ups. Stack, bottom to top: exterior -> room plate
with the glass punched out (the punch is the opening's own keyed-out area, computed
from its alpha, not a guessed rectangle) -> opening keyed -> desk keyed, scaled to
the target width and put on the floor line.

- `PROOF-composite-rain-night.jpg` — bare room, rain-night outside, desk.
- `PROOF-composite-dawn.jpg` — cluttered room, dawn outside, desk.

What the proofs show:

- **The window hole works.** The exterior shows through exactly in the glass, in the
  right place on the wall. No tilt, no shift of the room. That is the core claim of
  the whole layer contract, and it holds.
- **The opening frame is not 1:1 with the room.** Its frame is 8-15 px wider, so a
  grey rim of the room's own window frame stays visible around it. A layer that is
  derived from the room plate must be derived with a mask, not redrawn by a model.
- **A green fringe sits on the left window jamb.** A plain threshold key without
  despill and without a 1 px choke leaves a teal line. Keying needs both.
- **The desk perspective does not match.** Fitted to the target width the desk is
  right, but its top face is 86 px deep where the camera allows 31 px, and its legs
  reach the floor 21 px below the contact line. The bench reads as seen from a
  lower camera than the room. Scaling cannot repair this: only re-rendering the
  prop from the numbers above can.

## The one thing most likely to fail

**The props.** Every other layer here is an edit of a plate, so it inherits the
camera for free. A prop rendered on its own greenscreen has no camera reference at
all — the model picks its own eye height, and it picked a low one. That is the layer
that will keep breaking, and it breaks silently: the object keys out beautifully,
looks fine on green, and only falls apart when you put it in the room.

Fix, and it is cheap: render every prop in the room plate first, then cut it out
with a mask, then delete it from the plate. Never render a prop on a blank green
canvas. Alternative, if a real 3D tool is used: the numbers above are all a renderer
needs — 28 mm, principal point (412, 548), camera 1.55 m, floor 4.55 m from the wall.

## What I did not do

No `index/`, no `MANIFEST.json`, no `scripts/`, no lock, no other repo, no merge.
The four `.jpg` plates are real JPEG (the image service hands back PNG bytes whatever
the name says, so they were re-encoded). The three greenscreens are 8-bit PNG without
an alpha channel: the green is the matte, the alpha comes at key time.
