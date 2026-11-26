/**
 * Re-dresses the pet's hair with the MOSS image-edit workflow
 * (moss-image-图像编辑-workflow.json): every pose, garment and the green screen
 * stay, only the haircut changes. Input is the raw render in ComfyUI's input
 * directory, output lands in assets/pet-raw.png like the text-to-image run.
 *
 *   ELECTRON_RUN_AS_NODE=1 "<dsh node>" tools/edit-pet.mjs [input.png] [seed]
 */
import { request } from 'node:http';
import { createWriteStream, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const HOST = '127.0.0.1';
const PORT = 8188;
const ROOT = new URL('..', import.meta.url).pathname;
const ASSETS = join(ROOT, 'assets');
const COMFY_INPUT = '/Users/sherry/ComfyUI-Shared/input';

const EDIT_PROMPT =
  '只把角色的发型换成齐下巴的直短发波波头：赤褐色（栗茶色）的头发，'
  + '额前是齐眉的碎刘海、不遮住眼睛，两侧鬓发贴着脸颊垂到下颌线，'
  + '发尾整齐地微微向内扣，头发柔顺没有卷曲、没有蓬起的外翻体积。'
  + '除此之外全部保持不变：同样的超变形Q版比例、同样的冷静微嫌弃表情、'
  + '同样的白色实验服与里面的深色高领衫、同样右手举着淡紫色液体的试管、'
  + '同样的正面站立姿势与构图、同样的纯 #00FF00 绿色背景。';

const NEG =
  'nsfw, 长发, 及肩长发, 双马尾, 丸子头, 卷发, 波浪卷, 金色头发, 刘海遮住眼睛, '
  + '蓬松的爆炸头, 文字, 水印, 多余手指, 背景渐变, 地面阴影';

const imageName = process.argv[2] || 'pet-raw-v2.png';
const seed = Number(process.argv[3]) || 20251128;

if (!existsSync(join(COMFY_INPUT, imageName))) {
  throw new Error(`missing ${join(COMFY_INPUT, imageName)} — copy the raw render into ComfyUI's input/ first`);
}

const workflow = {
  1: { class_type: 'UNETLoader', inputs: { unet_name: 'moss_image_sft_int8_convrot.safetensors', weight_dtype: 'default' } },
  2: { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3.5_9b_w4a8_gptq.safetensors', type: 'moss_image', device: 'default' } },
  3: { class_type: 'VAELoader', inputs: { vae_name: 'flux2-vae_small.safetensors' } },
  4: { class_type: 'LoadImage', inputs: { image: imageName } },
  5: { class_type: 'ImageScaleToTotalPixels', inputs: { image: ['4', 0], upscale_method: 'lanczos', megapixels: 1.0, resolution_steps: 16 } },
  6: { class_type: 'GetImageSize', inputs: { image: ['5', 0] } },
  7: { class_type: 'EmptyFlux2LatentImage', inputs: { width: ['6', 0], height: ['6', 1], batch_size: 1 } },
  8: { class_type: 'LoraLoaderModelOnly', inputs: { model: ['1', 0], lora_name: 'moss_image_edit_lora_rank_64_bf16.safetensors', strength_model: 1.0 } },
  9: { class_type: 'SkipLayerGuidanceDiTSimple', inputs: { model: ['8', 0], double_layers: '', single_layers: '22', start_percent: 0.0, end_percent: 1.0 } },
  10: { class_type: 'TextEncodeMOSSImageEdit', inputs: { clip: ['2', 0], prompt: EDIT_PROMPT, edit_format: 'Moss-Image-Edit', 'images.image_0': ['5', 0], image_strength: 1.0, vae: ['3', 0] } },
  11: { class_type: 'TextEncodeMOSSImageEdit', inputs: { clip: ['2', 0], prompt: NEG, edit_format: 'Moss-Image-Edit', 'images.image_0': ['5', 0], image_strength: 1.0, vae: ['3', 0] } },
  12: { class_type: 'KSampler', inputs: { model: ['9', 0], seed, steps: 30, cfg: 4.0, sampler_name: 'euler', scheduler: 'normal', positive: ['10', 0], negative: ['11', 0], latent_image: ['7', 0], denoise: 1.0 } },
  13: { class_type: 'VAEDecode', inputs: { samples: ['12', 0], vae: ['3', 0] } },
  14: { class_type: 'SaveImage', inputs: { images: ['13', 0], filename_prefix: 'haibara_pet_edit' } },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function call(path, method = 'GET', body) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : JSON.stringify(body);
    const req = request(
      {
        host: HOST,
        port: PORT,
        path,
        method,
        headers: data ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } : {},
      },
      (res) => {
        if (path.startsWith('/view')) {
          if (res.statusCode !== 200) return reject(new Error(`download ${res.statusCode}`));
          const file = join(ASSETS, 'pet-raw.png');
          const ws = createWriteStream(file);
          res.pipe(ws);
          ws.on('finish', () => {
            console.log(`saved ${file} (${statSync(file).size} bytes)`);
            resolve(file);
          });
          ws.on('error', reject);
          return;
        }
        let buf = '';
        res.on('data', (c) => (buf += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(buf));
          } catch {
            reject(new Error(`bad response ${res.statusCode}: ${buf.slice(0, 300)}`));
          }
        });
      },
    );
    req.on('error', reject);
    req.end(data);
  });
}

const queued = await call('/prompt', 'POST', { prompt: workflow, client_id: `haibara-edit-${Date.now()}` });
if (!queued.prompt_id) throw new Error(`queue failed: ${JSON.stringify(queued).slice(0, 400)}`);
console.log(`[edit] queued ${queued.prompt_id} on ${imageName}`);

let images = null;
for (let i = 0; i < 900 && !images; i += 1) {
  const hist = await call(`/history/${queued.prompt_id}`);
  const entry = hist[queued.prompt_id];
  if (entry && entry.outputs) {
    const found = Object.values(entry.outputs).flatMap((o) => o.images || []);
    if (found.length) images = found;
    else if (entry.status && entry.status.status_str === 'error') throw new Error('edit failed');
  }
  if (!images) await sleep(2000);
}
if (!images) throw new Error('edit timed out');

console.log(`[edit] done: ${images.map((i) => i.filename).join(', ')}`);
const first = images[0];
await call(
  `/view?filename=${encodeURIComponent(first.filename)}&subfolder=${encodeURIComponent(first.subfolder || '')}&type=${first.type || 'output'}`,
);
console.log('all done');