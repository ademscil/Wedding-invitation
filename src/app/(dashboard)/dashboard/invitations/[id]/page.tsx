'use client';

import { Jacket } from '@/components/dashboard/invitation-card';
import { ThemeChooser } from '@/components/dashboard/theme-chooser';
import { preset, readDesign, type Design } from '@/lib/studio';
import dynamic from 'next/dynamic';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Copy,
  Globe,
  GlobeLock,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  PenTool,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { ThemedUploadButton } from '@/components/ui/upload-button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

import { parseVideoUrl } from '@/lib/video';
import { generateSlug } from '@/lib/utils';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { InvitationTabs } from '@/components/dashboard/invitation-tabs';
import {
  parseEvents,
  parseBankAccounts,
  parseGalleryImages,
  parseLoveStory,
  parseSettings,
  coupleNames,
} from '@/lib/invitation-data';
import type {
  BankAccount,
  GalleryImage,
  InvitationEvent,
  LoveStoryEntry,
} from '@/types';

/**
 * The editor writes the same shapes the public templates read. Both sides go
 * through src/lib/invitation-data.ts, which also migrates invitations saved
 * under the older field names.
 */
type EventItem = InvitationEvent;
const Editor = dynamic(
  () => import('@/components/studio/editor').then((m) => m.Editor),
  { ssr: false, loading: () => <p>Menyiapkan kanvas…</p> }
);

/** Stable id for a newly added row, so React keys never collide. */
function newId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}

function CollapsibleSection({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card>
      <button
        type="button"
        className="flex w-full items-center justify-between p-6 text-left"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <h3 className="text-lg font-semibold">{title}</h3>
        {open ? (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        )}
      </button>
      {open && <CardContent className="border-t pt-6">{children}</CardContent>}
    </Card>
  );
}

