/**
 * Builds the inpainting mask for the pet repaint: white everywhere the sprite
 * has chestnut hair, black elsewhere. The result is dropped into ComfyUI's
 * input directory next to the sprite so 蒙版局部编辑 can repaint ONLY the hair,
 * leaving face, coat, tube and proportions untouched.
 *
 *   NODE_PATH=<profile>/node_modules ELECTRON_RUN_AS_NODE=1 "<dsh node>" \
 *     tools/make-hair-mask.mjs [source.png] [out.png]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const source = process.argv[2] || path.join(root, 'assets/pet-raw.png');
const target = process.argv[3] || '/Users/sherry/ComfyUI-Shared/input/pet-hair-mask.png';

/* Hair is a warm, low-blue brown; the coat is near-white and the skin is pink
   with a high blue/green floor, so these thresholds separate them cleanly. */
const isHair = (r, g, b) => r > 80 && g < 140 && b < 145 && r - g > 40 && Math.abs(g - b) < 50;

const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
console.log(`source ${width}x${height}`);

/* The figure's warm outline is hair-coloured too and runs the whole silhouette,
   so the mask is confined to the head band: the top of the alpha bbox through
   roughly half of the figure, which is where this chibi's skull ends. */
let top = height;
let bottom = 0;
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    if (data[(y * width + x) * channels + 3] > 120) {
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
}
const bandBottom = Math.round(top + (bottom - top) * 0.5);
console.log(`figure rows ${top}..${bottom}, hair band ends at ${bandBottom}`);

const mask = Buffer.alloc(width * height);
let hair = 0;
for (let y = 0; y < height; y += 1) {
  if (y > bandBottom) continue;
  for (let x = 0; x < width; x += 1) {
    const i = y * width + x;
    const p = i * channels;
    if (data[p + 3] < 90) continue;
    if (isHair(data[p], data[p + 1], data[p + 2])) {
      mask[i] = 255;
      hair += 1;
    }
  }
}
console.log(`hair pixels ${hair} (${((hair / (width * height)) * 100).toFixed(1)}%)`);

/* Keep the connected masses only: stray warm pixels on the tube or on coat
   shading belong to no hairstyle, and blurring them would smear the mask over
   the whole figure. */
const labels = new Int32Array(width * height).fill(-1);
const areas = [];
for (let start = 0; start < width * height; start += 1) {
  if (!mask[start] || labels[start] !== -1) continue;
  const id = areas.length;
  let area = 0;
  const stack = [start];
  labels[start] = id;
  while (stack.length) {
    const index = stack.pop();
    area += 1;
    const x = index % width;
    const y = (index - x) / width;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const next = ny * width + nx;
        if (!mask[next] || labels[next] !== -1) continue;
        labels[next] = id;
        stack.push(next);
      }
    }
  }
  areas.push(area);
}
const ranked = areas.map((area, id) => ({ area, id })).sort((a, b) => b.area - a.area);
const keep = new Set(ranked.filter((row) => row.area >= ranked[0].area * 0.05).map((row) => row.id));
for (let i = 0; i < width * height; i += 1) if (!keep.has(labels[i])) mask[i] = 0;
console.log(`kept ${keep.size} region(s) of ${areas.length}, largest ${ranked[0].area} px`);

/* A gentle blur plus a high threshold dilates by a couple of pixels so the
   seam sits on green/coat rather than on the silhouette. */
/* Dilate with a separable window instead of a blur: sharp returns colour PNG
   buffers, and a stride mismatch there silently shifts the mask by a factor of
   three. Two max passes over a 5px window grow the region a couple of pixels so
   the seam lands on green/coat rather than on the silhouette. */
const RADIUS = 2;
const horizontal = new Uint8Array(width * height);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    let value = 0;
    for (let dx = -RADIUS; dx <= RADIUS; dx += 1) {
      const nx = x + dx;
      if (nx < 0 || nx >= width) continue;
      if (mask[y * width + nx]) {
        value = 255;
        break;
      }
    }
    horizontal[y * width + x] = value;
  }
}
const grown = new Uint8Array(width * height);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    let value = 0;
    for (let dy = -RADIUS; dy <= RADIUS; dy += 1) {
      const ny = y + dy;
      if (ny < 0 || ny >= height) continue;
      if (horizontal[ny * width + x]) {
        value = 255;
        break;
      }
    }
    grown[y * width + x] = value;
  }
}

await sharp(grown, { raw: { width, height, channels: 1 } })
  .png()
  .toFile(target);

const grownCount = grown.reduce((n, v) => n + (v > 0 ? 1 : 0), 0);
console.log(`mask -> ${target} (${((grownCount / (width * height)) * 100).toFixed(1)}% white)`);

/* Diagnostic strip so the mask can be eyeballed without a viewer. */
const COLS = 54;
const ROWS = 32;
const rows = [];
for (let ry = 0; ry < ROWS; ry += 1) {
  let line = '';
  for (let rx = 0; rx < COLS; rx += 1) {
    let n = 0;
    let hit = 0;
    for (let y = Math.floor((ry * height) / ROWS); y < Math.floor(((ry + 1) * height) / ROWS); y += 1) {
      for (let x = Math.floor((rx * width) / COLS); x < Math.floor(((rx + 1) * width) / COLS); x += 1) {
        n += 1;
        if (grown[y * width + x]) hit += 1;
      }
    }
    line += hit / n > 0.5 ? '#' : hit / n > 0.1 ? '+' : '.';
  }
  rows.push(line);
}
console.log(rows.join('\n'));