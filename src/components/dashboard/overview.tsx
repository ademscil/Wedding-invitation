'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '@/server/root';
import {
  CalendarDays,
  ChevronDown,
  Copy,
  Eye,
  Check,
  Plus,
  PenTool,
  ArrowUpRight,
  UsersRound,
  CalendarCheck2,
  ScanLine,
  Settings2,
  ChevronRight,
  MessageCircleHeart,
  ChartNoAxesColumn,
  LockKeyhole,
} from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc/client';
import { coupleNames } from '@/lib/invitation-data';
import { collections, readDesign } from '@/lib/studio';
import { Button } from '@/components/ui/button';

export type Project =
  inferRouterOutputs<AppRouter>['invitation']['list'][number];
export const projectName = (inv: Project) =>
  coupleNames(inv) || 'Undangan baru';
export const projectPath = (inv: Project) => '/dashboard/invitations/' + inv.id;
export const studioPath = (inv: Project) => projectPath(inv) + '?studio=1';
export const projectDesign = (inv: Project) => {
  const design = readDesign(inv.settings);
  return design
    ? collections[design.collection].label
    : inv.template?.name || 'Elegant Classic';
};
export const states = {
  PUBLISHED: 'Terbit',
  DRAFT: 'Draf',
  ARCHIVED: 'Arsip',
  EXPIRED: 'Berakhir',
};
export function stateOf(inv: Project): keyof typeof states {
  if (
    inv.status === 'PUBLISHED' &&
    inv.expiresAt &&
    new Date(inv.expiresAt).getTime() <= Date.now()
  )
    return 'EXPIRED';
  return Object.hasOwn(states, inv.status)
    ? (inv.status as keyof typeof states)
    : 'DRAFT';
}
export function Status({ inv }: { inv: Project }) {
  const state = stateOf(inv);
  return (
    <span className="wd-state" data-status={state}>
      {states[state]}
    </span>
  );
}
export function CreateLink() {
  return (
    <Button asChild className="h-11 shrink-0 gap-2 rounded-full px-5">
      <Link href="/dashboard/invitations/new">
        <Plus size={17} />
        Buat undangan
      </Link>
    </Button>
  );
}

