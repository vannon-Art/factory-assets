// Chapter composer: assembles page PNGs out of the store, nothing else.
//
// One rule: no silent fallback. A panel names what it needs; if the store has no
// file for that slot the panel is drawn as a red hazard panel, the slot is
// printed on its own line, and the run exits 1. A generic figure is never
// substituted, because a wrong face in a page is worse than a red hole.
//
// Usage: node scripts/compose.mjs [--script docs/chapter-01.json] [--out docs/chapter-proof]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const PAGE = { width: 880, height: 1184 };
const GUTTER = 12;
const SHEET = { columns: 6, thumbWidth: 168, gap: 10, pad: 14 };

// 3x5 digits, drawn as rectangles. There is no font on this machine, so labels
// are made of boxes. Only what a panel number needs.
const GLYPHS = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '-': ['000', '000', '111', '000', '000'],
};
const GLYPH = { width: 3, height: 5, spacing: 1 };

function labelSvg(text, x, y, scale, fill) {
  const rects = [];
  let cursor = x;
  for (const char of String(text)) {
    const rows = GLYPHS[char];
    if (!rows) continue;
    rows.forEach((row, ry) => {
      [...row].forEach((bit, rx) => {
        if (bit !== '1') return;
        rects.push(
          `<rect x="${cursor + rx * scale}" y="${y + ry * scale}" width="${scale}" height="${scale}" fill="${fill}"/>`,
        );
      });
    });
    cursor += (GLYPH.width + GLYPH.spacing) * scale;
  }
  return rects.join('');
}

function readFamily(root, family) {
  const file = join(root, 'index', `${family}.json`);
  if (!existsSync(file)) return null;
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  const entries = Array.isArray(parsed) ? parsed : Array.isArray(parsed.entries) ? parsed.entries : [];
  return entries;
}

function liveSlots(entries) {
  const slots = new Map();
  for (const entry of entries ?? []) {
    if (entry.supersededBy || entry.status !== 'keep') continue;
    const key = [entry.character, entry.pose, entry.framing, entry.emotion, entry.angle].join('/');
    if (!slots.has(key)) slots.set(key, entry);
  }
  return slots;
}

function pathMap(entries) {
  const map = new Map();
  for (const entry of entries ?? []) {
    if (entry.supersededBy || entry.status !== 'keep') continue;
    map.set(entry.path, entry);
  }
  return map;
}

function panelHeights(weights) {
  const usable = PAGE.height - GUTTER * (weights.length - 1);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => Math.round((usable * weight) / total));
}

function bubbleSvg(side, width, height) {
  const boxW = Math.round(width * 0.4);
  const boxH = Math.round(height * 0.19);
  const x = side === 'right' ? width - boxW - 24 : 24;
  const y = 26;
  const tailX = x + boxW * 0.3;
  return [
    `<rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="16" ry="16" fill="#ffffff" stroke="#121212" stroke-width="5"/>`,
    `<path d="M${tailX} ${y + boxH - 4} l -20 26 l 46 -26 z" fill="#ffffff" stroke="#121212" stroke-width="5"/>`,
    `<rect x="${x + 8}" y="${y + 4}" width="${boxW - 16}" height="${boxH - 8}" rx="12" ry="12" fill="#ffffff"/>`,
  ].join('');
}

function hazardSvg(width, height, number) {
  return [
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#6d0000" opacity="0.68"/>`,
    `<rect x="7" y="7" width="${width - 14}" height="${height - 14}" fill="none" stroke="#ff2b2b" stroke-width="9"/>`,
    `<path d="M18 18 L${width - 18} ${height - 18} M${width - 18} 18 L18 ${height - 18}" stroke="#ffd7d7" stroke-width="12" opacity="0.92"/>`,
    `<circle cx="58" cy="58" r="34" fill="#ff2b2b"/>`,
    labelSvg(number, 42, 36, 12, '#ffffff'),
  ].join('');
}

