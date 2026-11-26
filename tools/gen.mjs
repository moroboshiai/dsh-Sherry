/**
 * Queue two MOSS-Image generations on the local ComfyUI server, wait for them,
 * and copy the results into assets/. Run with the Harness Electron binary as node:
 *   ELECTRON_RUN_AS_NODE=1 "<dsh node>" tools/gen.mjs
 */
import { request } from 'node:http';
import { mkdirSync, createWriteStream, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const HOST = '127.0.0.1';
const PORT = 8188;
const ROOT = new URL('..', import.meta.url).pathname;
const ASSETS = join(ROOT, 'assets');
const COMFY_OUT = '/Users/sherry/ComfyUI-Shared/output';

const BASE = (unet, prefix) => ({
  '1': { class_type: 'UNETLoader', inputs: { unet_name: unet, weight_dtype: 'default' } },
  '2': {
    class_type: 'CLIPLoader',
    inputs: { clip_name: 'qwen3.5_9b_w4a8_gptq.safetensors', type: 'moss_image', device: 'default' },
  },
  '3': { class_type: 'VAELoader', inputs: { vae_name: 'flux2-vae_small.safetensors' } },
  '4': { class_type: 'CLIPTextEncode', inputs: { text: '', clip: ['2', 0] } },
  '5': { class_type: 'CLIPTextEncode', inputs: { text: '', clip: ['2', 0] } },
  '6': { class_type: 'EmptyFlux2LatentImage', inputs: { width: 1024, height: 1024, batch_size: 1 } },
  '7': {
    class_type: 'KSampler',
    inputs: {
      model: ['1', 0],
      seed: 1,
      steps: 28,
      cfg: 2.5,
      sampler_name: 'euler',
      scheduler: 'normal',
      positive: ['4', 0],
      negative: ['5', 0],
      latent_image: ['6', 0],
      denoise: 1,
    },
  },
  '8': { class_type: 'VAEDecode', inputs: { samples: ['7', 0], vae: ['3', 0] } },
  '9': { class_type: 'SaveImage', inputs: { images: ['8', 0], filename_prefix: prefix } },
});

const BG_PROMPT =
  '电影感动漫夜景壁纸，横向宽幅构图，动画电影截图质感。深紫与薰衣草色的夜晚，一轮巨大的满月低悬在城市天际线上方，柔和的紫罗兰色雾气与细密雨丝，远处霓虹城市剪影虚化成柔和光斑。画面最右侧边缘，一位短发微卷的少女（栗棕色短发、青绿色眼睛、白色实验服）侧身站在窗前，仅占画面很小比例，被月光勾出淡紫轮廓光。整体色调统一为薰衣草紫、雾霾蓝与灰紫，低对比度、大面积柔和渐变、浅景深散景、细腻胶片颗粒、赛璐璐动画上色，画面左侧三分之二留出干净空镜空间。无文字，无水印，无logo，无边框。';

/* Haibara's hair is the identifying feature: a chin-length, straight chestnut
   bob with blunt brow-length bangs and side locks that taper at the jaw. The
   first render grew it into a loose shoulder-length mop, so the prompt now
   describes the cut in the order a stylist would: length, silhouette, bangs,
   side locks, then the sheen. Proportions are stated as an explicit ratio
   because "二头身" alone produced a four-head figure. */
const PET_PROMPT =
  'Q版动漫角色全身立绘，正面站立，头大身小的超变形比例，头部约占全身高度的二分之一（头身比约 1:1.8）。'
  + '角色特征——发型是这个角色的辨识点：齐下巴长度的直短发，赤褐色（栗茶色），发梢整齐并微微向内扣；'
  + '额前是齐眉的整齐刘海，刘海略微分缝但不遮住眼睛，刘海边缘圆润；'
  + '两侧鬓发贴着面颊垂到下颌线，发尾在耳下收齐，头发柔顺没有卷曲；'
  + '头发有冷调浅紫色的柔和高光。青绿色的眼睛，冷静而略带嫌弃的侧目表情。'
  + '穿着过大的白色实验服（白大褂），内搭深色高领衫，右手举着一支装有淡紫色液体的玻璃试管，脚穿深色小皮鞋。'
  + '赛璐璐上色、清晰描边、柔和顶部光与淡紫色边缘光。'
  + '背景是纯正的 #00FF00 亮绿色纯色抠像幕布，背景完全均匀无渐变、无阴影、无地面、无任何物体。角色完整位于画面中央，四周留有充足留白。';

const NEG =
  '文字, 水印, logo, 高饱和荧光色, 杂乱抽象, 过曝, 人体结构错误, 多余手指, 背景渐变, 地面阴影, '
  + '长发, 及肩长发, 双马尾, 丸子头, 卷发, 波浪卷, 金色头发, 黑色头发, 刘海遮住眼睛, 发饰蝴蝶结, 发箍, '
  + '多出来的手臂, 三条腿, 写实风格, 3D渲染, 中年女性';

function wf({ prompt, width, height, seed, prefix, steps }) {
  const w = BASE('moss_image_sft_int8_convrot.safetensors', prefix);
  w['4'].inputs.text = prompt;
  w['5'].inputs.text = NEG;
  w['6'].inputs.width = width;
  w['6'].inputs.height = height;
  w['7'].inputs.seed = seed;
  if (steps) w['7'].inputs.steps = steps;
  return w;
}

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = request(
      { host: HOST, port: PORT, path, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } },
      (res) => {
        let buf = '';
        res.on('data', (c) => (buf += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(buf));
          } catch (e) {
            reject(new Error(`bad response ${res.statusCode}: ${buf.slice(0, 400)}`));
          }
        });
      },
    );
    req.on('error', reject);
    req.end(data);
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    const req = request({ host: HOST, port: PORT, path, method: 'GET' }, (res) => {
      let buf = '';
      res.on('data', (c) => (buf += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(buf));
        } catch (e) {
          reject(new Error(`bad response ${res.statusCode}: ${buf.slice(0, 200)}`));
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(promptId, label) {
  for (let i = 0; i < 600; i += 1) {
    const hist = await get(`/history/${promptId}`);
    const entry = hist[promptId];
    if (entry && entry.outputs) {
      const images = Object.values(entry.outputs).flatMap((o) => o.images || []);
      if (images.length) {
        console.log(`[${label}] done: ${images.map((i) => i.filename).join(', ')}`);
        return images;
      }
      if (entry.status && entry.status.status_str === 'error') throw new Error(`[${label}] error status`);
    }
    await sleep(2000);
  }
  throw new Error(`[${label}] timeout`);
}

function download(image, outName) {
  return new Promise((resolve, reject) => {
    const url = `/view?filename=${encodeURIComponent(image.filename)}&subfolder=${encodeURIComponent(image.subfolder || '')}&type=${image.type || 'output'}`;
    const req = request({ host: HOST, port: PORT, path: url, method: 'GET' }, (res) => {
      if (res.statusCode !== 200) return reject(new Error(`download ${res.statusCode}`));
      const file = join(ASSETS, outName);
      const ws = createWriteStream(file);
      res.pipe(ws);
      ws.on('finish', () => {
        console.log(`saved ${file} (${statSync(file).size} bytes)`);
        resolve(file);
      });
      ws.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

mkdirSync(ASSETS, { recursive: true });

const ALL_JOBS = [
  { label: 'background', out: 'background-raw.png', params: { prompt: BG_PROMPT, width: 1536, height: 864, seed: 20251126, prefix: 'haibara_bg' } },
  { label: 'pet', out: 'pet-raw.png', params: { prompt: PET_PROMPT, width: 1024, height: 1024, seed: 771126, prefix: 'haibara_pet', steps: 30 } },
];

/* `tools/gen.mjs pet [seed]` re-renders one asset without touching the other. */
const which = process.argv[2];
const seedArg = Number(process.argv[3]);
const jobs = which ? ALL_JOBS.filter((job) => job.label === which) : ALL_JOBS;
if (jobs.length === 0) throw new Error(`unknown asset "${which}" — use "background" or "pet"`);
if (Number.isFinite(seedArg) && seedArg > 0) jobs[0].params.seed = seedArg;

for (const job of jobs) {
  const res = await post('/prompt', { prompt: wf(job.params), client_id: `haibara-${job.label}-${Date.now()}` });
  if (!res.prompt_id) throw new Error(`queue failed: ${JSON.stringify(res).slice(0, 500)}`);
  console.log(`[${job.label}] queued ${res.prompt_id}`);
  const images = await waitFor(res.prompt_id, job.label);
  await download(images[0], job.out);
}

// Copy the raw outputs beside the node outputs so the originals survive a cleanup.
for (const f of readdirSync(COMFY_OUT)) {
  if (/^haibara_(bg|pet)_/.test(f)) {
    try {
      copyFileSync(join(COMFY_OUT, f), join(ASSETS, `comfy-${f}`));
    } catch {}
  }
}
console.log('all done');