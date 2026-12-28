'use client';
import { useState, useEffect, useRef } from 'react';
import {
  Download,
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
  X,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getTemplateTheme } from '@/templates/registry';
import type { TemplateProps } from '@/templates/types';
import {
  collectionKeys,
  collections,
  designSchema,
  layer,
  preset,
  stock,
  MAX_LAYERS,
  type Details,
  type Design,
  type Artboard,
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
type Page = keyof typeof pages;
function uid() {
  return 'el-' + Math.random().toString(36).slice(2);
}
export function Editor({
  initial,
  convertingClassic,
  invitation,
  onClose,
  onSave,
  demo,
}: Props) {
  const [section, setSection] = useState<Page>('cover');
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
  const theme = getTemplateTheme(
    invitation.template?.componentName || 'elegant'
  );
  const key = section === 'closing' ? 'closing' : 'cover';
  const page = design[key];
  const item =
    section === 'body' ? undefined : page.layers.find((t) => t.id === selected);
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
    update({ [key]: { ...page, ...v } }, transient);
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
      toast.error('Maksimal 24 elemen per kanvas');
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
    if (
      !saving &&
      (!dirty ||
        window.confirm(
          'Keluar dan buang perubahan studio yang belum disimpan?'
        ))
    )
      onClose();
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
        if (preview) setPreview(false);
        else if (play) setPlay(false);
        else if (item) select();
        else close();
        return;
      }
      if (
        preview ||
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
  const body = section === 'body';
  return (
    <div className="studio">
      <header
        ref={(node) => {
          if (node) node.inert = preview;
        }}
        className="flex min-w-0 items-center gap-1 border-b bg-white px-2 py-3 sm:gap-3 sm:px-5"
      >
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
      <div
        ref={(node) => {
          if (node) node.inert = preview;
        }}
        className="studio-layout"
      >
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
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      ['text', 'Teks', Type],
                      ['box', 'Kotak', Square],
                      ['oval', 'Oval', Circle],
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
                                width: 108,
                                height: kind === 'line' ? 14 : 108,
                                motion: 'fade',
                              }
                        )
                      }
                      className="flex flex-col items-center gap-1 rounded-lg border py-2 hover:bg-primary-50"
                    >
                      <Icon size={18} />
                      {name}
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
          <nav className="flex items-center justify-center gap-1 bg-white p-2 shadow-sm">
            {(Object.keys(pages) as Page[]).map((k) => (
              <Button
                key={k}
                variant={section === k ? 'secondary' : 'ghost'}
                size="sm"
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
                  edit={play ? undefined : { selected, select, change }}
                >
                  {key === 'cover' && (
                    <OpenButton design={design} guestName={guestName} />
                  )}
                </Board>
              )}
            </div>
          </div>
          <footer className="flex items-center justify-center gap-2 border-t bg-white p-2">
            {!body && (
              <>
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
                Pengaturan {pages[key]}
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
                />
              ) : (
                <BoardOptions
                  page={page}
                  patch={patch}
                  design={design}
                  update={update}
                  cover={key === 'cover'}
                  upload={!demo}
                />
              )}
            </>
          )}
        </aside>
      </div>
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau undangan"
          className="absolute inset-0 z-[70] overflow-auto bg-[#1b2725]"
        >
          <Button
            autoFocus
            onClick={() => setPreview(false)}
            variant="outline"
            size="sm"
            className="fixed right-2 top-2 z-50 gap-1"
          >
            <X size={16} />
            Tutup pratinjau
          </Button>
          <div
            className="mx-auto max-w-[460px]"
            style={{ background: design.cover.background }}
          >
            <StudioInvitation {...view} />
          </div>
        </div>
      )}
    </div>
  );
}