async function renderPanel(panel, context) {
  const width = PAGE.width;
  const height = panel.height;
  const gaps = [];
  const layers = [];

  if (panel.bg) {
    if (!context.backgrounds.has(panel.bg)) gaps.push(`background ${panel.bg}`);
    else if (!existsSync(join(context.root, panel.bg))) gaps.push(`background ${panel.bg} (indexed, file missing)`);
    else {
      const plate = await sharp(join(context.root, panel.bg)).resize(width, height, { fit: 'cover', position: 'centre' }).png().toBuffer();
      layers.push({ input: plate, left: 0, top: 0 });
    }
  } else {
    gaps.push('background (panel declares no plate)');
  }

  for (const fx of panel.fx ?? []) {
    if (!context.fx.has(fx)) {
      gaps.push(`fx ${fx}`);
      continue;
    }
    const overlay = await sharp(join(context.root, fx)).resize(width, height, { fit: 'cover' }).png().toBuffer();
    layers.push({ input: overlay, left: 0, top: 0 });
  }

  // Props are objects, not figures: each one is drawn small in the lower right
  // corner and the next one stacks to its left. A panel can ask for a prop slot
  // by path (`props/badge.png`), which is the same way it asks for a plate.
  let propIndex = 0;
  for (const prop of panel.props ?? []) {
    if (!context.props) {
      gaps.push(`prop ${prop} (the store has no props family)`);
      continue;
    }
    if (!context.props.has(prop)) {
      gaps.push(`prop ${prop}`);
      continue;
    }
    if (!existsSync(join(context.root, prop))) {
      gaps.push(`prop ${prop} (indexed, file missing)`);
      continue;
    }
    const propBuffer = await sharp(join(context.root, prop)).resize({ height: Math.round(height * 0.28) }).png().toBuffer();
    const propMeta = await sharp(propBuffer).metadata();
    const step = propMeta.width + 16;
    const left = width - propMeta.width - 24 - propIndex * step;
    layers.push({
      input: propBuffer,
      left: Math.max(0, Math.min(width - propMeta.width, left)),
      top: height - propMeta.height - 24,
    });
    propIndex += 1;
  }

  for (const figure of panel.cast ?? []) {
    const key = [figure.character, figure.pose, figure.framing, figure.emotion, figure.angle].join('/');
    const entry = context.cast.get(key);
    if (!entry) {
      gaps.push(`cutout ${key}`);
      continue;
    }
    const targetHeight = Math.round(height * (figure.scale ?? 0.96));
    const meta = await sharp(join(context.root, entry.path)).metadata();
    const figureWidth = Math.round((meta.width / meta.height) * targetHeight);
    const buffer = await sharp(join(context.root, entry.path)).resize({ height: targetHeight }).png().toBuffer();
    const left = Math.round((width - figureWidth) * (figure.x ?? 0.5));
    const top = height - targetHeight + Math.round(height * (figure.y ?? 0));
    layers.push({
      input: buffer,
      left: Math.max(0, Math.min(width - figureWidth, left)),
      top: Math.max(0, Math.min(height - targetHeight, top)),
    });
  }

  let overlay = '';
  if (panel.bubble) overlay += bubbleSvg(panel.bubble, width, height);
  if (gaps.length) overlay += hazardSvg(width, height, panel.number);

  const base = sharp({ create: { width, height, channels: 4, background: { r: 244, g: 243, b: 238, alpha: 1 } } });
  let image = await base.composite(layers).png().toBuffer();
  if (overlay) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${overlay}</svg>`;
    image = await sharp(image).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer();
  }

  return { image, gaps, number: panel.number, height };
}

async function renderPage(page, context) {
  const heights = panelHeights(page.panels.map((panel) => panel.height ?? 1));
  const panels = [];
  const gaps = [];

  for (let index = 0; index < page.panels.length; index += 1) {
    const panel = page.panels[index];
    panel.number = Number(`${page.page}${index + 1}`);
    panel.height = heights[index];
    const rendered = await renderPanel(panel, context);
    panels.push(rendered);
    for (const gap of rendered.gaps) gaps.push({ page: page.page, panel: panel.number, gap });
  }

  const layers = [];
  let top = 0;
  for (const panel of panels) {
    layers.push({ input: panel.image, left: 0, top });
    top += panel.height + GUTTER;
  }
  const image = await sharp({ create: { width: PAGE.width, height: PAGE.height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
    .composite(layers)
    .png()
    .toBuffer();

  return { page: page.page, image, gaps };
}

async function contactSheet(pages, context) {
  const columns = SHEET.columns;
  const rows = Math.ceil(pages.length / columns);
  const thumbHeight = Math.round((SHEET.thumbWidth * PAGE.height) / PAGE.width);
  const width = SHEET.pad * 2 + columns * SHEET.thumbWidth + (columns - 1) * SHEET.gap;
  const height = SHEET.pad * 2 + rows * (thumbHeight + SHEET.gap + 16) - SHEET.gap;
  const layers = [];

  for (let index = 0; index < pages.length; index += 1) {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const left = SHEET.pad + column * (SHEET.thumbWidth + SHEET.gap);
    const top = SHEET.pad + row * (thumbHeight + SHEET.gap + 16);
    const thumb = await sharp(pages[index].image).resize({ width: SHEET.thumbWidth }).png().toBuffer();
    layers.push({ input: thumb, left, top });
    const label = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET.thumbWidth}" height="16">${labelSvg(String(pages[index].page), 2, 2, 3, '#2b2b2b')}</svg>`,
    );
    layers.push({ input: label, left, top: top + thumbHeight + 2 });
  }

  return sharp({ create: { width, height, channels: 4, background: { r: 236, g: 235, b: 229, alpha: 1 } } })
    .composite(layers)
    .png()
    .toBuffer();
}

