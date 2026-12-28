'use client';
import dynamic from 'next/dynamic';
import {
  useRef,
  useEffect,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import {
  fillText,
  type Details,
  type Layer,
  type Artboard,
} from '@/lib/studio';
import { useReducedMotion } from '@/components/invitation/motion/use-motion-preference';

const Atmosphere = dynamic(
  () => import('./effects').then((m) => m.Atmosphere),
  { ssr: false }
);
export const families = {
  serif: 'var(--font-playfair), serif',
  script: 'var(--font-great-vibes), cursive',
  sans: 'var(--font-jakarta), sans-serif',
  classic: 'Georgia, serif',
};
const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.round(n)));

function Lettering({ item, text }: { item: Layer; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height, font, color, size, align, spacing } = item;
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let active = true;
    const draw = () => {
      if (!active) return;
      ctx.setTransform(c.width / width, 0, 0, c.height / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.letterSpacing = spacing + 'px';
      const face = getComputedStyle(c).fontFamily;
      const lines = text.split('\n');
      let px = Math.min(size, height / (lines.length * 1.15));
      ctx.font = px + 'px ' + face;
      const longest = Math.max(
        1,
        ...lines.map((line) => ctx.measureText(line).width)
      );
      px *= Math.min(1, (width - 6) / longest);
      ctx.font = px + 'px ' + face;
      const x =
        align === 'center' ? width / 2 : align === 'left' ? 3 : width - 3;
      lines.forEach((line, i) =>
        ctx.fillText(
          line,
          x,
          height / 2 + (i - (lines.length - 1) / 2) * px * 1.15,
          width - 6
        )
      );
    };
    draw();
    document.fonts?.ready.then(draw);
    return () => {
      active = false;
    };
  }, [width, height, font, color, size, align, spacing, text]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={text || 'Teks kosong'}
      style={{ fontFamily: families[font] }}
      width={Math.ceil(width * Math.min(3, 1080 / width, 1920 / height))}
      height={Math.ceil(height * Math.min(3, 1080 / width, 1920 / height))}
      className="block h-full w-full"
    >
      {text}
    </canvas>
  );
}

// Keep original image bytes in an img. Canvas drawImage would freeze animated WebP.
function Artwork({
  src,
  fit = 'cover',
  still,
}: {
  src: string;
  fit?: Layer['fit'];
  still: boolean;
}) {
  const [error, setError] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const poster = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!still) return;
    const image = img.current!,
      canvas = poster.current!;
    function paint() {
      if (!image.naturalWidth) return;
      const scale = Math.min(
        1,
        1280 / Math.max(image.naturalWidth, image.naturalHeight)
      );
      canvas.width = image.naturalWidth * scale;
      canvas.height = image.naturalHeight * scale;
      canvas
        .getContext('2d')
        ?.drawImage(image, 0, 0, canvas.width, canvas.height);
    }
    paint();
    image.addEventListener('load', paint);
    return () => image.removeEventListener('load', paint);
  }, [still, src]);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        alt=""
        src={src}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setError(true)}
        onLoad={() => setError(false)}
        style={{ objectFit: fit, display: still ? 'none' : 'block' }}
        className="absolute inset-0 h-full w-full"
      />
      {still && (
        <canvas
          ref={poster}
          aria-hidden
          className="absolute inset-0 h-full w-full"
          style={{ objectFit: fit }}
        />
      )}
      {error && (
        <span
          role="status"
          className="absolute left-0 top-0 bg-white p-1 text-xs text-red-800"
        >
          Gambar gagal dimuat
        </span>
      )}
    </>
  );
}

