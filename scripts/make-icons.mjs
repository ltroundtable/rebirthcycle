// Generates the app icons in public/icons/ from the game's own pixel art.
// Run with: npm run icons   (re-run after changing the icon sprite)
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPRITES, validateSprites } from '../src/art/spriteData.ts';

const ICON_SPRITE = 'tree_ashwood';
const BACKGROUND = [0x1f, 0x1a, 0x28];
const OUTPUTS = [
  { file: 'icon-192.png', size: 192, fill: 0.75 },
  { file: 'icon-512.png', size: 512, fill: 0.75 },
  { file: 'apple-touch-icon.png', size: 180, fill: 0.75 },
  { file: 'favicon-32.png', size: 32, fill: 1 },
];

const errors = validateSprites();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function render(spriteId, size, fill) {
  const sprite = SPRITES[spriteId];
  const scale = Math.max(1, Math.floor((size * fill) / 16));
  const offset = Math.floor((size - scale * 16) / 2);
  const px = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    px[i * 4] = BACKGROUND[0];
    px[i * 4 + 1] = BACKGROUND[1];
    px[i * 4 + 2] = BACKGROUND[2];
    px[i * 4 + 3] = 255;
  }
  sprite.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const [r, g, b] = hexToRgb(sprite.palette[ch]);
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((offset + y * scale + dy) * size + offset + x * scale + dx) * 4;
          px[i] = r;
          px[i + 1] = g;
          px[i + 2] = b;
          px[i + 3] = 255;
        }
      }
    });
  });
  return px;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0; // no filter
    rgba.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(outDir, { recursive: true });
for (const { file, size, fill } of OUTPUTS) {
  writeFileSync(join(outDir, file), encodePng(size, render(ICON_SPRITE, size, fill)));
  console.log(`wrote public/icons/${file}`);
}