async function main() {
  const root = resolve('.');
  const args = process.argv.slice(2);
  const flag = (name, fallback) => {
    const index = args.indexOf(`--${name}`);
    return index === -1 ? fallback : args[index + 1];
  };
  const scriptPath = resolve(root, flag('script', 'docs/chapter-01.json'));
  const outDir = resolve(root, flag('out', 'docs/chapter-proof'));

  for (const required of ['index/cutouts.json', 'index/backgrounds.json', 'index/fx.json']) {
    if (!existsSync(join(root, required))) {
      console.error(`compose: store is missing ${required}. Refusing to draw a chapter out of nothing.`);
      process.exit(1);
    }
  }

  const chapter = JSON.parse(readFileSync(scriptPath, 'utf8'));
  const context = {
    root,
    cast: liveSlots(readFamily(root, 'cutouts')),
    backgrounds: pathMap(readFamily(root, 'backgrounds')),
    fx: pathMap(readFamily(root, 'fx')),
    props: readFamily(root, 'props') ? pathMap(readFamily(root, 'props')) : null,
  };

  mkdirSync(join(outDir, 'pages'), { recursive: true });

  const pages = [];
  for (const page of chapter.pages) {
    const rendered = await renderPage(page, context);
    pages.push(rendered);
    writeFileSync(join(outDir, 'pages', `page-${String(page.page).padStart(2, '0')}.png`), rendered.image);
  }

  const sheet = await contactSheet(pages, context);
  writeFileSync(join(outDir, 'contact-sheet.png'), sheet);

  const gaps = pages.flatMap((page) => page.gaps);
  const composed = pages.filter((page) => page.gaps.length === 0).length;
  const report = {
    chapter: chapter.title,
    script: flag('script', 'docs/chapter-01.json'),
    pages: chapter.pages.length,
    panels: chapter.pages.reduce((sum, page) => sum + page.panels.length, 0),
    composedPages: composed,
    failedPages: chapter.pages.length - composed,
    gaps,
  };
  writeFileSync(join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);

  for (const gap of gaps) console.error(`missing page ${gap.page} panel ${gap.panel}: ${gap.gap}`);
  console.log(
    `compose: ${composed} of ${report.pages} page(s) composed, ${report.panels} panel(s), ${gaps.length} missing slot(s)`,
  );

  if (gaps.length) process.exitCode = 1;
}

await main();
