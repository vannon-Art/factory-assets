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

## Ordering

Sort entries by `kind`, then `path`. No other order. The gallery and the checks read this order.