export function ProjectPicker({
  projects,
  current,
  onChange,
}: {
  projects: Project[];
  current: Project;
  onChange: (id: string) => void;
}) {
  if (projects.length < 2) return null;
  return (
    <label className="relative inline-flex min-w-0 max-w-full items-center gap-3 rounded-full border bg-white px-4 py-2 text-sm">
      <select
        aria-label="Pilih undangan"
        className="max-w-full appearance-none truncate bg-transparent pr-8 sm:max-w-72"
        value={current.id}
        onChange={(e) => onChange(e.target.value)}
      >
        {projects.map((inv) => (
          <option key={inv.id} value={inv.id}>
            {projectName(inv)} · /{inv.slug}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4" size={16} />
    </label>
  );
}

export function ShareControl({ inv }: { inv: Project }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    const url = location.origin + '/' + inv.slug;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Tautan disalin');
    } catch {
      window.prompt('Salin tautan undangan', url);
    }
  }
  if (stateOf(inv) !== 'PUBLISHED') return null;
  return (
    <Button
      type="button"
      variant="ghost"
      className="wd-copy gap-2"
      title="Salin tautan undangan"
      aria-label="Bagikan tautan undangan"
      onClick={copy}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
      <span>{copied ? 'Disalin' : 'Salin tautan'}</span>
    </Button>
  );
}

const day = (date: Date) =>
  Math.floor((date.getTime() + 7 * 3600000) / 86400000);
export function EventDate({ date }: { date: Project['weddingDate'] }) {
  if (!date) return <span className="text-sm">Tanggal belum ditentukan</span>;
  const dt = new Date(date);
  const diff = day(dt) - day(new Date());
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#525842]">
      <span className="inline-flex items-center gap-2">
        <CalendarDays size={16} />
        {dt.toLocaleDateString('id-ID', {
          timeZone: 'Asia/Jakarta',
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </span>
      {diff >= 0 && (
        <span className="inline-flex items-center gap-3">
          <span className="h-1 w-1 rounded-full bg-[#a18856]" />
          {diff === 0 ? 'Hari ini' : diff + ' hari lagi'}
        </span>
      )}
    </div>
  );
}

export function Spotlight({ inv }: { inv?: Project }) {
  return (
    <section className="wd-hero">
      <span className="wd-butterfly" aria-hidden="true" />
      <div className="wd-hero-copy">
        {inv ? (
          <>
            <div className="flex items-center gap-3">
              <Status inv={inv} />
              <span className="wd-caption">{projectDesign(inv)}</span>
            </div>
            <h2>
              {inv.groomName && inv.brideName ? (
                <>
                  <span className="inline-block max-w-full">
                    {inv.groomName}
                  </span>{' '}
                  <span className="inline-block max-w-full">
                    <em className="text-[#987039]">&amp;</em> {inv.brideName}
                  </span>
                </>
              ) : (
                projectName(inv)
              )}
            </h2>
            <EventDate date={inv.weddingDate} />
            <div className="wd-actions">
              <Button asChild>
                <Link href={studioPath(inv)}>
                  <PenTool size={16} />
                  Edit di kanvas
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={'/' + inv.slug}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Eye size={17} />
                  Pratinjau
                </a>
              </Button>
              <ShareControl key={inv.id} inv={inv} />
            </div>
          </>
        ) : (
          <>
            <span className="wd-caption">Undangan pertama</span>
            <h2>Mulai dari kisah kalian.</h2>
            <p className="max-w-sm text-sm text-primary-700">
              Pilih ilustrasi, tulis nama kalian, lalu atur setiap detail di
              kanvas.
            </p>
            <div className="wd-actions">
              <CreateLink />
              <Button asChild variant="outline">
                <Link href="/dashboard/studio">Lihat koleksi</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function Manage({ inv }: { inv: Project }) {
  const { data: quota } = trpc.user.getQuota.useQuery();
  const base = projectPath(inv);
  const tools = [
    [
      '',
      'Detail undangan',
      'Mempelai, acara, foto, dan musik',
      Settings2,
      true,
    ],
    [
      '/guests',
      'Daftar tamu',
      'Tambah tamu dan kirim tautan',
      UsersRound,
      true,
    ],
    [
      '/planner',
      'Perencana acara',
      'Anggaran, vendor, dan checklist',
      CalendarCheck2,
      quota?.features.hasEventPlanner,
    ],
    [
      '/checkin',
      'Check-in',
      'Pindai kode QR saat acara',
      ScanLine,
      quota?.features.hasQrCheckin,
    ],
  ] as const;
  return (
    <section className="wd-panel wd-manage">
      <h2>Kelola undangan</h2>
      <div className="wd-tools">
        {tools.map(([path, name, desc, Icon, allowed]) => (
          <Link href={base + path} key={name}>
            <span className="wd-tool-icon">
              <Icon size={20} strokeWidth={1.65} />
            </span>
            <div>
              <strong>{name}</strong>
              <span>{desc}</span>
            </div>
            {allowed === false ? (
              <LockKeyhole size={16} aria-label="Perlu upgrade" />
            ) : (
              <ChevronRight strokeWidth={1.5} size={18} />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Overview({ inv }: { inv: Project }) {
  const { attending, declined, maybe, pending } = inv.rsvp;
  const rows = [
    ['Hadir', attending, '#2e6756'],
    ['Tidak hadir', declined, '#bd7767'],
    ['Masih ragu', maybe, '#dbb571'],
    ['Belum merespons', pending, '#dfe5de'],
  ] as const;
  const total = inv._count.guests;
  let start = 0;
  const stops = rows.map(([, count, color]) => {
    const end = start + (360 * count) / (total || 1);
    const value = color + ' ' + start + 'deg ' + end + 'deg';
    start = end;
    return value;
  });
  const analytics = projectPath(inv) + '/analytics';
  return (
    <section className="wd-panel wd-report">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Konfirmasi tamu</h2>
        <Link href={analytics} className="wd-text-link">
          Analitik <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="wd-rsvp">
        <div
          className="wd-ring"
          style={{
            background: total
              ? 'conic-gradient(' + stops.join(',') + ')'
              : '#e7eae4',
          }}
        >
          <div>
            <strong>{total.toLocaleString('id-ID')}</strong>
            <span>Total tamu</span>
          </div>
        </div>
        <dl>
          {rows.map(([label, count, color]) => (
            <div key={label}>
              <dt>
                <i style={{ background: color }} />
                {label}
              </dt>
              <dd>{count.toLocaleString('id-ID')}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="wd-metrics">
        <span>
          <ChartNoAxesColumn size={18} />
          <b>{inv._count.analyticsEvents.toLocaleString('id-ID')}</b> kunjungan
        </span>
        <span>
          <MessageCircleHeart size={18} />
          <b>{inv._count.wishes.toLocaleString('id-ID')}</b> ucapan
        </span>
      </div>
    </section>
  );
}
