/**
 * Produces the publishable package under dist/dsh-sherry/.
 *
 * The local install keeps its private name (`@local/dsh-haibara-glass`) because the
 * desktop profile links to this directory; the market copy is a separate, public
 * package named `dsh-sherry` whose Client half is rebuilt with that bundle id.
 *
 *   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" tools/package-market.mjs <github-owner>
 *
 * Writes dist/dsh-sherry/ plus dist/dsh-sherry-1.0.0.tgz and dist/SUBMISSION.md.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const owner = process.argv[2] || '<owner>';
const NAME = 'dsh-sherry';
const VERSION = '1.0.0';
const TITLE = 'dsh-Sherry';
const outDir = path.join(root, 'dist', NAME);

const read = (rel) => fs.readFile(path.join(root, rel), 'utf8');
const readJson = async (rel) => JSON.parse(await read(rel));

const source = await readJson('package.json');

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });

async function copy(rel, transform) {
  const target = path.join(outDir, rel);
  await fs.mkdir(path.dirname(target), { recursive: true });
  const text = await read(rel);
  await fs.writeFile(target, transform ? transform(text) : text);
}

/* Runtime files, unchanged except for the patch id and the locale titles. */
await copy('index.js');
await copy('cordis.patch.yml', (text) => text.split('@local/dsh-haibara-glass').join(NAME).split('haibara-glass').join(NAME));
await copy('icon.svg');
await copy('README.md', (text) => {
  const lines = text.split('\n');
  const body = lines[0].startsWith('# ') ? lines.slice(1).join('\n').replace(/^\n+/, '') : text;
  return [
    `# ${TITLE}`,
    '',
    'Lavender glass, a moonlit key-art wallpaper and a lab-coat Haibara pet for DeepSeek Harness.',
    '',
    'Install it from the in-app plugin market, or drop the package into a profile and add it',
    'to `bundles`.',
    '',
    '_This is the published package; the local development copy in the source tree uses the',
    'private name `@local/dsh-haibara-glass`._',
    '',
    body,
  ].join('\n');
});

for (const id of ['en', 'zh', 'ja']) {
  await copy(`locale/${id}.json`, (text) => {
    const data = JSON.parse(text);
    data.meta = { ...data.meta, title: TITLE };
    return JSON.stringify(data, null, 2) + '\n';
  });
}

for (const rel of ['docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/preview.svg']) await copy(rel);

const pkg = {
  name: NAME,
  version: VERSION,
  description:
    'Lavender glass UI for DeepSeek Harness: a moonlit anime key-art wallpaper, frosted lavender glass on every column, and a lab-coat Haibara pet you can drag, talk to and put away.',
  type: 'module',
  license: 'MIT',
  keywords: [
    'dsh',
    'dsh-plugin',
    'deepseek-harness',
    'theme',
    'glassmorphism',
    'lavender',
    'desktop-pet',
    'anime',
  ],
  homepage: `https://github.com/${owner}/${TITLE}`,
  repository: { type: 'git', url: `git+https://github.com/${owner}/${TITLE}.git` },
  exports: {
    '.': './index.js',
    './client': './client.js',
    './locale/*.json': './locale/*.json',
    './icon': './icon.svg',
  },
  files: ['index.js', 'client.js', 'cordis.patch.yml', 'locale/*.json', 'docs', 'icon.svg', 'README.md', 'NOTICE.md'],
  dsh: source.dsh,
};

