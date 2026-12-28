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
  type Ornament,
} from '@/lib/studio';
import { useReducedMotion } from '@/components/invitation/motion/use-motion-preference';

const Atmosphere = dynamic(
  () => import('./effects').then((m) => m.Atmosphere),
  { ssr: false }
);
export const families = {
  serif: 'var(--font-playfair), serif',
  cormorant: 'var(--font-cormorant), serif',
  lora: 'var(--font-lora), serif',
  script: 'var(--font-great-vibes), cursive',
  dancing: 'var(--font-dancing), cursive',
  sans: 'var(--font-jakarta), sans-serif',
  montserrat: 'var(--font-montserrat), sans-serif',
  classic: 'Georgia, serif',
};
const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.round(n)));

function OrnamentSvg({
  type,
  color,
  strokeWidth = 1.6,
}: {
  type: Ornament;
  color: string;
  strokeWidth?: number;
}) {
  const sw = Math.max(0.8, Math.min(4, strokeWidth || 1.6));
  switch (type) {
    case 'divider':
      return (
        <svg viewBox="0 0 240 36" className="h-full w-full" aria-hidden="true">
          <line x1="8" y1="18" x2="96" y2="18" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <path d="M120 6 L132 18 L120 30 L108 18 Z" fill="none" stroke={color} strokeWidth={sw} />
          <circle cx="120" cy="18" r="3" fill={color} />
          <circle cx="101" cy="18" r="2" fill={color} />
          <circle cx="139" cy="18" r="2" fill={color} />
          <line x1="144" y1="18" x2="232" y2="18" stroke={color} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'crest':
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
          <circle cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth={sw} />
          <circle cx="60" cy="60" r="43" fill="none" stroke={color} strokeWidth={sw * 0.6} strokeDasharray="3 3" />
          <path d="M60 10 L65 18 L60 24 L55 18 Z" fill={color} />
          <path d="M60 96 L65 102 L60 110 L55 102 Z" fill={color} />
          <path d="M10 60 L18 55 L24 60 L18 65 Z" fill={color} />
          <path d="M96 60 L102 55 L110 60 L102 65 Z" fill={color} />
        </svg>
      );
    case 'arch-frame':
      return (
        <svg viewBox="0 0 180 280" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M10 270 V90 A80 80 0 0 1 170 90 V270 Z"
            fill="none"
            stroke={color}
            strokeWidth={sw}
          />
          <path
            d="M18 262 V92 A72 72 0 0 1 162 92 V262 Z"
            fill="none"
            stroke={color}
            strokeWidth={sw * 0.55}
            opacity="0.7"
          />
        </svg>
      );
    case 'floral-sprig':
      return (
        <svg viewBox="0 0 160 80" className="h-full w-full" aria-hidden="true">
          <path d="M14 58 Q75 18 146 34" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <path d="M40 46 Q34 26 52 24 Q52 40 40 46 Z" fill={color} opacity="0.75" />
          <path d="M74 33 Q76 12 96 16 Q90 32 74 33 Z" fill={color} opacity="0.8" />
          <path d="M108 29 Q122 14 134 26 Q120 34 108 29 Z" fill={color} opacity="0.7" />
          <path d="M58 38 Q56 58 72 60 Q72 44 58 38 Z" fill={color} opacity="0.6" />
          <path d="M98 31 Q96 52 114 54 Q112 38 98 31 Z" fill={color} opacity="0.6" />
          <circle cx="144" cy="34" r="3.5" fill={color} />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <path
            d="M50 86 C20 64 10 44 10 30 C10 17 20 8 32 8 C41 8 47 13 50 20 C53 13 59 8 68 8 C80 8 90 17 90 30 C90 44 80 64 50 86 Z"
            fill={color}
          />
        </svg>
      );
    case 'star-cluster':
      return (
        <svg viewBox="0 0 120 90" className="h-full w-full" aria-hidden="true">
          <path d="M60 8 L64 26 L82 30 L64 34 L60 52 L56 34 L38 30 L56 26 Z" fill={color} />
          <path d="M26 42 L28 52 L38 54 L28 56 L26 66 L24 56 L14 54 L24 52 Z" fill={color} opacity="0.85" />
          <path d="M96 46 L98 54 L106 56 L98 58 L96 66 L94 58 L86 56 L94 54 Z" fill={color} opacity="0.8" />
          <circle cx="42" cy="70" r="2.2" fill={color} opacity="0.7" />
          <circle cx="84" cy="20" r="2.5" fill={color} opacity="0.75" />
        </svg>
      );
  }
}

