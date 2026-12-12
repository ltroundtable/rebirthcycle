import { SPRITES, validateSprites, type SpriteId } from './spriteData';

if (import.meta.env.DEV) {
  const errors = validateSprites();
  if (errors.length) console.error('Sprite problems:\n' + errors.join('\n'));
}

const cache = new Map<SpriteId, string>();

/** Renders a sprite once to a 16×16 PNG data URL and caches it. */
export function spriteUrl(id: SpriteId): string {
  const cached = cache.get(id);
  if (cached) return cached;
  const def = SPRITES[id];
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  def.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      ctx.fillStyle = (def.palette as Record<string, string>)[ch] ?? '#ff00ff';
      ctx.fillRect(x, y, 1, 1);
    }
  });
  const url = canvas.toDataURL('image/png');
  cache.set(id, url);
  return url;
}

/** An <img> of a sprite, scaled up crisply to `size` pixels. */
export function sprite(id: SpriteId, size = 32, className = ''): HTMLImageElement {
  const img = new Image(size, size);
  img.src = spriteUrl(id);
  img.alt = '';
  img.draggable = false;
  img.className = className ? `sprite ${className}` : 'sprite';
  return img;
}
