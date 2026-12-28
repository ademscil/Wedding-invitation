import type { Artboard, Ornament } from '@/lib/studio';

function drawOrnament(
  ctx: CanvasRenderingContext2D,
  type: Ornament,
  w: number,
  h: number,
  color: string,
  strokeWidth = 1.6
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(0.8, Math.min(4, strokeWidth || 1.6));
  ctx.lineCap = 'round';
  if (type === 'divider') {
    const sy = h / 36;
    ctx.scale(w / 240, sy);
    ctx.beginPath();
    ctx.moveTo(8, 18);
    ctx.lineTo(96, 18);
    ctx.moveTo(144, 18);
    ctx.lineTo(232, 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(120, 6);
    ctx.lineTo(132, 18);
    ctx.lineTo(120, 30);
    ctx.lineTo(108, 18);
    ctx.closePath();
    ctx.stroke();
    for (const [cx, r] of [
      [120, 3],
      [101, 2],
      [139, 2],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, 18, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'crest') {
    ctx.scale(w / 120, h / 120);
    ctx.beginPath();
    ctx.arc(60, 60, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.lineWidth *= 0.6;
    ctx.beginPath();
    ctx.arc(60, 60, 43, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    for (const pts of [
      [60, 10, 65, 18, 60, 24, 55, 18],
      [60, 96, 65, 102, 60, 110, 55, 102],
      [10, 60, 18, 55, 24, 60, 18, 65],
      [96, 60, 102, 55, 110, 60, 102, 65],
    ]) {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      ctx.lineTo(pts[2], pts[3]);
      ctx.lineTo(pts[4], pts[5]);
      ctx.lineTo(pts[6], pts[7]);
      ctx.closePath();
      ctx.fill();
    }
  } else if (type === 'arch-frame') {
    ctx.scale(w / 180, h / 280);
    ctx.beginPath();
    ctx.moveTo(10, 270);
    ctx.lineTo(10, 90);
    ctx.arc(90, 90, 80, Math.PI, 0);
    ctx.lineTo(170, 270);
    ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha *= 0.7;
    ctx.lineWidth *= 0.55;
    ctx.beginPath();
    ctx.moveTo(18, 262);
    ctx.lineTo(18, 92);
    ctx.arc(90, 92, 72, Math.PI, 0);
    ctx.lineTo(162, 262);
    ctx.closePath();
    ctx.stroke();
  } else if (type === 'heart') {
    ctx.scale(w / 100, h / 100);
    ctx.beginPath();
    ctx.moveTo(50, 86);
    ctx.bezierCurveTo(20, 64, 10, 44, 10, 30);
    ctx.bezierCurveTo(10, 17, 20, 8, 32, 8);
    ctx.bezierCurveTo(41, 8, 47, 13, 50, 20);
    ctx.bezierCurveTo(53, 13, 59, 8, 68, 8);
    ctx.bezierCurveTo(80, 8, 90, 17, 90, 30);
    ctx.bezierCurveTo(90, 44, 80, 64, 50, 86);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'star-cluster') {
    ctx.scale(w / 120, h / 90);
    const drawStar = (cx: number, cy: number, r: number, a: number) => {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.18, cy - r * 0.18);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx + r * 0.18, cy + r * 0.18);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.18, cy + r * 0.18);
      ctx.lineTo(cx - r, cy);
      ctx.lineTo(cx - r * 0.18, cy - r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawStar(60, 30, 22, 1);
    drawStar(26, 54, 12, 0.85);
    drawStar(96, 56, 10, 0.8);
    for (const [cx, cy, r] of [
      [42, 70, 2.2],
      [84, 20, 2.5],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'floral-sprig') {
    ctx.scale(w / 160, h / 80);
    ctx.beginPath();
    ctx.moveTo(14, 58);
    ctx.quadraticCurveTo(75, 18, 146, 34);
    ctx.stroke();
    const leaves = [
      [40, 46, 34, 26, 52, 24, 52, 40],
      [74, 33, 76, 12, 96, 16, 90, 32],
      [108, 29, 122, 14, 134, 26, 120, 34],
      [58, 38, 56, 58, 72, 60, 72, 44],
      [98, 31, 96, 52, 114, 54, 112, 38],
    ];
    for (const [x0, y0, cx1, cy1, x1, y1, cx2, cy2] of leaves) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx1, cy1, x1, y1);
      ctx.quadraticCurveTo(cx2, cy2, x0, y0);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(144, 34, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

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
    if (l.kind === 'ornament' && l.ornament) {
      if (l.shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
      }
      drawOrnament(ctx, l.ornament, w, h, l.color, l.strokeWidth);
      ctx.restore();
      continue;
    }
    const buildShape = () => {
      ctx.beginPath();
      if (l.kind === 'arch') {
        const top = Math.min(w / 2, h * 0.5);
        const bot = Math.min(w * 0.1, h * 0.1);
        ctx.roundRect(0, 0, w, h, [top, top, bot, bot]);
      } else {
        const ratio = l.kind === 'oval' ? 0.5 : l.round / 100;
        ctx.roundRect(0, 0, w, h, { x: ratio * w, y: ratio * h });
      }
    };
    if (l.shadow && l.kind !== 'text' && l.kind !== 'line') {
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
    }
    buildShape();
    ctx.save();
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
    if (
      l.kind !== 'text' &&
      l.kind !== 'line' &&
      l.strokeWidth &&
      l.strokeWidth > 0 &&
      l.strokeColor
    ) {
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = l.strokeColor;
      ctx.lineWidth = l.strokeWidth;
      buildShape();
      ctx.stroke();
    }
    ctx.restore();
  }
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'WedInvite.png';
  link.click();
}
