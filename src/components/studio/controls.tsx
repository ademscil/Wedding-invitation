'use client';
import { useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  AlignCenterVertical,
  Bold,
  Italic,
  Eye,
  EyeOff,
  Link2,
  Lock,
  LockOpen,
  Trash2,
  Copy,
  CopyPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ThemedUploadButton } from '@/components/ui/upload-button';
import {
  collections,
  collectionKeys,
  stock,
  fonts,
  motions,
  effects,
  ornaments,
  buttonStyles,
  eventStyles,
  imageSource,
  sections,
  fillText,
  type Layer,
  type Design,
  type Details,
  type Artboard,
  type Ornament,
} from '@/lib/studio';

export function Tool({
  label,
  children,
  action,
  disabled,
  active,
}: {
  label: string;
  children: ReactNode;
  action: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className={
        'h-8 w-8 shrink-0 [&_svg]:h-4 [&_svg]:w-4 ' +
        (active ? 'bg-primary-100 text-primary' : '')
      }
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={action}
    >
      {children}
    </Button>
  );
}
export function Group({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid min-w-0 gap-3 border-b p-4">
      <h3 className="text-[11px] font-bold uppercase tracking-[.14em] text-primary-600">
        {title}
      </h3>
      {children}
    </section>
  );
}
function Select<T extends string>({
  label,
  items,
  value,
  set,
}: {
  label: string;
  items: Record<T, string>;
  value: T;
  set: (v: T) => void;
}) {
  return (
    <label className="grid gap-1">
      {label}
      <select value={value} onChange={(e) => set(e.target.value as T)}>
        {Object.entries<string>(items).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
function Color({
  label,
  value,
  set,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2">
      {label}
      <span className="flex items-center gap-2 rounded-lg border p-1 pr-2 font-mono uppercase">
        <input
          type="color"
          value={value}
          onChange={(e) => set(e.target.value)}
        />
        {value}
      </span>
    </label>
  );
}
function Slider({
  label,
  value,
  min = 0,
  max,
  step = 1,
  set,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  step?: number;
  set: (v: number) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="flex justify-between">
        {label}
        <output className="tabular-nums text-primary">{value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  );
}
export function ImagePicker({
  upload,
  onPick,
}: {
  upload: boolean;
  onPick: (url: string) => void;
}) {
  const [url, setUrl] = useState('');
  return (
    <div className="grid min-w-0 gap-2">
      {upload && (
        <ThemedUploadButton
          label="Unggah gambar"
          endpoint="studioImage"
          onClientUploadComplete={(files) => {
            if (files[0]) onPick(files[0].ufsUrl);
          }}
          onUploadError={(error) => {
            toast.error(error.message);
          }}
        />
      )}
      <div className="flex items-center gap-1">
        <input
          type="url"
          aria-label="URL gambar"
          value={url}
          placeholder="https://…/foto.webp"
          onChange={(e) => setUrl(e.target.value)}
        />
        <Tool
          label="Pakai URL gambar"
          action={() => {
            if (!imageSource.safeParse(url).success)
              return toast.error('Masukkan URL HTTPS gambar');
            onPick(url);
            setUrl('');
          }}
        >
          <Link2 />
        </Tool>
      </div>
      <span className="leading-relaxed text-muted-foreground">
        WebP animasi, GIF, PNG, atau JPG.{' '}
        {upload
          ? 'Maks. 4 MB per unggahan.'
          : 'Unggah file dari dasbor setelah masuk.'}
      </span>
    </div>
  );
}
export function BoardOptions({
  page,
  patch,
  design,
  update,
  cover,
  upload,
  extraTitle,
  onExtraTitleChange,
  onDeleteExtra,
}: {
  page: Artboard;
  patch: (v: Partial<Artboard>) => void;
  design: Design;
  update: (v: Partial<Design>) => void;
  cover: boolean;
  upload: boolean;
  extraTitle?: string;
  onExtraTitleChange?: (title: string) => void;
  onDeleteExtra?: () => void;
}) {
  return (
    <>
      {onExtraTitleChange && (
        <Group title="Halaman tambahan">
          <label className="grid gap-1">
            Judul halaman
            <input
              aria-label="Judul halaman tambahan"
              value={extraTitle ?? ''}
              maxLength={60}
              onChange={(e) => onExtraTitleChange(e.target.value)}
            />
          </label>
          {onDeleteExtra && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="gap-2 text-red-700 hover:bg-red-50 hover:text-red-800"
              onClick={onDeleteExtra}
            >
              <Trash2 size={14} />
              Hapus halaman ini
            </Button>
          )}
        </Group>
      )}
      <Group title="Suasana">
        <Select
          label="Efek latar"
          value={page.effect}
          items={effects}
          set={(effect) => patch({ effect })}
        />
        <Slider
          label="Gelapkan latar (%)"
          value={Math.round(page.shade * 100)}
          max={100}
          set={(v) => patch({ shade: v / 100 })}
        />
      </Group>
      <Group title="Latar kanvas">
        <div className="grid grid-cols-3 gap-2">
          {collectionKeys.map((k) => (
            <button
              type="button"
              key={k}
              title={collections[k].label}
              aria-label={'Latar ' + collections[k].label}
              className="h-14 rounded-lg bg-cover bg-[center_70%]"
              style={{ backgroundImage: 'url(' + stock(k) + ')' }}
              onClick={() => patch({ src: stock(k) })}
            />
          ))}
        </div>
        <Color
          label="Warna dasar"
          value={page.background}
          set={(background) => patch({ background })}
        />
        {page.src && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => patch({ src: undefined })}
          >
            Lepas gambar latar
          </Button>
        )}
        <ImagePicker upload={upload} onPick={(src) => patch({ src })} />
      </Group>
      {cover && (
        <Group title="Tombol pembuka">
          <input
            aria-label="Teks tombol"
            value={design.button}
            maxLength={42}
            onChange={(e) => update({ button: e.target.value })}
          />
          <Select
            label="Gaya tombol"
            items={buttonStyles}
            value={design.buttonStyle ?? 'solid'}
            set={(buttonStyle) => update({ buttonStyle })}
          />
          <Slider
            label="Jarak dari bawah (%)"
            min={2}
            max={45}
            value={design.buttonY ?? 6}
            set={(buttonY) => update({ buttonY })}
          />
          <Color
            label="Tombol"
            value={design.buttonColor}
            set={(buttonColor) => update({ buttonColor })}
          />
          <Color
            label="Tulisan"
            value={design.buttonText}
            set={(buttonText) => update({ buttonText })}
          />
        </Group>
      )}
    </>
  );
}

export function LayerOptions({
  item,
  patch,
  duplicate,
  remove,
  upload,
  copyLabel,
  onCopyToOtherPage,
}: {
  item: Layer;
  patch: (p: Partial<Layer>) => void;
  duplicate: () => void;
  remove: () => void;
  upload: boolean;
  copyLabel?: string;
  onCopyToOtherPage?: () => void;
}) {
  const text = item.kind === 'text',
    image = item.kind === 'image',
    isOrnament = item.kind === 'ornament';
  return (
    <>
      <div className="flex items-center justify-between border-b px-4 py-2">
        Elemen terpilih
        <div className="flex">
          <Tool
            label={item.locked ? 'Buka kunci' : 'Kunci'}
            action={() => patch({ locked: !item.locked })}
          >
            {item.locked ? <Lock /> : <LockOpen />}
          </Tool>
          <Tool label="Duplikat" action={duplicate}>
            <Copy />
          </Tool>
          <Tool disabled={item.locked} label="Hapus elemen" action={remove}>
            <Trash2 />
          </Tool>
        </div>
      </div>
      {onCopyToOtherPage && copyLabel && (
        <div className="border-b px-4 py-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full gap-2 text-xs"
            onClick={onCopyToOtherPage}
          >
            <CopyPlus size={14} />
            {copyLabel}
          </Button>
        </div>
      )}
      <fieldset disabled={item.locked} className="min-w-0 disabled:opacity-50">
        {text && (
          <Group title="Tipografi">
            <textarea
              aria-label="Isi teks"
              rows={2}
              maxLength={350}
              value={item.text}
              onChange={(e) => patch({ text: e.target.value })}
            />
            <div className="flex flex-wrap gap-1">
              {['pria', 'wanita', 'tanggal', 'tamu'].map((v) => (
                <button
                  type="button"
                  key={v}
                  className="rounded bg-primary-50 p-1.5 text-primary"
                  onClick={() =>
                    patch({ text: (item.text + '{' + v + '}').slice(0, 350) })
                  }
                >
                  + {v}
                </button>
              ))}
            </div>
            <Select
              label="Huruf"
              items={fonts}
              value={item.font}
              set={(font) => patch({ font })}
            />
            <div className="flex items-center gap-1">
              <Tool
                label="Tebal"
                active={!!item.bold}
                action={() => patch({ bold: !item.bold })}
              >
                <Bold />
              </Tool>
              <Tool
                label="Miring"
                active={!!item.italic}
                action={() => patch({ italic: !item.italic })}
              >
                <Italic />
              </Tool>
              <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={!!item.shadow}
                  onChange={(e) => patch({ shadow: e.target.checked })}
                />
                Bayangan
              </label>
            </div>
            <Select
              label="Perataan"
              items={{ left: 'Kiri', center: 'Tengah', right: 'Kanan' }}
              value={item.align}
              set={(align) => patch({ align })}
            />
            <Slider
              label="Ukuran maksimum"
              min={8}
              max={140}
              value={item.size}
              set={(size) => patch({ size })}
            />
            <Slider
              label="Jarak huruf"
              max={12}
              step={0.1}
              value={item.spacing}
              set={(spacing) => patch({ spacing })}
            />
            <Color
              label="Warna"
              value={item.color}
              set={(color) => patch({ color })}
            />
            <Slider
              label="Tebal garis tepi"
              max={8}
              step={0.5}
              value={item.strokeWidth ?? 0}
              set={(strokeWidth) =>
                patch({
                  strokeWidth,
                  strokeColor: item.strokeColor ?? '#ffffff',
                })
              }
            />
            {(item.strokeWidth ?? 0) > 0 && (
              <Color
                label="Warna tepi"
                value={item.strokeColor ?? '#ffffff'}
                set={(strokeColor) => patch({ strokeColor })}
              />
            )}
          </Group>
        )}
        {isOrnament && (
          <Group title="Ornamen">
            <Select
              label="Motif"
              items={ornaments as Record<Ornament, string>}
              value={item.ornament ?? 'divider'}
              set={(ornament) => patch({ ornament })}
            />
            <Color
              label="Warna"
              value={item.color}
              set={(color) => patch({ color })}
            />
            <Slider
              label="Tebal garis"
              min={0.5}
              max={4}
              step={0.1}
              value={item.strokeWidth ?? 1.6}
              set={(strokeWidth) => patch({ strokeWidth })}
            />
            <label className="flex cursor-pointer items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={!!item.shadow}
                onChange={(e) => patch({ shadow: e.target.checked })}
              />
              Bayangan halus
            </label>
          </Group>
        )}
        {image && (
          <Group title="Ganti gambar">
            <ImagePicker upload={upload} onPick={(src) => patch({ src })} />
            <Select
              label="Penempatan"
              items={{ cover: 'Penuhi bingkai', contain: 'Tampilkan utuh' }}
              value={item.fit}
              set={(fit) => patch({ fit })}
            />
          </Group>
        )}
        <Group title="Animasi">
          <Select
            label="Gerakan"
            items={motions}
            value={item.motion}
            set={(motion) => patch({ motion })}
          />
          {item.motion !== 'none' && (
            <>
              <Slider
                label="Durasi (detik)"
                min={0.2}
                max={10}
                step={0.1}
                value={item.duration}
                set={(duration) => patch({ duration })}
              />
              <Slider
                label="Jeda awal (detik)"
                max={10}
                step={0.1}
                value={item.delay}
                set={(delay) => patch({ delay })}
              />
            </>
          )}
        </Group>
        <Group title="Posisi & ukuran">
          <div className="flex items-center justify-between rounded-lg border p-1">
            <Tool label="Rata kiri" action={() => patch({ x: Math.max(0, Math.round(item.width / 2) + 16) })}>
              <AlignLeft />
            </Tool>
            <Tool label="Tengah horizontal" action={() => patch({ x: 180 })}>
              <AlignCenterHorizontal />
            </Tool>
            <Tool label="Rata kanan" action={() => patch({ x: Math.min(360, 360 - Math.round(item.width / 2) - 16) })}>
              <AlignRight />
            </Tool>
            <Tool label="Tengah vertikal" action={() => patch({ y: 320 })}>
              <AlignCenterVertical />
            </Tool>
          </div>
          {!text && !image && !isOrnament && (
            <>
              <Color
                label="Warna"
                value={item.color}
                set={(color) => patch({ color })}
              />
              {item.kind !== 'line' && (
                <>
                  <Slider
                    label="Tebal bingkai"
                    max={12}
                    value={item.strokeWidth ?? 0}
                    set={(strokeWidth) =>
                      patch({
                        strokeWidth,
                        strokeColor: item.strokeColor ?? '#986431',
                      })
                    }
                  />
                  {(item.strokeWidth ?? 0) > 0 && (
                    <Color
                      label="Warna bingkai"
                      value={item.strokeColor ?? '#986431'}
                      set={(strokeColor) => patch({ strokeColor })}
                    />
                  )}
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={!!item.shadow}
                      onChange={(e) => patch({ shadow: e.target.checked })}
                    />
                    Bayangan halus
                  </label>
                </>
              )}
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['x', 'X', 0, 360],
                ['y', 'Y', 0, 640],
                ['width', 'Lebar', 20, 720],
                ['height', 'Tinggi', 8, 1280],
              ] as const
            ).map(([key, label, min, max]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={item[key]}
                  onChange={(e) =>
                    patch({
                      [key]: Math.min(
                        max,
                        Math.max(min, Math.round(Number(e.target.value)))
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <Slider
            label="Rotasi (°)"
            min={-180}
            max={180}
            value={item.angle}
            set={(angle) => patch({ angle })}
          />
          <Slider
            label="Opasitas (%)"
            max={100}
            value={Math.round(item.opacity * 100)}
            set={(v) => patch({ opacity: v / 100 })}
          />
          {(image || item.kind === 'box') && (
            <Slider
              label="Sudut (%)"
              max={50}
              value={item.round}
              set={(round) => patch({ round })}
            />
          )}
        </Group>
      </fieldset>
    </>
  );
}

function Row({
  name,
  selected,
  select,
  locked,
  lock,
  hidden,
  toggle,
  up,
  down,
}: {
  name: string;
  selected?: boolean;
  select?: () => void;
  locked?: boolean;
  lock?: () => void;
  hidden: boolean;
  toggle: () => void;
  up?: () => void;
  down?: () => void;
}) {
  return (
    <div
      className={
        'flex min-w-0 items-center rounded-lg pl-2 ' +
        (selected ? 'bg-primary-100 text-primary' : 'hover:bg-muted')
      }
    >
      <button
        type="button"
        className="min-w-0 flex-1 truncate py-2 text-left"
        title={name}
        onClick={select ?? toggle}
      >
        {name}
      </button>
      {lock && (
        <Tool label={(locked ? 'Buka kunci ' : 'Kunci ') + name} action={lock}>
          {locked ? <Lock /> : <LockOpen />}
        </Tool>
      )}
      <Tool
        label={(hidden ? 'Tampilkan ' : 'Sembunyikan ') + name}
        action={toggle}
      >
        {hidden ? <EyeOff /> : <Eye />}
      </Tool>
      <Tool label={'Naikkan ' + name} action={() => up?.()} disabled={!up}>
        <ArrowUp />
      </Tool>
      <Tool label={'Turunkan ' + name} action={() => down?.()} disabled={!down}>
        <ArrowDown />
      </Tool>
    </div>
  );
}
function shift<T>(list: T[], index: number, delta: number) {
  const copy = [...list];
  copy.splice(index + delta, 0, ...copy.splice(index, 1));
  return copy;
}
export function Stack({
  page,
  selected,
  details,
  pick,
  set,
}: {
  page: Artboard;
  selected?: string;
  details: Details;
  pick: (id: string) => void;
  set: (items: Layer[]) => void;
}) {
  const items = page.layers;
  return (
    <div className="grid min-w-0 gap-1">
      {items
        .map((l, i) => {
          const change = (v: Partial<Layer>) =>
            set(items.map((t) => (t === l ? { ...l, ...v } : t)));
          return (
            <Row
              key={l.id}
              name={
                l.kind === 'text'
                  ? fillText(l.text, details) || 'Teks'
                  : l.kind === 'ornament'
                    ? ornaments[l.ornament ?? 'divider']
                    : {
                        box: 'Kotak',
                        image: 'Gambar',
                        oval: 'Oval',
                        line: 'Garis',
                        arch: 'Lengkung',
                      }[l.kind]
              }
              selected={l.id === selected}
              select={() => pick(l.id)}
              locked={l.locked}
              lock={() => change({ locked: !l.locked })}
              hidden={l.hidden}
              toggle={() => change({ hidden: !l.hidden })}
              up={
                i < items.length - 1 ? () => set(shift(items, i, 1)) : undefined
              }
              down={i > 0 ? () => set(shift(items, i, -1)) : undefined}
            />
          );
        })
        .reverse()}
    </div>
  );
}

export function BodyOptions({
  design,
  update,
  colors,
}: {
  design: Design;
  update: (v: Partial<Design>) => void;
  colors: { primary: string; secondary: string };
}) {
  return (
    <>
      <Group title="Sapaan pembuka">
        <label className="grid gap-1">
          Label atas (opsional)
          <input
            value={design.openingEyebrow ?? ''}
            maxLength={80}
            placeholder="Mis. Taman Jawa"
            onChange={(e) => update({ openingEyebrow: e.target.value })}
          />
        </label>
        <label className="grid gap-1">
          Salam pembuka
          <input
            value={design.openingTitle ?? ''}
            maxLength={120}
            placeholder="Mis. Dengan penuh rasa syukur"
            onChange={(e) => update({ openingTitle: e.target.value })}
          />
        </label>
        <label className="grid gap-1">
          Kalimat pengantar
          <textarea
            rows={3}
            maxLength={400}
            value={design.openingBody ?? ''}
            placeholder="Kosongkan semua bila tidak ingin menampilkan sapaan pembuka."
            onChange={(e) => update({ openingBody: e.target.value })}
          />
        </label>
      </Group>
      <Group title="Gaya isi">
        <Select
          label="Judul"
          items={fonts}
          value={design.heading}
          set={(heading) => update({ heading })}
        />
        <Select
          label="Tampilan acara"
          items={eventStyles}
          value={design.eventsStyle ?? 'cards'}
          set={(eventsStyle) => update({ eventsStyle })}
        />
        <Color
          label="Utama"
          value={design.primary ?? colors.primary}
          set={(primary) => update({ primary })}
        />
        <Color
          label="Aksen"
          value={design.secondary ?? colors.secondary}
          set={(secondary) => update({ secondary })}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => update({ primary: undefined, secondary: undefined })}
        >
          Warna bawaan tema
        </Button>
      </Group>
      <Group title="Urutan bagian">
        <p className="text-muted-foreground">
          Bagian tanpa data akan dilewati.
        </p>
        {design.order.map((key, i) => {
          const hidden = design.hidden.includes(key);
          return (
            <Row
              key={key}
              name={sections[key]}
              hidden={hidden}
              toggle={() =>
                update({
                  hidden: hidden
                    ? design.hidden.filter((v) => v !== key)
                    : [...design.hidden, key],
                })
              }
              up={
                i > 0
                  ? () => update({ order: shift(design.order, i, -1) })
                  : undefined
              }
              down={
                i < design.order.length - 1
                  ? () => update({ order: shift(design.order, i, 1) })
                  : undefined
              }
            />
          );
        })}
      </Group>
    </>
  );
}
