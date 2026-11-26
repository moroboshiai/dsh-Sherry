/**
 * Cuts the upload in assets/avatar-source.jpg down to the portrait bust and
 * encodes assets/avatar.webp — the circle that replaces the shipped brand mark.
 *
 * The source is a 300x300 avatar image whose portrait occupies y12..213; a
 * two-line caption sits below it at y228..262 and must not reach the crop.
 * The brand mark renders at 24px (48px on retina), so 96px is ample.
 *
 *   NODE_PATH=<profile>/node_modules ELECTRON_RUN_AS_NODE=1 \
 *     "$DSH_NODE_EXECUTABLE" tools/make-avatar.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'assets/avatar-source.jpg');
const target = path.join(root, 'assets/avatar.webp');

const CROP = { left: 48, top: 8, width: 208, height: 208 };

const meta = await sharp(source).metadata();
console.log(`source ${meta.width}x${meta.height}`);

await sharp(source)
  .extract(CROP)
  .resize(96, 96, { fit: 'cover', position: 'centre' })
  .modulate({ saturation: 1.06, brightness: 1.02 })
  .sharpen({ sigma: 0.6 })
  .webp({ quality: 92, effort: 6 })
  .toFile(target);

const out = await fs.stat(target);
const stats = await sharp(target).stats();
console.log(`avatar.webp ${(out.size / 1024).toFixed(1)} KiB — 96x96`);
console.log(
  `mean rgb(${stats.channels.map((c) => c.mean.toFixed(0)).join(', ')})`,
);