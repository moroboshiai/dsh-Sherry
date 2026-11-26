/**
 * Repaints ONLY the hair of the pet sprite with the MOSS masked-inpaint workflow
 * (moss-image-蒙版局部编辑-workflow.json): face, coat, tube, pose and the green
 * screen cannot change because they sit outside the mask built by
 * tools/make-hair-mask.mjs. Output lands in assets/pet-raw.png.
 *
 *   ELECTRON_RUN_AS_NODE=1 "<dsh node>" tools/inpaint-hair.mjs [input.png] [seed]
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
  '同一个角色的头部局部重绘，只把头发换成齐下巴的赤茶色直短发波波头：'
  + '颜色是偏亮的栗色（赤茶色），不是深红也不是黑色；'
  + '额前是齐眉的碎刘海，刘海中间有很轻的分缝，刘海不遮住眼睛；'
  + '两侧鬓发贴着脸颊一路垂到下颌线，发尾整齐地向内扣住下巴；'
  + '发丝柔顺有光泽，没有卷曲、没有蓬起的外翻体积、没有呆毛。';

const NEG =
  'nsfw, 长发, 及肩长发, 双马尾, 丸子头, 卷发, 波浪卷, 金色头发, 刘海遮住眼睛, '
  + '爆炸头, 蓬松的爆炸体积, 呆毛, 文字, 水印, 背景渐变, 地面阴影';

const imageName = process.argv[2] || 'pet-raw-v3.png';
const seed = Number(process.argv[3]) || 20251129;
const maskName = 'pet-hair-mask.png';

if (!existsSync(join(COMFY_INPUT, imageName))) {
  throw new Error(`missing ${join(COMFY_INPUT, imageName)} — copy the raw render into ComfyUI's input/ first`);
}

const workflow = {
  1: { class_type: 'UNETLoader', inputs: { unet_name: 'moss_image_sft_int8_convrot.safetensors', weight_dtype: 'default' } },
  2: { class_type: 'LoraLoaderModelOnly', inputs: { model: ['1', 0], lora_name: 'moss_image_edit_lora_rank_64_bf16.safetensors', strength_model: 1.0 } },
  3: { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen3.5_9b_w4a8_gptq.safetensors', type: 'moss_image', device: 'default' } },
  4: { class_type: 'VAELoader', inputs: { vae_name: 'flux2-vae_small.safetensors' } },
  5: { class_type: 'LoadImage', inputs: { image: imageName } },
  6: { class_type: 'LoadImage', inputs: { image: maskName } },
  7: { class_type: 'ImageToMask', inputs: { image: ['6', 0], channel: 'red' } },
  8: { class_type: 'VAEEncodeForInpaint', inputs: { pixels: ['5', 0], vae: ['4', 0], mask: ['7', 0], grow_mask_by: 6 } },
  9: { class_type: 'ImageScaleToMaxDimension', inputs: { image: ['5', 0], upscale_method: 'lanczos', largest_size: 512 } },
  10: { class_type: 'TextEncodeMOSSImageEdit', inputs: { clip: ['3', 0], prompt: EDIT_PROMPT, edit_format: 'Moss-Image-Edit', 'images.image_0': ['9', 0], image_strength: 1.0, vae: ['4', 0] } },
  11: { class_type: 'TextEncodeMOSSImageEdit', inputs: { clip: ['3', 0], prompt: NEG, edit_format: 'Moss-Image-Edit', 'images.image_0': ['9', 0], image_strength: 1.0, vae: ['4', 0] } },
  12: { class_type: 'KSampler', inputs: { model: ['2', 0], seed, steps: 30, cfg: 4.0, sampler_name: 'euler', scheduler: 'normal', positive: ['10', 0], negative: ['11', 0], latent_image: ['8', 0], denoise: 1.0 } },
  13: { class_type: 'VAEDecode', inputs: { samples: ['12', 0], vae: ['4', 0] } },
  14: { class_type: 'SaveImage', inputs: { images: ['13', 0], filename_prefix: 'haibara_pet_hair' } },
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
console.log(`[hair] queued ${queued.prompt_id} on ${imageName}`);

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

console.log(`[hair] done: ${images.map((i) => i.filename).join(', ')}`);
const first = images[0];
await call(
  `/view?filename=${encodeURIComponent(first.filename)}&subfolder=${encodeURIComponent(first.subfolder || '')}&type=${first.type || 'output'}`,
);
console.log('all done');