/**
 * Assembles client.js from src/client.body.js, inlining the artwork as base64
 * WebP data URIs (the Harness serves no asset URLs to Client modules).
 *
 *   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" tools/build-client.mjs
 *   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" tools/build-client.mjs \
 *     --id=dsh-sherry --out=dist/dsh-sherry/client.js
 *
 * The bundle id defaults to this package's own name; the market build passes the
 * public npm name instead, so the same source serves both the local install and
 * the published copy.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const arg = (name, fallback) => {
  const hit = process.argv.find((value) => value.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
const bundleId = arg('id', pkg.name);
const outputPath = path.resolve(root, arg('out', 'client.js'));
const templatePath = path.join(root, 'src/client.body.js');

async function dataUri(relative) {
  const file = path.join(root, relative);
  const buffer = await fs.readFile(file);
  const kb = buffer.byteLength / 1024;
  console.log(`  inlined ${relative} — ${kb.toFixed(1)} KiB`);
  return buffer.toString('base64');
}

const wallpaper = await dataUri('assets/background.webp');
const pet = await dataUri('assets/pet.webp');
const avatar = await dataUri('assets/avatar.webp');

let source = await fs.readFile(templatePath, 'utf8');
const stamp = new Date().toLocaleString('sv-SE').slice(0, 16);
source = source
  .replace('data:image/webp;base64,__WALLPAPER__', () => 'data:image/webp;base64,' + wallpaper)
  .replace('data:image/webp;base64,__PET__', () => 'data:image/webp;base64,' + pet)
  .replace('data:image/webp;base64,__AVATAR__', () => 'data:image/webp;base64,' + avatar)
  .replaceAll("'__BUNDLE_ID__'", () => "'" + bundleId + "'")
  .replace("'__BUILD__'", () => "'" + stamp + "'");

if (source.includes('base64,__') || source.includes("'__BUILD__'") || source.includes('__BUNDLE_ID__')) {
  throw new Error('unreplaced token left in the built client');
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, source);

const out = await fs.stat(outputPath);
console.log(`client.js written — ${(out.size / 1024).toFixed(1)} KiB — id ${bundleId} — build ${stamp}`);