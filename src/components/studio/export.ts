import type { Artboard } from '@/lib/studio';

// Export in design coordinates. Native WebP stays animated in the invitation,
// while the standalone poster uses the first frame and excludes guest controls.
export async function exportPoster(board: HTMLElement, page: Artboard) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Kanvas tidak tersedia');
  ctx.scale(3, 3);
  ctx.fillStyle = page.background;
  ctx.fillRect(0, 0, 360, 640);
  const assets = new Map<string, HTMLImageElement>();
  for (const src of [
    page.src,
    ...page.layers.filter((l) => !l.hidden).map((l) => l.src),
  ]) {
    if (!src || assets.has(src)) continue;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.src = src;
    assets.set(src, image);
  }
  await Promise.all([
    document.fonts.ready,
    ...Array.from(assets.values(), (img) => img.decode()),
  ]);
  function drawImage(
    context: CanvasRenderingContext2D,
    src: string,
    width: number,
    height: number,
    fit: 'cover' | 'contain'
  ) {
    const img = assets.get(src)!;
    const scale = (fit === 'cover' ? Math.max : Math.min)(
      width / img.width,
      height / img.height
    );
    const w = img.width * scale,
      h = img.height * scale;
    context.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  }
  if (page.src) drawImage(ctx, page.src, 360, 640, 'cover');
  ctx.fillStyle = 'rgba(0,0,0,' + page.shade + ')';
  ctx.fillRect(0, 0, 360, 640);
  for (const l of page.layers) {
    if (l.hidden) continue;
    const { width: w, height: h } = l;
    ctx.save();
    ctx.globalAlpha = l.opacity;
    ctx.translate(l.x, l.y);
    ctx.rotate((l.angle * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);
    const ratio = l.kind === 'oval' ? 0.5 : l.round / 100;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, { x: ratio * w, y: ratio * h });
    ctx.clip();
    if (l.kind === 'image' && l.src) drawImage(ctx, l.src, w, h, l.fit);
    else if (l.kind === 'text') {
      const letters = board.querySelector<HTMLCanvasElement>(
        '[data-layer="' + l.id + '"] canvas'
      );
      if (letters) ctx.drawImage(letters, 0, 0, w, h);
    } else {
      ctx.fillStyle = l.color;
      if (l.kind === 'line') ctx.fillRect(0, h / 2 - 0.5, w, 1);
      else ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'WedInvite.png';
  link.click();
}
