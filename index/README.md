# Index

One file per family. `assets.json` is built from these by `npm run assets:index`.

## Entry

```json
{
  "path": "cutouts/vannon-stand-wary.png",
  "kind": "cutout",
  "width": 1024,
  "height": 1536,
  "bytes": 423870,
  "sha256": "...",
  "license": "internal",
  "origin": "chapter01/v2/cast/raw/vannon-stand-wary.jpg, cut by tools/cutout",
  "status": "keep",
  "notes": ""
}
```

`status` is `keep` or `regenerate`. `regenerate` is not a punishment for a file. It is the work list for the next image generation.

## Canvases

A family index may declare its canvases instead of leaving the size to the measured standard:

```json
{
  "canvases": ["880x1184", "832x1248"],
  "entries": [ /* ... */ ]
}
```

Then every entry carries `canvas`, measured from its own file, and the check fails an entry whose `canvas` is not in the list or whose measured size does not match it. A family without a `canvases` list keeps the measured standard rule. `canvas: "own"` still exempts a single entry from the size rule.

## Ordering

Sort entries by `kind`, then `path`. No other order. The gallery and the checks read this order.