await fs.writeFile(path.join(outDir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
await fs.writeFile(path.join(outDir, 'LICENSE'), mitLicense());

/* The Client half is rebuilt so the module id matches the public package name. */
const { execFileSync } = await import('node:child_process');
execFileSync(process.execPath, [path.join(root, 'tools/build-client.mjs'), `--id=${NAME}`, `--out=dist/${NAME}/client.js`], {
  cwd: root,
  stdio: 'inherit',
});

/* Fair-use note about the artwork, which is generated on this machine. */
await fs.writeFile(
  path.join(outDir, 'NOTICE.md'),
  [
    '# Artwork notice',
    '',
    'The wallpaper, the character sprite and the sidebar portrait were generated for this',
    'plugin and are bundled as base64 WebP inside `client.js` (the Harness exposes no asset',
    'URLs to Client modules). They are an original homage, not frames or scans from the',
    'anime, and the plugin sends no data anywhere: no telemetry, no network calls, no model',
    'requests of its own.',
    '',
  ].join('\n'),
);

const submission = [
  `# Submitting ${TITLE} to the DSH plugin market`,
  '',
  `Built package: \`dist/${NAME}/\` · tarball: \`dist/${NAME}-${VERSION}.tgz\``,
  '',
  '## 1. Publish the npm package',
  '',
  '```bash',
  `cd ${path.join(root, 'dist', NAME)}`,
  'pnpm publish --access public --no-git-checks',
  '```',
  '',
  '## 2. Push the repository',
  '',
  '```bash',
  `# create https://github.com/${owner}/${TITLE} first, then`,
  `git init && git add -A && git commit -m "${TITLE} ${VERSION}"`,
  `git remote add origin git@github.com:${owner}/${TITLE}.git`,
  'git push -u origin main',
  '```',
  '',
  '## 3. Open the market pull request',
  '',
  'The market does not host plugins itself: it indexes the curated list at',
  '`github.com/awesome-dsh-plugin/awesome-dsh-plugin`. Add one YAML file at the repo root',
  `named \`${owner}__${TITLE}.yml\`:`,
  '',
  '```yaml',
  `url: https://github.com/${owner}/${TITLE}`,
  `name: ${owner}/${TITLE}`,
  'category: ui',
  'description:',
  '  en: >',
  '    Lavender glass UI for DeepSeek Harness: a moonlit anime key-art wallpaper, one',
  '    frosted lavender glass recipe across sidebar, chat and right rail, and a lab-coat',
  '    Haibara pet in the bottom-right that you can talk to, drag, or put away. Also swaps',
  '    the sidebar logo for a portrait mark. Pure CSS + React, no network calls, no model',
  '    requests, no telemetry.',
  '  zh: >',
  '    给 DeepSeek Harness 的薰衣草玻璃界面：月光动漫壁纸铺底，侧栏/对话区/右栏共用同一套',
  '    磨砂玻璃质感，右下角是可对话、可拖动、可收起的大褂灰原宠物，左上角 logo 换成圆形头像。',
  '    纯 CSS + React，不联网、不调用模型、无遥测。',
  '```',
  '',
  'Then open the PR; the site, index and in-app market pick it up after CI, usually within',
  'a day.',
  '',
  '## Local check before publishing',
  '',
  '```bash',
  `cd ${path.join(root, 'dist', NAME)}`,
  'pnpm pack --dry-run',
  '```',
  '',
].join('\n');

await fs.writeFile(path.join(root, 'dist', 'SUBMISSION.md'), submission);

function mitLicense() {
  const year = new Date().getFullYear();
  return [
    `MIT License`,
    '',
    `Copyright (c) ${year} ${owner}`,
    '',
    'Permission is hereby granted, free of charge, to any person obtaining a copy',
    'of this software and associated documentation files (the "Software"), to deal',
    'in the Software without restriction, including without limitation the rights',
    'to use, copy, modify, merge, publish, distribute, sublicense, and/or sell',
    'copies of the Software, and to permit persons to whom the Software is',
    'furnished to do so, subject to the following conditions:',
    '',
    'The above copyright notice and this permission notice shall be included in all',
    'copies or substantial portions of the Software.',
    '',
    'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
    'IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,',
    'FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE',
    'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER',
    'LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,',
    'OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE',
    'SOFTWARE.',
    '',
  ].join('\n');
}

console.log(`\n${TITLE} staged at dist/${NAME} — submission notes at dist/SUBMISSION.md`);