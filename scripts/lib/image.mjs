// Size and hash of an image file, by format, with no dependencies.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { alphaStats, parsePng } from './png.mjs';

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function numberFromLength(value) {
  if (typeof value !== 'string') return null;
  const match = /^\s*(\d+(?:\.\d+)?)(px)?\s*$/.exec(value);
  if (!match) return null;
  return Math.round(Number(match[1]));
}

const SHAPE_TAGS = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'use', 'image', 'text'];

export function readSvg(buffer) {
  const text = buffer.toString('utf8');
  const root = /<svg\b[^>]*>/i.exec(text);
  if (!root) throw new Error('SVG has no root <svg> tag');
  const tag = root[0];
  const attr = (name) => {
    const match = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag);
    if (!match) return null;
    return match[2] !== undefined ? match[2] : match[3];
  };
  let shapes = 0;
  for (const name of SHAPE_TAGS) {
    const matches = text.match(new RegExp(`<${name}\\b`, 'gi'));
    if (matches) shapes += matches.length;
  }
  return {
    width: numberFromLength(attr('width')),
    height: numberFromLength(attr('height')),
    viewBox: attr('viewBox'),
    shapes,
  };
}

export function readJpeg(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    throw new Error('not a JPEG file (bad SOI)');
  }
  let offset = 2;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const length = buffer.readUInt16BE(offset + 2);
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      return {
        width: buffer.readUInt16BE(offset + 7),
        height: buffer.readUInt16BE(offset + 5),
        precision: buffer[offset + 4],
        components: buffer[offset + 9],
      };
    }
    offset += 2 + length;
  }
  throw new Error('JPEG has no SOF marker');
}

export function inspectFile(absolutePath) {
  const buffer = readFileSync(absolutePath);
  const ext = extname(absolutePath).toLowerCase();
  const info = {
    format: ext.replace('.', ''),
    bytes: buffer.length,
    sha256: sha256(buffer),
    width: null,
    height: null,
    hasAlpha: null,
    shapes: null,
    viewBox: null,
    alpha: null,
  };
  if (ext === '.png') {
    const png = parsePng(buffer);
    info.width = png.width;
    info.height = png.height;
    info.hasAlpha = png.hasAlpha;
    info.colorType = png.colorType;
    info.bitDepth = png.bitDepth;
    info.alpha = alphaStats(png);
  } else if (ext === '.svg') {
    const svg = readSvg(buffer);
    info.width = svg.width;
    info.height = svg.height;
    info.shapes = svg.shapes;
    info.viewBox = svg.viewBox;
  } else if (ext === '.jpg' || ext === '.jpeg') {
    const jpeg = readJpeg(buffer);
    info.width = jpeg.width;
    info.height = jpeg.height;
  }
  return info;
}
