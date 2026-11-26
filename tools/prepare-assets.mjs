/**
 * Turns the raw ComfyUI renders into the two bundled assets:
 *   assets/background-raw.png -> assets/background.webp  (desktop wallpaper)
 *   assets/pet-raw.png        -> assets/pet.webp         (chroma-keyed pet sprite)
 *
 *   cd /tmp && NODE_PATH=/Users/sherry/.dsh/profiles/desktop/node_modules \
 *     ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" \
 *     /path/to/tools/prepare-assets.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const assets = path.join(root, 'assets');

/* ------------------------------------------------------------- wallpaper --- */

const bgSource = path.join(assets, 'background-raw.png');
const bgOut = path.join(assets, 'background.webp');
const bgMeta = await sharp(bgSource).metadata();
await sharp(bgSource)
  .resize({ width: 1920, withoutEnlargement: true })
  .webp({ quality: 88, effort: 6 })
  .toFile(bgOut);
const bgSize = (await fs.stat(bgOut)).size;
console.log(`background.webp ${bgMeta.width}x${bgMeta.height} -> ${(bgSize / 1024).toFixed(1)} KiB`);

/* ------------------------------------------------------------------ pet ---- */

const petSource = path.join(assets, 'pet-raw.png');
const petOut = path.join(assets, 'pet.webp');
const { data, info } = await sharp(petSource).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const pixels = new Uint8ClampedArray(data);

/* Occupancy histograms let the crop ignore stray specks and stray glow. */
let colCount = new Uint32Array(width);
let rowCount = new Uint32Array(height);
let keyedPixels = 0;

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * channels;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    /* Greenness: how far the green channel sits above the other two. */
    const greenness = g - Math.max(r, b);
    let alpha = 255;
    if (greenness > 4) {
      alpha = Math.round(255 * (1 - Math.min(1, (greenness - 4) / 70)));
    }
    if (alpha < 255) {
      /* Despill: pull the residual green fringe back to neutral. */
      const ceiling = (r + b) / 2 + 10;
      if (pixels[i + 1] > ceiling) pixels[i + 1] = Math.round(ceiling);
    }
    pixels[i + 3] = alpha;
    if (alpha < 16) keyedPixels += 1;
    if (alpha > 40) {
      colCount[x] += 1;
      rowCount[y] += 1;
    }
  }
}

if (keyedPixels === 0) throw new Error('chroma key removed nothing — the render had no green screen');

const colThreshold = Math.max(2, Math.round(height * 0.004));
const rowThreshold = Math.max(2, Math.round(width * 0.004));
let minX = 0;
let maxX = width - 1;
let minY = 0;
let maxY = height - 1;
while (minX < maxX && colCount[minX] < colThreshold) minX += 1;
while (maxX > minX && colCount[maxX] < colThreshold) maxX -= 1;
while (minY < maxY && rowCount[minY] < rowThreshold) minY += 1;
while (maxY > minY && rowCount[maxY] < rowThreshold) maxY -= 1;

/* Keep the figure and its attached details, drop detached specks and any
   stray glyph the model may have floated beside her. */
const labels = new Int32Array(width * height).fill(-1);
const areas = [];
const stack = [];
for (let start = 0; start < width * height; start += 1) {
  if (labels[start] !== -1 || pixels[start * channels + 3] < 60) continue;
  const id = areas.length;
  let area = 0;
  stack.length = 0;
  stack.push(start);
  labels[start] = id;
  while (stack.length) {
    const index = stack.pop();
    area += 1;
    const x = index % width;
    const y = (index - x) / width;
    if (x > 0) {
      const n = index - 1;
      if (labels[n] === -1 && pixels[n * channels + 3] >= 60) {
        labels[n] = id;
        stack.push(n);
      }
    }
    if (x < width - 1) {
      const n = index + 1;
      if (labels[n] === -1 && pixels[n * channels + 3] >= 60) {
        labels[n] = id;
        stack.push(n);
      }
    }
    if (y > 0) {
      const n = index - width;
      if (labels[n] === -1 && pixels[n * channels + 3] >= 60) {
        labels[n] = id;
        stack.push(n);
      }
    }
    if (y < height - 1) {
      const n = index + width;
      if (labels[n] === -1 && pixels[n * channels + 3] >= 60) {
        labels[n] = id;
        stack.push(n);
      }
    }
  }
  areas.push(area);
}

if (areas.length > 1) {
  const largest = Math.max(...areas);
  const minimum = Math.max(200, largest * 0.01);
  for (let index = 0; index < width * height; index += 1) {
    const id = labels[index];
    if (id >= 0 && areas[id] < minimum) pixels[index * channels + 3] = 0;
  }
  console.log(`islands: kept ${areas.filter((area) => area >= minimum).length} of ${areas.length} connected regions`);
}

/* Recompute the crop histograms after the island cleanup. */
colCount.fill(0);
rowCount.fill(0);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    if (pixels[(y * width + x) * channels + 3] > 40) {
      colCount[x] += 1;
      rowCount[y] += 1;
    }
  }
}
minX = 0;
maxX = width - 1;
minY = 0;
maxY = height - 1;
while (minX < maxX && colCount[minX] < colThreshold) minX += 1;
while (maxX > minX && colCount[maxX] < colThreshold) maxX -= 1;
while (minY < maxY && rowCount[minY] < rowThreshold) minY += 1;
while (maxY > minY && rowCount[maxY] < rowThreshold) maxY -= 1;

/* Diagnostics: how clean the key is, and whether a soft ground shadow survived. */
let darkLowSat = 0;
for (let y = maxY - Math.round((maxY - minY) * 0.16); y <= maxY; y += 1) {
  for (let x = minX; x <= maxX; x += 1) {
    const i = (y * width + x) * channels;
    if (pixels[i + 3] < 200) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luma < 74 && Math.max(r, g, b) - Math.min(r, g, b) < 26) darkLowSat += 1;
  }
}
const subject = (maxX - minX + 1) * (maxY - minY + 1);
console.log(
  `key: ${((100 * keyedPixels) / (width * height)).toFixed(1)}% removed, subject ${maxX - minX + 1}x${
    maxY - minY + 1
  }, shadow-ish opaque pixels ${((100 * darkLowSat) / subject).toFixed(2)}%`,
);

const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.02);
const left = Math.max(0, minX - pad);
const top = Math.max(0, minY - pad);
const right = Math.min(width - 1, maxX + pad);
const bottom = Math.min(height - 1, maxY + pad);
const cropWidth = right - left + 1;
const cropHeight = bottom - top + 1;

await sharp(Buffer.from(pixels.buffer), { raw: { width, height, channels } })
  .extract({ left, top, width: cropWidth, height: cropHeight })
  .resize({ width: 560, withoutEnlargement: true })
  .webp({ quality: 90, alphaQuality: 100, effort: 6 })
  .toFile(petOut);

const petSize = (await fs.stat(petOut)).size;
console.log(`pet.webp cropped ${cropWidth}x${cropHeight} from ${width}x${height} -> ${(petSize / 1024).toFixed(1)} KiB`);