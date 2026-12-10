// Minimal PNG reader and writer with no dependencies: IHDR fields, IDAT
// inflate/deflate, scanline (un)filter, and per-pixel RGBA access for bit depth 8.

import { deflateSync, inflateSync } from 'node:zlib';

export const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

export function isPng(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export function unfilter(raw, width, height, channels, bitDepth) {
  const bitsPerPixel = channels * bitDepth;
  const bpp = Math.max(1, bitsPerPixel >> 3);
  const stride = Math.ceil((width * bitsPerPixel) / 8);
  const need = (stride + 1) * height;
  if (raw.length < need) {
    throw new Error(`PNG pixel data too short: need ${need} bytes, got ${raw.length}`);
  }
  const out = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const rowStart = y * stride;
    for (let i = 0; i < stride; i += 1) {
      const x = raw[src + i];
      const a = i >= bpp ? out[rowStart + i - bpp] : 0;
      const b = y > 0 ? out[rowStart - stride + i] : 0;
      const c = y > 0 && i >= bpp ? out[rowStart - stride + i - bpp] : 0;
      let value;
      switch (filter) {
        case 0: value = x; break;
        case 1: value = x + a; break;
        case 2: value = x + b; break;
        case 3: value = x + ((a + b) >> 1); break;
        case 4: value = x + paeth(a, b, c); break;
        default: throw new Error(`PNG scanline ${y}: unknown filter type ${filter}`);
      }
      out[rowStart + i] = value & 0xff;
    }
  }
  return out;
}

export function parsePng(buffer) {
  if (!isPng(buffer)) throw new Error('not a PNG file (bad signature)');
  let offset = 8;
  let ihdr = null;
  let palette = null;
  let trns = null;
  const idat = [];
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > buffer.length) {
      throw new Error(`PNG chunk ${type} runs past end of file`);
    }
    const data = buffer.subarray(dataStart, dataEnd);
    offset = dataEnd + 4;
    if (type === 'IHDR') {
      ihdr = {
        width: data.readUInt32BE(0),
        height: data.readUInt32BE(4),
        bitDepth: data[8],
        colorType: data[9],
        compression: data[10],
        filter: data[11],
        interlace: data[12],
      };
    } else if (type === 'PLTE') {
      palette = Buffer.from(data);
    } else if (type === 'tRNS') {
      trns = Buffer.from(data);
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  if (!ihdr) throw new Error('PNG has no IHDR chunk');
  if (!CHANNELS[ihdr.colorType]) throw new Error(`PNG colour type ${ihdr.colorType} is not supported`);
  if (!idat.length) throw new Error('PNG has no IDAT chunk');

  const channels = CHANNELS[ihdr.colorType];
  const png = {
    width: ihdr.width,
    height: ihdr.height,
    bitDepth: ihdr.bitDepth,
    colorType: ihdr.colorType,
    interlace: ihdr.interlace,
    channels,
    hasTrns: trns !== null,
    trns,
    // Alpha exists when the colour type stores it, or when a tRNS chunk keys it.
    hasAlpha: ihdr.colorType === 4 || ihdr.colorType === 6 || trns !== null,
    palette,
    pixels: null,
    stride: Math.ceil((ihdr.width * channels * ihdr.bitDepth) / 8),
  };

  if (ihdr.bitDepth === 8 && ihdr.interlace === 0) {
    png.pixels = unfilter(inflateSync(Buffer.concat(idat)), ihdr.width, ihdr.height, channels, ihdr.bitDepth);
  } else {
    png.note = `pixels not decoded: bit depth ${ihdr.bitDepth}, interlace ${ihdr.interlace}`;
  }
  return png;
}

// RGBA of one pixel, or null when the pixel data could not be decoded.
export function pixelAt(png, x, y) {
  if (!png.pixels || x < 0 || y < 0 || x >= png.width || y >= png.height) return null;
  const i = y * png.stride + x * png.channels;
  switch (png.colorType) {
    case 6:
      return [png.pixels[i], png.pixels[i + 1], png.pixels[i + 2], png.pixels[i + 3]];
    case 4:
      return [png.pixels[i], png.pixels[i], png.pixels[i], png.pixels[i + 1]];
    case 2:
      return [png.pixels[i], png.pixels[i + 1], png.pixels[i + 2], 255];
    case 0:
      return [png.pixels[i], png.pixels[i], png.pixels[i], 255];
    case 3: {
      const index = png.pixels[i];
      if (!png.palette || index * 3 + 2 >= png.palette.length) return null;
      const alpha = png.trns && index < png.trns.length ? png.trns[index] : 255;
      return [png.palette[index * 3], png.palette[index * 3 + 1], png.palette[index * 3 + 2], alpha];
    }
    default:
      return null;
  }
}

export function cornerPixels(png) {
  return {
    topLeft: pixelAt(png, 0, 0),
    topRight: pixelAt(png, png.width - 1, 0),
    bottomLeft: pixelAt(png, 0, png.height - 1),
    bottomRight: pixelAt(png, png.width - 1, png.height - 1),
  };
}

// Honest measurement of the alpha channel: does it exist, and is it used.
// Share of pixels whose alpha is above zero, over all pixels. Null when the
// image could not be decoded. This is the number the store calls coverage.
export function alphaCoverage(png) {
  if (!png.pixels) return null;
  const total = png.width * png.height;
  if (png.colorType === 6 || png.colorType === 4) {
    const offset = png.colorType === 6 ? 3 : 1;
    const step = png.channels;
    let open = 0;
    for (let y = 0; y < png.height; y += 1) {
      const row = y * png.stride;
      for (let x = 0; x < png.width; x += 1) {
        if (png.pixels[row + x * step + offset] > 0) open += 1;
      }
    }
    return open / total;
  }
  if (!png.hasAlpha) return 1;
  let open = 0;
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const px = pixelAt(png, x, y);
      if (px && px[3] > 0) open += 1;
    }
  }
  return open / total;
}

export function alphaStats(png) {
  const corners = cornerPixels(png);
  const cornerList = Object.values(corners);
  const stats = {
    hasAlphaChannel: png.hasAlpha,
    decodable: Boolean(png.pixels),
    corners,
    cornersTransparent: Boolean(png.pixels) && cornerList.every((px) => px && px[3] === 0),
    transparentPixels: null,
    translucentPixels: null,
    minAlpha: null,
  };
  if (!png.pixels) return stats;
  let transparent = 0;
  let translucent = 0;
  let min = 255;
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const a = pixelAt(png, x, y)[3];
      if (a < min) min = a;
      if (a === 0) transparent += 1;
      else if (a < 255) translucent += 1;
    }
  }
  stats.transparentPixels = transparent;
  stats.translucentPixels = translucent;
  stats.minAlpha = min;
  return stats;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

// 8-bit RGBA PNG, filter 0 on every row, one IDAT. Nothing time dependent goes
// into the file, so the same pixels always give the same bytes.
export function writePng(pixels, width, height, { level = 9 } = {}) {
  if (!(pixels instanceof Uint8Array) && !(pixels instanceof Uint8ClampedArray)) {
    throw new TypeError('writePng needs a Uint8Array or Uint8ClampedArray of RGBA pixels');
  }
  const stride = width * 4;
  if (pixels.length !== stride * height) {
    throw new Error(`writePng: ${pixels.length} bytes is not ${width}x${height} RGBA (${stride * height})`);
  }
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
