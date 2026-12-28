'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Download,
  Upload,
  ArrowLeft,
  Undo2,
  Redo2,
  Play,
  Pause,
  Eye,
  Save,
  Type,
  Circle,
  Square,
  Minus,
  Plus,
  Layers,
  SlidersHorizontal,
  Palette,
  Sparkles,
  Grid3X3,
  FilePlus2,
  X,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { getTemplateTheme } from '@/templates/registry';
import type { TemplateProps } from '@/templates/types';
import {
  collectionKeys,
  collections,
  designSchema,
  ornaments,
  ornamentKeys,
  layer,
  preset,
  stock,
  MAX_LAYERS,
  MAX_EXTRA_PAGES,
  type Details,
  type Design,
  type Artboard,
  type ExtraPage,
  type Layer,
} from '@/lib/studio';
import { exportPoster } from './export';
import { Board } from './artboard';
import { OpenButton, StudioBody, StudioInvitation } from './invitation';
import {
  Tool,
  Group,
  ImagePicker,
  BoardOptions,
  LayerOptions,
  Stack,
  BodyOptions,
} from './controls';
import './editor.css';

type Props = {
  initial: Design;
  convertingClassic?: boolean;
  invitation: TemplateProps['invitation'];
  onClose: () => void;
  onSave: (design: Design, details: Details) => Promise<void>;
  demo?: boolean;
};
const pages = { cover: 'Sampul', body: 'Isi', closing: 'Penutup' };
type SectionId = 'cover' | 'body' | 'closing' | `extra:${string}`;
function uid() {
  return 'el-' + Math.random().toString(36).slice(2);
}
function ArchIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5 21V11a7 7 0 0 1 14 0v10H5Z" />
    </svg>
  );
}
export function Editor({
  initial,
  convertingClassic,
  invitation,
  onClose,
  onSave,
  demo,
}: Props) {
  const [section, setSection] = useState<SectionId>('cover');
  const [panel, setPanel] = useState<'tools' | 'props'>('tools');
  const [design, setDesign] = useState(initial);
  const [selected, setSelected] = useState<string>();
  const [guestName, setGuestName] = useState('Dian & Keluarga');
  const [details, setDetails] = useState<Details>({
    groomName: invitation.groomName,
    brideName: invitation.brideName,
    weddingDate: invitation.weddingDate?.toISOString().slice(0, 10) ?? null,
  });
  const [play, setPlay] = useState(false);
  const [preview, setPreview] = useState(false);
  const [guides, setGuides] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [baseline, setBaseline] = useState(JSON.stringify([initial, details]));
  const dirty = baseline !== JSON.stringify([design, details]);
  const history = useRef({
    past: [] as Design[],
    future: [] as Design[],
    last: initial,
  });
  const board = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const theme = getTemplateTheme(
    invitation.template?.componentName || 'elegant'
  );
  const extraPages = design.extraPages ?? [];
  const activeExtraId = section.startsWith('extra:') ? section.slice(6) : undefined;
  const activeExtra = activeExtraId
    ? extraPages.find((p) => p.id === activeExtraId)
    : undefined;
  const isClosing = section === 'closing';
  const key = isClosing ? 'closing' : 'cover';
  const page: Artboard = activeExtra ?? design[key];
  const body = section === 'body';
  const item =
    body ? undefined : page.layers.find((t) => t.id === selected);
  const sample = { ...details, guestName };
  const view = {
    design,
    theme,
    isPreview: true,
    guestName,
    invitation: {
      ...invitation,
      ...details,
      weddingDate: details.weddingDate ? new Date(details.weddingDate) : null,
    },
  };
  function update(part: Partial<Design>, transient = false) {
    const next = { ...design, ...part };
    const h = history.current;
    if (!transient && JSON.stringify(next) !== JSON.stringify(h.last)) {
      h.past = [...h.past.slice(-59), h.last];
      h.future = [];
      h.last = next;
    }
    setDesign(next);
  }
  function travel(redo = false) {
    const h = history.current;
    const stack = redo ? h.future : h.past;
    const target = stack.pop();
    if (!target) return;
    (redo ? h.past : h.future).push(h.last);
    h.last = target;
    setDesign(target);
    setPlay(false);
  }
  function patch(v: Partial<Artboard>, transient = false) {
    if (activeExtra) {
      update(
        {
          extraPages: extraPages.map((p) =>
            p.id === activeExtra.id ? { ...p, ...v } : p
          ),
        },
        transient
      );
      return;
    }
    update({ [key]: { ...page, ...v } }, transient);
  }
  function addExtraPage() {
    if (extraPages.length >= MAX_EXTRA_PAGES) {
      toast.error(`Maksimal ${MAX_EXTRA_PAGES} halaman kanvas tambahan`);
      return;
    }
    const id = 'pg-' + Math.random().toString(36).slice(2, 8);
    const col = collections[design.collection];
    const nextPage: ExtraPage = {
      id,
      title: `Halaman ${extraPages.length + 1}`,
      background: col.paper,
      src: stock(design.collection),
      shade: 0.08,
      effect: 'none',
      layers: [
        layer(uid(), {
          text: 'Judul Halaman Baru',
          y: 220,
          size: 32,
          height: 60,
          color: col.ink,
          font: 'serif',
        }),
        layer(uid(), {
          text: 'Tambahkan kisah, doa, atau informasi khusus di sini.',
          y: 300,
          size: 14,
          height: 70,
          width: 280,
          color: col.ink,
          font: 'sans',
          delay: 0.2,
        }),
      ],
    };
    update({ extraPages: [...extraPages, nextPage] });
    setSection(`extra:${id}`);
    setSelected(undefined);
    setPanel('tools');
    setPlay(false);
  }
  function deleteExtraPage(id: string) {
    update({ extraPages: extraPages.filter((p) => p.id !== id) });
    setSection('body');
    setSelected(undefined);
  }
  function copyToOtherPage() {
    if (!item || body || activeExtra) return;
    const targetKey = isClosing ? 'cover' : 'closing';
    const targetPage = design[targetKey];
    if (targetPage.layers.length >= MAX_LAYERS) {
      toast.error(`Maksimal ${MAX_LAYERS} elemen per kanvas`);
      return;
    }
    const copied: Layer = { ...item, id: uid(), locked: false, hidden: false };
    update({
      [targetKey]: { ...targetPage, layers: [...targetPage.layers, copied] },
    });
    toast.success(
      `Elemen disalin ke ${targetKey === 'cover' ? 'Sampul' : 'Penutup'}`
    );
  }
  function exportJsonTemplate() {
    const parsed = designSchema.safeParse(design);
    if (!parsed.success) {
      toast.error('Desain belum valid untuk diekspor');
      return;
    }
    const blob = new Blob([JSON.stringify(parsed.data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wedinvite-${design.collection}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Templat JSON diunduh');
  }
  function importJsonTemplate(file?: File) {
    if (!file) return;
    if (file.size > 150_000) {
      toast.error('Ukuran file JSON maksimal 150 KB');
      return;
    }
    file
      .text()
      .then((text) => {
        const parsed = designSchema.safeParse(JSON.parse(text));
        if (!parsed.success) {
          toast.error('Format JSON desain tidak valid');
          return;
        }
        update(parsed.data);
        setSelected(undefined);
        setSection('cover');
        setPlay(false);
        toast.success('Templat JSON berhasil dimuat');
      })
      .catch(() => {
        toast.error('File JSON gagal dibaca');
      });
  }
  function change(l: Layer, transient = false) {
    patch(
      { layers: page.layers.map((t) => (t.id === l.id ? l : t)) },
      transient
    );
  }
  function select(id?: string) {
    setSelected(id);
    setPanel('props');
    if (id !== selected) side.current?.scrollTo(0, 0);
  }
  function add(part: Partial<Layer>) {
    if (page.layers.length >= MAX_LAYERS) {
      toast.error(`Maksimal ${MAX_LAYERS} elemen per kanvas`);
      return;
    }
    const l = layer(uid(), {
      color: collections[design.collection].ink,
      ...part,
    });
    patch({ layers: [...page.layers, l] });
    select(l.id);
    setPlay(false);
  }
  function remove() {
    if (!item || item.locked) return;
    patch({ layers: page.layers.filter((l) => l.id !== item.id) });
    select();
  }
  function duplicate() {
    if (item)
      add({
        ...item,
        id: uid(),
        locked: false,
        hidden: false,
        y: Math.min(640, item.y + 22),
      });
  }
  function close() {
    if (saving) return;
    if (!dirty) {
      onClose();
      return;
    }
    setConfirmExit(true);
  }
  async function save() {
    const parsed = designSchema.safeParse(design);
    if (!parsed.success) {
      toast.error(
        !design.button.trim()
          ? 'Isi teks tombol pembuka'
          : 'Periksa ukuran desain dan gambar'
      );
      return;
    }
    setSaving(true);
    try {
      await onSave(parsed.data, details);
      setBaseline(JSON.stringify([design, details]));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Desain gagal disimpan');
    } finally {
      setSaving(false);
    }
  }
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (confirmExit) setConfirmExit(false);
        else if (preview) setPreview(false);
        else if (play) setPlay(false);
        else if (item) select();
        else close();
        return;
      }
      if (
        preview ||
        confirmExit ||
        saving ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
        return;
      const key = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (!['s', 'z', 'y', 'd'].includes(key)) return;
        e.preventDefault();
        if (key === 's') void save();
        else if (key === 'd') duplicate();
        else travel(key === 'y' || e.shiftKey);
        return;
      }
      if (!item || item.locked || play) return;
      if (key === 'delete' || key === 'backspace') {
        e.preventDefault();
        remove();
      }
      if (!key.startsWith('arrow')) return;
      e.preventDefault();
      const n = e.shiftKey ? 10 : 1;
      change({
        ...item,
        x: Math.min(
          360,
          Math.max(
            0,
            item.x + (key === 'arrowright' ? n : key === 'arrowleft' ? -n : 0)
          )
        ),
        y: Math.min(
          640,
          Math.max(
            0,
            item.y + (key === 'arrowdown' ? n : key === 'arrowup' ? -n : 0)
          )
        ),
      });
    }
    function leave(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    }
    window.addEventListener('keydown', keys);
    window.addEventListener('beforeunload', leave);
    return () => {
      window.removeEventListener('keydown', keys);
      window.removeEventListener('beforeunload', leave);
    };
  });
  const h = history.current;
  const currentTitle = activeExtra ? activeExtra.title : pages[key];
  return (
    <div className="studio">
      <header className="flex min-w-0 items-center gap-1 border-b bg-white px-2 py-3 sm:gap-3 sm:px-5">
        <Tool label="Keluar studio" action={close}>
          <ArrowLeft />
        </Tool>
        <div className="mr-auto min-w-0">
          <strong className="block truncate font-display text-base text-primary sm:text-xl">
            {details.groomName} &amp; {details.brideName}
          </strong>
          <span className="block truncate text-[11px] text-muted-foreground">
            {dirty ? 'Belum disimpan' : demo ? 'Studio demo' : 'Studio desain'}
          </span>
        </div>
        <Tool
          label="Urungkan"
          action={() => travel()}
          disabled={!h.past.length}
        >
          <Undo2 />
        </Tool>
        <Tool
          label="Ulangi"
          action={() => travel(true)}
          disabled={!h.future.length}
        >
          <Redo2 />
        </Tool>
        <Button
          size="sm"
          variant="outline"
          aria-label="Pratinjau"
          onClick={() => setPreview(true)}
          className="gap-2 px-2 sm:px-4"
        >
          <Eye size={16} />
          <span className="hidden sm:inline">Pratinjau</span>
        </Button>
        <Button
          size="sm"
          onClick={save}
          disabled={saving}
          className="gap-2 px-2 sm:px-4"
        >
          <Save size={16} />
          {saving ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </header>
      <div className="studio-layout">
        <aside
          className={
            'studio-panel border-r ' + (panel === 'tools' ? 'current' : '')
          }
        >
          <Group title="Koleksi desain">
            {convertingClassic && (
              <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                Template klasik masih aktif. Jika disimpan, desain kanvas ini
                akan menggantikan tampilan undangan.
              </p>
            )}
            <div className="grid grid-cols-3 gap-2">
              {collectionKeys.map((k) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={design.collection === k}
                  onClick={() => {
                    update(preset(k));
                    setSelected(undefined);
                    setSection('cover');
                    setPlay(false);
                  }}
                  className="grid gap-2 text-[11px] font-medium"
                >
                  <span
                    style={{ backgroundImage: 'url(' + stock(k) + ')' }}
                    className={
                      'relative aspect-[2/3] w-full rounded-lg bg-cover ' +
                      (design.collection === k
                        ? 'ring-2 ring-primary ring-offset-2'
                        : '')
                    }
                  >
                    {design.collection === k && (
                      <Check
                        className="absolute bottom-1 right-1 rounded-full bg-primary p-1 text-white"
                        size={20}
                      />
                    )}
                  </span>
                  {collections[k].label}
                </button>
              ))}
            </div>
            <p className="text-muted-foreground">
              Memilih koleksi akan mengganti seluruh desain. Gunakan Urungkan
              untuk kembali.
            </p>
          </Group>
          {!body && (
            <>
              <Group title="Tambah elemen">
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      ['text', 'Teks', Type],
                      ['box', 'Kotak', Square],
                      ['oval', 'Oval', Circle],
                      ['arch', 'Lengkung', ArchIcon],
                      ['line', 'Garis', Minus],
                    ] as const
                  ).map(([kind, name, Icon]) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() =>
                        add(
                          kind === 'text'
                            ? {}
                            : {
                                kind,
                                width: kind === 'arch' ? 140 : 108,
                                height:
                                  kind === 'line'
                                    ? 14
                                    : kind === 'arch'
                                      ? 210
                                      : 108,
                                motion: 'fade',
                              }
                        )
                      }
                      className="flex flex-col items-center gap-1 rounded-lg border py-2 text-[10px] hover:bg-primary-50"
                    >
                      <Icon size={16} />
                      {name}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {ornamentKeys.map((orn) => (
                    <button
                      key={orn}
                      type="button"
                      onClick={() =>
                        add({
                          kind: 'ornament',
                          ornament: orn,
                          width: orn === 'divider' ? 200 : orn === 'arch-frame' ? 200 : 96,
                          height:
                            orn === 'divider'
                              ? 32
                              : orn === 'arch-frame'
                                ? 300
                                : orn === 'floral-sprig'
                                  ? 64
                                  : 96,
                          strokeWidth: 1.6,
                          motion: 'fade',
                        })
                      }
                      className="flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] hover:bg-primary-50"
                    >
                      <Sparkles size={12} className="shrink-0 text-primary" />
                      <span className="truncate">{ornaments[orn]}</span>
                    </button>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2"
                  onClick={() =>
                    add({
                      kind: 'image',
                      src: '/studio/kupu.webp',
                      motion: 'float',
                      width: 80,
                      height: 80,
                      duration: 2,
                    })
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" src="/studio/kupu.webp" width={26} />
                  Kupu-kupu WebP
                </Button>
                <ImagePicker
                  upload={!demo}
                  onPick={(src) =>
                    add({
                      kind: 'image',
                      src,
                      width: 180,
                      height: 180,
                      motion: 'float',
                      duration: 2,
                    })
                  }
                />
              </Group>
              <Group title={'Lapisan · ' + page.layers.length}>
                <Stack
                  page={page}
                  set={(layers) => patch({ layers })}
                  details={sample}
                  pick={select}
                  selected={selected}
                />
              </Group>
            </>
          )}
          <Group title="Data pratinjau">
            {demo && (
              <>
                {(['groomName', 'brideName'] as const).map((k, i) => (
                  <Input
                    key={k}
                    label={i ? 'Mempelai wanita' : 'Mempelai pria'}
                    maxLength={120}
                    value={details[k]}
                    onChange={(e) =>
                      setDetails({ ...details, [k]: e.target.value })
                    }
                  />
                ))}
                <Input
                  label="Tanggal"
                  type="date"
                  value={
                    details.weddingDate
                      ? new Date(details.weddingDate).toISOString().slice(0, 10)
                      : ''
                  }
                  onChange={(e) =>
                    setDetails({ ...details, weddingDate: e.target.value })
                  }
                />
              </>
            )}
            <Input
              label="Contoh nama tamu"
              maxLength={100}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
            {demo && (
              <p>
                Simpan di browser ini, lalu pilih draf studio saat membuat
                undangan di dasbor.
              </p>
            )}
          </Group>
        </aside>
        <main className="studio-work">
          <nav className="flex items-center justify-center gap-1 overflow-x-auto bg-white p-2 shadow-sm">
            {(['cover', 'body'] as const).map((k) => (
              <Button
                key={k}
                variant={section === k ? 'secondary' : 'ghost'}
                size="sm"
                className="shrink-0"
                onClick={() => {
                  setSection(k);
                  setSelected(undefined);
                  setPanel(k === 'body' ? 'props' : 'tools');
                  setPlay(false);
                  setZoom(100);
                }}
              >
                {pages[k]}
              </Button>
            ))}
            {extraPages.map((ep) => (
              <Button
                key={ep.id}
                variant={section === `extra:${ep.id}` ? 'secondary' : 'ghost'}
                size="sm"
                className="max-w-[130px] shrink-0 truncate"
                onClick={() => {
                  setSection(`extra:${ep.id}`);
                  setSelected(undefined);
                  setPanel('tools');
                  setPlay(false);
                  setZoom(100);
                }}
              >
                {ep.title}
              </Button>
            ))}
            <Button
              variant={section === 'closing' ? 'secondary' : 'ghost'}
              size="sm"
              className="shrink-0"
              onClick={() => {
                setSection('closing');
                setSelected(undefined);
                setPanel('tools');
                setPlay(false);
                setZoom(100);
              }}
            >
              {pages.closing}
            </Button>
            {extraPages.length < MAX_EXTRA_PAGES && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 gap-1"
                onClick={addExtraPage}
                title="Tambah halaman kanvas tambahan"
              >
                <FilePlus2 size={14} />
                <span className="hidden sm:inline">Halaman</span>
              </Button>
            )}
          </nav>
          <div className="studio-scroll">
            <div
              ref={board}
              className="studio-page"
              style={{
                width: body
                  ? 'min(94%,420px)'
                  : 'calc(min(90cqw, 51cqh) * ' + zoom / 100 + ')',
                marginBlock: body ? '0' : 'auto',
              }}
            >
              {body ? (
                <StudioBody {...view} />
              ) : (
                <Board
                  page={page}
                  details={sample}
                  play={play}
                  showGuides={guides && !play}
                  edit={play ? undefined : { selected, select, change }}
                >
                  {section === 'cover' && (
                    <OpenButton design={design} guestName={guestName} />
                  )}
                </Board>
              )}
            </div>
          </div>
          <footer className="flex flex-wrap items-center justify-center gap-1.5 border-t bg-white p-2 sm:gap-2">
            {!body && (
              <>
                <Tool
                  label="Garis bantu grid 3×3"
                  active={guides}
                  action={() => setGuides((g) => !g)}
                >
                  <Grid3X3 />
                </Tool>
                <Tool
                  label="Unduh poster PNG"
                  action={() => {
                    if (board.current)
                      exportPoster(board.current, page).catch(() =>
                        toast.error(
                          'Gagal ekspor. Pastikan semua gambar dapat dimuat dan mengizinkan ekspor lintas situs.'
                        )
                      );
                  }}
                >
                  <Download />
                </Tool>
                <Tool
                  label="Perkecil"
                  action={() => setZoom(Math.max(50, zoom - 25))}
                  disabled={zoom <= 50}
                >
                  <Minus />
                </Tool>
                <button
                  type="button"
                  className="w-10 text-xs tabular-nums"
                  onClick={() => setZoom(100)}
                >
                  {zoom}%
                </button>
                <Tool
                  label="Perbesar"
                  action={() => setZoom(Math.min(250, zoom + 25))}
                  disabled={zoom >= 250}
                >
                  <Plus />
                </Tool>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setPlay(!play)}
                >
                  {play ? <Pause size={14} /> : <Play size={14} />}
                  {play ? 'Edit lagi' : 'Putar animasi'}
                </Button>
              </>
            )}
            {body && (
              <span className="text-xs">
                Pratinjau isi · Formulir dinonaktifkan
              </span>
            )}
            <div className="flex items-center gap-1 border-l pl-2">
              <Tool label="Ekspor templat JSON" action={exportJsonTemplate}>
                <Download />
              </Tool>
              <Tool
                label="Impor templat JSON"
                action={() => importInput.current?.click()}
              >
                <Upload />
              </Tool>
              <input
                ref={importInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  importJsonTemplate(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          </footer>
        </main>
        <nav className="studio-mobile">
          <Button
            variant={panel === 'tools' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setPanel('tools')}
          >
            <Layers size={16} className="mr-2" />
            Desain & lapisan
          </Button>
          <Button
            variant={panel === 'props' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setPanel('props')}
          >
            <SlidersHorizontal size={16} className="mr-2" />
            Properti
          </Button>
        </nav>
        <aside
          ref={side}
          className={
            'studio-panel border-l ' + (panel === 'props' ? 'current' : '')
          }
        >
          {body ? (
            <BodyOptions
              design={design}
              update={update}
              colors={theme.colors}
            />
          ) : (
            <>
              <button
                type="button"
                className="flex w-full items-center gap-2 border-b p-4 text-left font-semibold text-primary"
                onClick={() => select()}
              >
                <Palette size={16} />
                Pengaturan {currentTitle}
                {item && <X className="ml-auto" size={16} />}
              </button>
              {item ? (
                <LayerOptions
                  key={item.id}
                  item={item}
                  patch={(v) => change({ ...item, ...v })}
                  duplicate={duplicate}
                  remove={remove}
                  upload={!demo}
                  copyLabel={
                    activeExtra
                      ? undefined
                      : isClosing
                        ? 'Salin ke Sampul'
                        : 'Salin ke Penutup'
                  }
                  onCopyToOtherPage={activeExtra ? undefined : copyToOtherPage}
                />
              ) : (
                <BoardOptions
                  page={page}
                  patch={patch}
                  design={design}
                  update={update}
                  cover={section === 'cover'}
                  upload={!demo}
                  extraTitle={activeExtra?.title}
                  onExtraTitleChange={
                    activeExtra
                      ? (title) =>
                          update({
                            extraPages: extraPages.map((p) =>
                              p.id === activeExtra.id ? { ...p, title } : p
                            ),
                          })
                      : undefined
                  }
                  onDeleteExtra={
                    activeExtra
                      ? () => deleteExtraPage(activeExtra.id)
                      : undefined
                  }
                />
              )}
            </>
          )}
        </aside>
      </div>
      <ModalDialog
        open={preview}
        onOpenChange={setPreview}
        title="Pratinjau undangan"
        hideHeader
        tone="dark"
        maxWidthClass="max-w-[490px]"
        className="p-0"
      >
        <div
          className="mx-auto max-w-[460px]"
          style={{ background: design.cover.background }}
        >
          <StudioInvitation {...view} />
        </div>
      </ModalDialog>
      <ConfirmDialog
        open={confirmExit}
        onOpenChange={setConfirmExit}
        title="Keluar tanpa menyimpan?"
        description="Perubahan studio yang belum disimpan akan hilang. Anda yakin ingin keluar?"
        confirmLabel="Buang & keluar"
        cancelLabel="Tetap mengedit"
        onConfirm={() => {
          setConfirmExit(false);
          onClose();
        }}
      />
    </div>
  );
}
