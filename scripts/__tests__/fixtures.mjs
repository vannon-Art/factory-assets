// Tiny PNG fixture builder. No dependency, real chunks, real zlib stream.

import { deflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

// rows: array of rows, each row an array of [r,g,b,a]
// filterRow: filter type used on every row (0 none, 1 Sub, 2 Up, 4 Paeth) - bytes are encoded from the pixels.
export function makePng(rows, { filterRow = 0, colorType = 6 } = {}) {
  const height = rows.length;
  const width = rows[0].length;
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const previous = Buffer.alloc(stride);
  const raw = [];
  for (const row of rows) {
    const line = Buffer.alloc(stride);
    for (let x = 0; x < width; x += 1) {
      for (let c = 0; c < channels; c += 1) line[x * channels + c] = row[x][c];
    }
    const encoded = Buffer.alloc(stride + 1);
    encoded[0] = filterRow;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? line[i - channels] : 0;
      const b = previous[i] ?? 0;
      const c = i >= channels ? previous[i - channels] : 0;
      let predictor = 0;
      if (filterRow === 1) predictor = a;
      else if (filterRow === 2) predictor = b;
      else if (filterRow === 3) predictor = (a + b) >> 1;
      else if (filterRow === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filterRow !== 0) {
        throw new Error(`fixture does not encode filter ${filterRow}`);
      }
      encoded[i + 1] = (line[i] - predictor) & 0xff;
    }
    raw.push(encoded);
    line.copy(previous);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(raw))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// 3x3 RGBA: every pixel transparent except the middle one, which is opaque red.
export function tinyCutout() {
  const t = [0, 0, 0, 0];
  const red = [255, 0, 0, 255];
  return [
    [t, t, t],
    [t, red, t],
    [t, t, t],
  ];
}