export default function InvitationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const {
    data: invitation,
    isLoading,
    isError,
    error,
    refetch,
  } = trpc.invitation.getById.useQuery({ id }, { enabled: !!id });
  const { data: templates, isLoading: templatesLoading } =
    trpc.template.list.useQuery();
  const utils = trpc.useUtils();

  const [studio, setStudio] = useState(false);
  const [design, setDesign] = useState<Design>();
  const [confirmClassicOpen, setConfirmClassicOpen] = useState(false);
  const loaded = useRef<string>();
  const submitted = useRef<string>('');
  // Form state
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [slugInput, setSlugInput] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [brideParents, setBrideParents] = useState('');
  const [groomParents, setGroomParents] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [quote, setQuote] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [streamingUrl, setStreamingUrl] = useState('');
  const [bridePhoto, setBridePhoto] = useState('');
  const [groomPhoto, setGroomPhoto] = useState('');
  const [musicUrl, setMusicUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [showInSearch, setShowInSearch] = useState(true);

  /*
   * Everything the form owns, in one value. Comparing this against the
   * snapshot taken at load — and refreshed on every successful save — is what
   * decides whether there is unsaved work, without having to remember to flag
   * each of the twenty-odd fields individually.
   */
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [awaitingSnapshot, setAwaitingSnapshot] = useState(false);

  // Parsed here rather than on save so the owner sees a bad link rejected while
  // they are still looking at the field.
  const parsedVideo = useMemo(() => parseVideoUrl(videoUrl), [videoUrl]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [loveStory, setLoveStory] = useState<LoveStoryEntry[]>([]);

  const formSnapshot = JSON.stringify({
    brideName,
    groomName,
    slugInput,
    selectedTemplateId,
    brideParents,
    groomParents,
    weddingDate,
    quote,
    dressCode,
    streamingUrl,
    bridePhoto,
    groomPhoto,
    musicUrl,
    videoUrl,
    showInSearch,
    events,
    bankAccounts,
    galleryImages,
    loveStory,
    design,
  });

  const isDirty = savedSnapshot !== null && formSnapshot !== savedSnapshot;

  useUnsavedChanges(
    isDirty,
    'Ada perubahan yang belum disimpan. Tinggalkan halaman ini?'
  );

  // Populate form when data loads
  useEffect(() => {
    if (invitation && loaded.current !== invitation.id) {
      loaded.current = invitation.id;
      setStudio(
        new URLSearchParams(window.location.search).get('studio') === '1'
      );
      setDesign(readDesign(invitation.settings));
      setBrideName(invitation.brideName || '');
      setGroomName(invitation.groomName || '');
      setSlugInput(invitation.slug || '');
      setSelectedTemplateId(invitation.templateId || null);
      setBrideParents(invitation.brideParents || '');
      setGroomParents(invitation.groomParents || '');
      setWeddingDate(
        invitation.weddingDate
          ? new Date(invitation.weddingDate).toISOString().split('T')[0]
          : ''
      );
      setQuote(invitation.quote || '');
      setDressCode(invitation.dressCode || '');
      setStreamingUrl(invitation.streamingUrl || '');
      setBridePhoto(invitation.bridePhoto || '');
      setGroomPhoto(invitation.groomPhoto || '');

      setMusicUrl(parseSettings(invitation.settings).musicUrl || '');
      setVideoUrl(parseSettings(invitation.settings).videoUrl || '');
      setShowInSearch(
        parseSettings(invitation.settings).showInSearch !== false
      );
      setEvents(parseEvents(invitation.events));
      setBankAccounts(parseBankAccounts(invitation.bankAccounts));
      setGalleryImages(parseGalleryImages(invitation.galleryImages));
      setLoveStory(parseLoveStory(invitation.loveStory));
      // The snapshot cannot be taken here: this state has not committed yet.
      setAwaitingSnapshot(true);
    }
  }, [invitation]);

  /*
   * Runs on the render after the form has been populated, when formSnapshot
   * finally reflects the loaded values. That becomes the baseline everything
   * is compared against.
   */
  useEffect(() => {
    if (!awaitingSnapshot) return;
    setSavedSnapshot(formSnapshot);
    setAwaitingSnapshot(false);
  }, [awaitingSnapshot, formSnapshot]);

  const updateMutation = trpc.invitation.update.useMutation({
    onSuccess: () => {
      toast.success('Undangan berhasil disimpan');
      // What was just saved is the new baseline, so the page stops warning.
      setSavedSnapshot(submitted.current);
      utils.invitation.list.invalidate();
      utils.invitation.getById.invalidate({ id });
    },
  });

  const statusMutation = trpc.invitation.updateStatus.useMutation({
    onSuccess: () => {
      toast.success('Status undangan diperbarui');
      utils.invitation.list.invalidate();
      utils.user.getQuota.invalidate();
      utils.invitation.getById.invalidate({ id });
    },
    onError: () => {
      toast.error('Gagal mengubah status');
    },
  });

  const save = async (next?: Design) => {
    submitted.current = JSON.stringify({
      ...JSON.parse(formSnapshot),
      design: next,
    });
    await updateMutation.mutateAsync({
      id,
      brideName,
      groomName,
      ...(slugInput.trim() && slugInput.trim() !== invitation?.slug
        ? { slug: slugInput.trim() }
        : {}),
      templateId: selectedTemplateId || undefined,
      brideParents,
      groomParents,
      weddingDate,
      quote,
      dressCode,
      streamingUrl,
      bridePhoto,
      groomPhoto,
      settings: JSON.stringify({
        ...parseSettings(invitation?.settings),
        design: next,
        musicUrl: musicUrl || undefined,
        videoUrl: videoUrl || undefined,
        showInSearch,
      }),
      events: JSON.stringify(events),
      bankAccounts: JSON.stringify(bankAccounts),
      galleryImages: JSON.stringify(galleryImages),
      loveStory: JSON.stringify(loveStory),
    });
  };

  const handleSave = () =>
    save(design).catch((err) => {
      toast.error(err.message || 'Gagal menyimpan undangan');
    });
  const handleTogglePublish = () => {
    if (!invitation) return;
    const newStatus = invitation.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    statusMutation.mutate({ id, status: newStatus });
  };

  const handleCopyLink = async () => {
    if (!invitation) return;
    const url = `${window.location.origin}/${invitation.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link berhasil disalin!');
    } catch {
      toast.error('Gagal menyalin link');
    }
  };

  // Event helpers
  const addEvent = () =>
    setEvents([
      ...events,
      {
        id: newId('event'),
        name: '',
        date: weddingDate,
        startTime: '',
        endTime: undefined,
        venue: '',
        address: '',
        mapUrl: undefined,
      },
    ]);
  const removeEvent = (index: number) =>
    setEvents(events.filter((_, i) => i !== index));
  const updateEvent = (index: number, field: keyof EventItem, value: string) =>
    setEvents(
      events.map((e, i) => (i === index ? { ...e, [field]: value } : e))
    );

  // Bank account helpers
  const addBankAccount = () =>
    setBankAccounts([
      ...bankAccounts,
      { id: newId('bank'), bankName: '', accountHolder: '', accountNumber: '' },
    ]);
  const removeBankAccount = (index: number) =>
    setBankAccounts(bankAccounts.filter((_, i) => i !== index));
  const updateBankAccount = (
    index: number,
    field: keyof BankAccount,
    value: string
  ) =>
    setBankAccounts(
      bankAccounts.map((b, i) => (i === index ? { ...b, [field]: value } : b))
    );

  // Gallery helpers
  const addGalleryImage = () =>
    setGalleryImages([
      ...galleryImages,
      { id: newId('image'), url: '', caption: undefined },
    ]);
  const removeGalleryImage = (index: number) =>
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  const updateGalleryImage = (index: number, value: string) =>
    setGalleryImages(
      galleryImages.map((img, i) =>
        i === index ? { ...img, url: value } : img
      )
    );

  // Love story helpers
  const addLoveStoryEntry = () =>
    setLoveStory([
      ...loveStory,
      {
        id: newId('story'),
        year: '',
        title: '',
        description: '',
        image: undefined,
      },
    ]);
  const removeLoveStoryEntry = (index: number) =>
    setLoveStory(loveStory.filter((_, i) => i !== index));
  const updateLoveStoryEntry = (
    index: number,
    field: keyof LoveStoryEntry,
    value: string
  ) =>
    setLoveStory(
      loveStory.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry
      )
    );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-6 w-40" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  /*
   * A failed request is not the same as a missing invitation. Falling through
   * to "tidak ditemukan" told someone whose connection dropped that their
   * wedding data was gone.
   */
  if (isError) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <ErrorState
          title="Gagal memuat undangan"
          message={error?.message}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="mb-2 text-xl font-semibold">Undangan tidak ditemukan</h2>
        <Button
          variant="outline"
          onClick={() => router.push('/dashboard/invitations')}
        >
          Kembali ke Daftar Undangan
        </Button>
      </div>
    );
  }

  const activeTemplate =
    templates?.find((t) => t.id === selectedTemplateId) ?? invitation.template;
  if (studio) {
    const slug = activeTemplate?.slug ?? '';
    const currentDesign =
      design ??
      preset(
        ['royal-gold', 'modern-dark'].includes(slug)
          ? 'malam'
          : slug.startsWith('floral')
            ? 'mawar'
            : 'taman'
      );
    return (
      <Editor
        initial={currentDesign}
        convertingClassic={!design}
        invitation={{
          ...invitation,
          template:
            templates?.find((t) => t.id === selectedTemplateId) ??
            invitation.template,
          brideName,
          groomName,
          bridePhoto,
          groomPhoto,
          brideParents,
          groomParents,
          dressCode,
          streamingUrl,
          quote,
          weddingDate: weddingDate ? new Date(weddingDate) : null,
          events: JSON.stringify(events),
          bankAccounts: JSON.stringify(bankAccounts),
          galleryImages: JSON.stringify(galleryImages),
          loveStory: JSON.stringify(loveStory),
          settings: JSON.stringify({
            ...parseSettings(invitation.settings),
            musicUrl,
            videoUrl,
          }),
        }}
        onClose={() => {
          setStudio(false);
          if (window.location.search)
            router.replace('/dashboard/invitations/' + id, { scroll: false });
        }}
        onSave={async (next) => {
          await save(next);
          setDesign(next);
        }}
      />
    );
  }
  return (
    <div className="wd-stack">
      {/* Header */}
      <div className="wd-heading">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">
            {invitation.brideName && invitation.groomName
              ? coupleNames(invitation)
              : 'Edit Undangan'}
          </h1>
          <Badge
            variant={
              invitation.status === 'PUBLISHED' ? 'success' : 'secondary'
            }
            className="mt-1"
          >
            {invitation.status}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a
              href={`/${invitation.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="mr-1.5 h-4 w-4" />
              Buka Undangan
            </a>
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyLink}>
            <Copy className="mr-1.5 h-4 w-4" />
            Salin tautan
          </Button>
          <Button
            variant={invitation.status === 'PUBLISHED' ? 'outline' : 'default'}
            size="sm"
            onClick={handleTogglePublish}
            disabled={statusMutation.isLoading}
          >
            {invitation.status === 'PUBLISHED' ? (
              <>
                <GlobeLock className="mr-1.5 h-4 w-4" />
                Batalkan publikasi
              </>
            ) : (
              <>
                <Globe className="mr-1.5 h-4 w-4" />
                Publikasikan
              </>
            )}
          </Button>
        </div>
      </div>

      <InvitationTabs
        invitationId={id}
        active="detail"
        guestCount={invitation._count.guests}
      />
      <div className="wd-detail">
        <aside className="wd-panel wd-cover">
          <div className="wd-cover-art">
            <div className="overflow-hidden rounded-lg shadow-xl">
              <Jacket
                inv={{
                  template: activeTemplate,
                  settings: JSON.stringify({ design }),
                  groomName,
                  brideName,
                  weddingDate: weddingDate ? new Date(weddingDate) : null,
                }}
              />
            </div>
          </div>
          <div className="grid min-w-0 gap-3">
            <h2>Studio desain</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {design
                ? 'Edit sampul, isi, dan penutup.'
                : 'Template klasik aktif. Menyimpan desain kanvas akan mengganti tampilan undangan.'}{' '}
              Perubahan formulir ikut disimpan.
            </p>
            <Button
              disabled={updateMutation.isLoading}
              onClick={() => setStudio(true)}
            >
              <PenTool size={16} />
              Edit di kanvas
            </Button>
            {design && (
              <Button
                type="button"
                variant="outline"
                className="h-auto whitespace-normal py-2.5"
                onClick={() => setConfirmClassicOpen(true)}
              >
                Pakai template klasik
              </Button>
            )}
          </div>
        </aside>
        <div className="space-y-4">
          {/* Privacy */}
          <CollapsibleSection title="Privasi & Pencarian">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={showInSearch}
                onChange={(e) => setShowInSearch(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-input"
              />
              <span className="text-sm">
                <span className="font-medium">
                  Tampilkan di hasil pencarian Google
                </span>
                <span className="mt-1 block text-muted-foreground">
                  Undangan Anda memuat alamat, tanggal, dan nomor rekening.
                  Matikan jika Anda hanya ingin undangan dibuka lewat tautan
                  yang Anda bagikan sendiri. Tautan personal per tamu tidak
                  pernah diindeks.
                </span>
              </span>
            </label>
          </CollapsibleSection>

          {/* Couple Info */}
          <CollapsibleSection title="Data Mempelai" defaultOpen>
            <div className="space-y-4">
              {/* Groom before bride, the order an Indonesian invitation uses. */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nama Mempelai Pria"
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                />
                <Input
                  label="Nama Mempelai Wanita"
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Orang Tua Mempelai Pria"
                  placeholder="Bapak ... & Ibu ..."
                  value={groomParents}
                  onChange={(e) => setGroomParents(e.target.value)}
                />
                <Input
                  label="Orang Tua Mempelai Wanita"
                  placeholder="Bapak ... & Ibu ..."
                  value={brideParents}
                  onChange={(e) => setBrideParents(e.target.value)}
                />
              </div>
              <Input
                label="Tanggal Pernikahan"
                type="date"
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
              />
              <div className="space-y-2 border-t pt-4">
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      label="Slug Tautan Undangan"
                      placeholder="nama-pria-dan-nama-wanita"
                      value={slugInput}
                      onChange={(e) => setSlugInput(e.target.value.toLowerCase())}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 rounded-md"
                    disabled={!groomName.trim() || !brideName.trim()}
                    onClick={() =>
                      setSlugInput(
                        generateSlug(brideName.trim(), groomName.trim()).slice(0, 80).replace(/-+$/, '')
                      )
                    }
                  >
                    Urutkan Pria &amp; Wanita
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Alamat publik: /{slugInput || invitation.slug}. Mengubah slug akan mengganti tautan yang sudah pernah dibagikan.
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Template */}
          <CollapsibleSection title={design ? 'Tema warna isi' : 'Template'}>
            {templatesLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-lg" />
                ))}
              </div>
            ) : templates && templates.length > 0 ? (
              <ThemeChooser
                templates={templates}
                selected={selectedTemplateId}
                choose={(t) => setSelectedTemplateId(t.id)}
              />
            ) : (
              <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                Belum ada template tersedia.
              </p>
            )}
          </CollapsibleSection>

          {/* Quote & Details */}
          <CollapsibleSection title="Kutipan & Detail">
            <div className="space-y-4">
              <Textarea
                label="Kutipan"
                placeholder="Dan di antara tanda-tanda kekuasaan-Nya ialah..."
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Dress Code"
                  placeholder="Contoh: Pastel / Formal"
                  value={dressCode}
                  onChange={(e) => setDressCode(e.target.value)}
                />
                <Input
                  label="Link Live Streaming"
                  placeholder="https://..."
                  value={streamingUrl}
                  onChange={(e) => setStreamingUrl(e.target.value)}
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* Events */}
          <CollapsibleSection title="Acara">
            <div className="space-y-4">
              {events.map((event, index) => (
                <div key={index} className="space-y-3 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Acara {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => removeEvent(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Nama acara (Akad Nikah, Resepsi, dll)"
                    value={event.name}
                    onChange={(e) => updateEvent(index, 'name', e.target.value)}
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Input
                      label="Tanggal"
                      type="date"
                      value={event.date}
                      onChange={(e) =>
                        updateEvent(index, 'date', e.target.value)
                      }
                    />
                    <Input
                      label="Mulai"
                      type="time"
                      value={event.startTime}
                      onChange={(e) =>
                        updateEvent(index, 'startTime', e.target.value)
                      }
                    />
                    <Input
                      label="Selesai"
                      type="time"
                      value={event.endTime ?? ''}
                      onChange={(e) =>
                        updateEvent(index, 'endTime', e.target.value)
                      }
                    />
                  </div>
                  <Input
                    label="Nama tempat"
                    placeholder="Gedung Serbaguna Melati"
                    value={event.venue}
                    onChange={(e) =>
                      updateEvent(index, 'venue', e.target.value)
                    }
                  />
                  <Input
                    label="Alamat lengkap"
                    placeholder="Jl. Mawar No. 1, Jakarta Selatan"
                    value={event.address}
                    onChange={(e) =>
                      updateEvent(index, 'address', e.target.value)
                    }
                  />
                  <Input
                    label="Link Google Maps (opsional)"
                    placeholder="https://maps.google.com/..."
                    value={event.mapUrl ?? ''}
                    onChange={(e) =>
                      updateEvent(index, 'mapUrl', e.target.value)
                    }
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addEvent}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Acara
              </Button>
            </div>
          </CollapsibleSection>

          {/* Bank Accounts */}
          <CollapsibleSection title="Rekening / Amplop Digital">
            <div className="space-y-4">
              {bankAccounts.map((account, index) => (
                <div key={index} className="space-y-3 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Rekening {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => removeBankAccount(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Nama Bank (BCA, Mandiri, dll)"
                    value={account.bankName}
                    onChange={(e) =>
                      updateBankAccount(index, 'bankName', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Nama Pemilik Rekening"
                    value={account.accountHolder}
                    onChange={(e) =>
                      updateBankAccount(index, 'accountHolder', e.target.value)
                    }
                  />
                  <Input
                    placeholder="Nomor Rekening"
                    value={account.accountNumber}
                    onChange={(e) =>
                      updateBankAccount(index, 'accountNumber', e.target.value)
                    }
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addBankAccount}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Rekening
              </Button>
            </div>
          </CollapsibleSection>

          {/* Gallery */}
          <CollapsibleSection title="Galeri Foto">
            <div className="space-y-4">
              {galleryImages.map((image, index) => (
                <div key={image.id} className="space-y-2 rounded-lg border p-3">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="URL gambar"
                      value={image.url}
                      onChange={(e) =>
                        updateGalleryImage(index, e.target.value)
                      }
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => removeGalleryImage(index)}
                      aria-label={`Hapus foto ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input
                    placeholder="Keterangan foto (opsional)"
                    value={image.caption ?? ''}
                    onChange={(e) =>
                      setGalleryImages(
                        galleryImages.map((img, i) =>
                          i === index
                            ? { ...img, caption: e.target.value || undefined }
                            : img
                        )
                      )
                    }
                  />
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addGalleryImage}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah URL Manual
                </Button>
                <ThemedUploadButton
                  label="Upload Foto"
                  endpoint="invitationImage"
                  onClientUploadComplete={(res) => {
                    const uploaded = res.map((file) => ({
                      id: newId('image'),
                      url: file.url,
                      caption: undefined,
                    }));
                    setGalleryImages([...galleryImages, ...uploaded]);
                    toast.success('Foto berhasil diunggah');
                  }}
                  onUploadError={(error) => {
                    toast.error(`Upload gagal: ${error.message}`);
                  }}
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* Photo & Music */}
          <CollapsibleSection title="Foto & Musik">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Foto Mempelai Pria
                  </label>
                  {groomPhoto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={groomPhoto}
                      alt="Foto mempelai pria"
                      className="h-32 w-32 rounded-lg object-cover"
                    />
                  )}
                  <ThemedUploadButton
                    label="Upload Foto"
                    endpoint="invitationImage"
                    onClientUploadComplete={(res) => {
                      setGroomPhoto(res[0]?.url ?? '');
                      toast.success('Foto berhasil diunggah');
                    }}
                    onUploadError={(error) => {
                      toast.error(`Upload gagal: ${error.message}`);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Foto Mempelai Wanita
                  </label>
                  {bridePhoto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={bridePhoto}
                      alt="Foto mempelai wanita"
                      className="h-32 w-32 rounded-lg object-cover"
                    />
                  )}
                  <ThemedUploadButton
                    label="Upload Foto"
                    endpoint="invitationImage"
                    onClientUploadComplete={(res) => {
                      setBridePhoto(res[0]?.url ?? '');
                      toast.success('Foto berhasil diunggah');
                    }}
                    onUploadError={(error) => {
                      toast.error(`Upload gagal: ${error.message}`);
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Musik Latar</label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input
                    placeholder="URL musik (mp3)"
                    value={musicUrl}
                    onChange={(e) => setMusicUrl(e.target.value)}
                    className="min-w-0 flex-1"
                  />
                  <ThemedUploadButton
                    label="Upload Musik"
                    endpoint="invitationMusic"
                    onClientUploadComplete={(res) => {
                      setMusicUrl(res[0]?.url ?? '');
                      toast.success('Musik berhasil diunggah');
                    }}
                    onUploadError={(error) => {
                      toast.error(`Upload gagal: ${error.message}`);
                    }}
                  />
                </div>
                {musicUrl && (
                  <audio controls src={musicUrl} className="mt-2 w-full">
                    <track kind="captions" />
                  </audio>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="video-url">
                  Video Prewedding
                </label>
                <Input
                  id="video-url"
                  placeholder="https://youtu.be/... atau https://vimeo.com/..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
                {videoUrl.trim() !== '' && !parsedVideo && (
                  <p className="text-sm text-destructive">
                    Tautan tidak dikenali. Gunakan tautan YouTube atau Vimeo.
                  </p>
                )}
                {parsedVideo && (
                  <div className="mt-2 aspect-video w-full overflow-hidden rounded-lg border">
                    <iframe
                      className="h-full w-full"
                      src={parsedVideo.embedUrl}
                      title="Pratinjau video prewedding"
                      allow="encrypted-media; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Video ditampilkan setelah galeri. Tamu menekan tombol putar
                  terlebih dahulu, jadi video tidak menghabiskan kuota mereka.
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Love Story */}
          <CollapsibleSection title="Love Story">
            <div className="space-y-4">
              {loveStory.map((entry, index) => (
                <div key={index} className="space-y-3 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Cerita {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => removeLoveStoryEntry(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      placeholder="Tahun"
                      value={entry.year}
                      onChange={(e) =>
                        updateLoveStoryEntry(index, 'year', e.target.value)
                      }
                    />
                    <Input
                      placeholder="Judul"
                      value={entry.title}
                      onChange={(e) =>
                        updateLoveStoryEntry(index, 'title', e.target.value)
                      }
                    />
                  </div>
                  <Textarea
                    placeholder="Ceritakan kisah cinta kalian..."
                    value={entry.description}
                    onChange={(e) =>
                      updateLoveStoryEntry(index, 'description', e.target.value)
                    }
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addLoveStoryEntry}
              >
                <Plus className="mr-2 h-4 w-4" />
                Tambah Cerita
              </Button>
            </div>
          </CollapsibleSection>
        </div>
      </div>
      {/* Save Button */}
      <div className="sticky bottom-3 z-10 ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 rounded-2xl bg-white/95 p-2 shadow-lg backdrop-blur">
        {/*
         * Says out loud that there is work in progress. The guard alone is
         * invisible until you try to leave, by which point a prompt out of
         * nowhere is startling rather than helpful.
         */}
        {isDirty && !updateMutation.isLoading && (
          <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm dark:bg-amber-900/40 dark:text-amber-100">
            Belum disimpan
          </span>
        )}
        <Button
          size="lg"
          onClick={handleSave}
          disabled={updateMutation.isLoading || !isDirty}
          className="shadow-lg"
        >
          {updateMutation.isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {isDirty ? 'Simpan Perubahan' : 'Tersimpan'}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmClassicOpen}
        onOpenChange={setConfirmClassicOpen}
        title="Pakai template klasik?"
        description="Desain kanvas akan dilepas saat perubahan disimpan, dan undangan kembali memakai template klasik."
        confirmLabel="Ya, pakai klasik"
        onConfirm={() => {
          setDesign(undefined);
          setConfirmClassicOpen(false);
        }}
      />
    </div>
  );
}