function Lettering({ item, text }: { item: Layer; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const {
    width,
    height,
    font,
    color,
    size,
    align,
    spacing,
    bold,
    italic,
    strokeColor,
    strokeWidth,
    shadow,
  } = item;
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
      const prefix = `${italic ? 'italic ' : ''}${bold ? '700 ' : ''}`;
      const lines = text.split('\n');
      let px = Math.min(size, height / (lines.length * 1.15));
      ctx.font = prefix + px + 'px ' + face;
      const longest = Math.max(
        1,
        ...lines.map((line) => ctx.measureText(line).width)
      );
      px *= Math.min(1, (width - 8) / longest);
      ctx.font = prefix + px + 'px ' + face;
      if (shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.32)';
        ctx.shadowBlur = Math.max(3, px * 0.14);
        ctx.shadowOffsetY = Math.max(1, px * 0.05);
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
      }
      const x =
        align === 'center' ? width / 2 : align === 'left' ? 4 : width - 4;
      lines.forEach((line, i) => {
        const y = height / 2 + (i - (lines.length - 1) / 2) * px * 1.15;
        if (strokeColor && strokeWidth && strokeWidth > 0) {
          ctx.lineJoin = 'round';
          ctx.lineWidth = strokeWidth;
          ctx.strokeStyle = strokeColor;
          ctx.strokeText(line, x, y, width - 8);
        }
        ctx.fillText(line, x, y, width - 8);
      });
    };
    draw();
    document.fonts?.ready.then(draw);
    return () => {
      active = false;
    };
  }, [
    width,
    height,
    font,
    color,
    size,
    align,
    spacing,
    bold,
    italic,
    strokeColor,
    strokeWidth,
    shadow,
    text,
  ]);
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
  const radius =
    item.kind === 'oval'
      ? '50%'
      : item.kind === 'arch'
        ? '999px 999px 10% 10%'
        : item.round + '%';
  return (
    <div
      ref={ref}
      className="pointer-events-none relative h-full w-full overflow-hidden"
      style={{ borderRadius: radius }}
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
  showGuides = false,
  children,
}: {
  page: Artboard;
  details: Details;
  play?: boolean;
  edit?: BoardEdit;
  showGuides?: boolean;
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
      {showGuides && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
        >
          <div className="absolute inset-y-0 left-1/3 w-px bg-[#317562]/35" />
          <div className="absolute inset-y-0 left-2/3 w-px bg-[#317562]/35" />
          <div className="absolute inset-y-0 left-1/2 w-px border-l border-dashed border-[#317562]/55" />
          <div className="absolute inset-x-0 top-1/3 h-px bg-[#317562]/35" />
          <div className="absolute inset-x-0 top-2/3 h-px bg-[#317562]/35" />
          <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-[#317562]/55" />
        </div>
      )}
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
                ) : item.kind === 'ornament' && item.ornament ? (
                  <div
                    className="h-full w-full"
                    style={{
                      filter: item.shadow
                        ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.28))'
                        : undefined,
                    }}
                  >
                    <OrnamentSvg
                      type={item.ornament}
                      color={item.color}
                      strokeWidth={item.strokeWidth}
                    />
                  </div>
                ) : (
                  <div
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2"
                    style={{
                      background: item.color,
                      height: item.kind === 'line' ? '1px' : '100%',
                      borderRadius:
                        item.kind === 'oval'
                          ? '50%'
                          : item.kind === 'arch'
                            ? '999px 999px 10% 10%'
                            : item.round + '%',
                      border:
                        item.kind !== 'line' &&
                        item.strokeWidth &&
                        item.strokeWidth > 0 &&
                        item.strokeColor
                          ? `${item.strokeWidth}px solid ${item.strokeColor}`
                          : undefined,
                      boxShadow: item.shadow
                        ? '0 4px 12px rgba(0,0,0,0.22)'
                        : undefined,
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
