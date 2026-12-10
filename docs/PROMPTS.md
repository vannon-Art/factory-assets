# Prompts

A prompt is an order. The lock is the system.

Nobody has to remember a good prompt. The locks in `locks/` hold the words, and
`scripts/prompt.mjs` assembles them in a fixed order. If the locks cannot fill a
field, the script refuses.

## The locks

| File | Holds |
| --- | --- |
| `locks/style.json` | the one style lock: `style`, `quality`, `negative` |
| `locks/location-<scene>.json` | one place: `id`, `label`, `anchors` (5), `shots` (4), `status` |
| `locks/characters.json` | the four canon characters: identity, hair, eyes, face, outfit, palette |
| `locks/crowd.json` | the three crowd shading levels and the crowd inventory |

The five anchors of a location are what the plate actually shows. They appear in
every prompt for that place, so a new angle cannot drift into a new alley. Read
`index/backgrounds.json` and the plate itself before you add an anchor.

A location with no plate in `backgrounds/` carries `"status": "unverified"`. The
script refuses it unless you pass `--allow-unverified`. That flag is a note to
yourself, not a licence.

## The command

```
npm run prompt -- --location backstreet --shot 3 --weather rain --base backgrounds/backstreet-rain-night-front.jpg
```

One prompt on stdout. No prose.

| Flag | Meaning |
| --- | --- |
| `--location <id>` | one scene from `locks/location-*.json`, required |
| `--shot <1-4>` | one camera from that lock, required |
| `--character <id>` | vannon, shinon, lhytaria or lillith |
| `--weather <line>` | needs `--base` |
| `--base <path or id>` | the reference plate the weather varies |
| `--allow-unverified` | use a location whose anchors no plate proves |

The order is fixed: style lock, quality lock, character lock, location lock with
all five anchors, shot with camera and free space, weather line, negative lock.

## Why it refuses

Exit code 2 and a message, never a guess:

- unknown location, unknown shot
- fewer than five anchors, or a repeated anchor
- `status: "unverified"` without `--allow-unverified`
- a character with no identity, hair, eyes or outfit
- `--weather` without `--base`: weather without a reference is a new place

Refusing is the point. A prompt that silently loses its anchors is the problem
the locks exist to remove.