function Animated({
  item,
  play,
  children,
}: {
  item: Layer;
  play: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { motion, duration, delay } = item;
  useEffect(() => {
    if (!play || motion === 'none') return;
    const ctx = gsap.context(() => {
      const target = ref.current;
      const config = { duration, delay, ease: 'power2.out' };
      if (motion === 'rise' || motion === 'zoom' || motion === 'fade')
        gsap.from(target, {
          ...config,
          opacity: 0,
          yPercent: motion === 'rise' ? 45 : 0,
          scale: motion === 'zoom' ? 0.65 : 1,
        });
      else
        gsap.to(target, {
          ...config,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          yPercent: motion === 'float' ? -13 : 0,
          rotation: motion === 'swing' ? 12 : 0,
          scale: motion === 'pulse' ? 1.1 : 1,
        });
    }, ref);
    return () => ctx.revert();
  }, [play, motion, duration, delay]);
  return (
    <div
      ref={ref}
      className="pointer-events-none relative h-full w-full overflow-hidden"
      style={{ borderRadius: item.kind === 'oval' ? '50%' : item.round + '%' }}
    >
      {children}
    </div>
  );
}

export type BoardEdit = {
  selected?: string;
  select: (id?: string) => void;
  change: (item: Layer, transient: boolean) => void;
};
export function Board({
  page,
  details,
  play = false,
  edit,
  children,
}: {
  page: Artboard;
  details: Details;
  play?: boolean;
  edit?: BoardEdit;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    item: Layer;
    startX: number;
    startY: number;
    resize: boolean;
    pointer: number;
  } | null>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  const animate = play && !reduced && visible;
  function start(e: PointerEvent<HTMLDivElement>, item: Layer) {
    if (!edit || item.locked || !e.isPrimary || e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      item,
      startX: e.clientX,
      startY: e.clientY,
      resize: (e.target as HTMLElement).hasAttribute('data-resize'),
      pointer: e.pointerId,
    };
    edit.select(item.id);
  }
  function move(e: PointerEvent, finish = false) {
    const state = drag.current;
    if (!edit || !state || state.pointer !== e.pointerId) return;
    const { item, startX, startY, resize } = state;
    const k = 360 / root.current!.getBoundingClientRect().width;
    const dx = (e.clientX - startX) * k,
      dy = (e.clientY - startY) * k;
    const rad = (item.angle * Math.PI) / 180;
    const scale =
      clamp(
        item.width + 2 * (dx * Math.cos(rad) + dy * Math.sin(rad)),
        20,
        720
      ) / item.width;
    if (!dx && !dy && finish) {
      drag.current = null;
      edit.change(item, false);
      return;
    }
    const patch = resize
      ? {
          width: Math.round(item.width * scale),
          height: clamp(item.height * scale, 8, 1280),
          size: clamp(item.size * scale, 8, 140),
        }
      : {
          x: Math.abs(item.x + dx - 180) < 3 ? 180 : clamp(item.x + dx, 0, 360),
          y: clamp(item.y + dy, 0, 640),
        };
    if (finish) drag.current = null;
    edit.change({ ...item, ...patch }, !finish);
  }
  return (
    <div
      ref={root}
      data-artboard
      className="relative isolate aspect-[9/16] w-full select-none overflow-hidden"
      style={{ background: page.background, containerType: 'inline-size' }}
      onPointerDown={() => edit?.select()}
      onPointerMove={move}
      onPointerUp={(e) => move(e, true)}
      onPointerCancel={() => {
        if (drag.current) edit?.change(drag.current.item, false);
        drag.current = null;
      }}
    >
      {page.src && <Artwork key={page.src} src={page.src} still={reduced} />}
      <div
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: page.shade }}
      />
      {page.layers.map((item) => {
        if (item.hidden) return null;
        const selected = edit?.selected === item.id;
        return (
          <div
            key={item.id}
            data-layer={item.id}
            onPointerDown={(e) => start(e, item)}
            className={
              edit && !item.locked
                ? 'cursor-move touch-none hover:outline hover:outline-1 hover:outline-primary'
                : 'pointer-events-none'
            }
            style={{
              position: 'absolute',
              left: item.x / 3.6 + '%',
              top: item.y / 6.4 + '%',
              width: item.width / 3.6 + '%',
              height: item.height / 6.4 + '%',
              transform: 'translate(-50%, -50%) rotate(' + item.angle + 'deg)',
              outline: selected ? '1.5px solid #317562' : undefined,
            }}
          >
            <div style={{ opacity: item.opacity }} className="h-full w-full">
              <Animated item={item} play={animate}>
                {item.kind === 'text' ? (
                  <Lettering item={item} text={fillText(item.text, details)} />
                ) : item.kind === 'image' && item.src ? (
                  <Artwork
                    key={item.src}
                    src={item.src}
                    fit={item.fit}
                    still={reduced}
                  />
                ) : (
                  <div
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2"
                    style={{
                      background: item.color,
                      height: item.kind === 'line' ? '1px' : '100%',
                    }}
                  />
                )}
              </Animated>
            </div>
            {selected && !item.locked && (
              <span
                data-resize
                className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-primary bg-white"
              />
            )}
          </div>
        );
      })}
      {animate && page.effect !== 'none' && <Atmosphere effect={page.effect} />}
      {children}
    </div>
  );
}
