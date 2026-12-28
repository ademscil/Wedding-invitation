'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Copy, Eye, Trash2, PenTool } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc/client';
import { readDesign } from '@/lib/studio';
import { formatDate } from '@/lib/utils';
import { Board } from '@/components/studio/artboard';
import { getTemplateTheme } from '@/templates/registry';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  type Project,
  projectDesign,
  projectName,
  projectPath,
  studioPath,
  Status,
  ShareControl,
} from './overview';

export function Jacket({
  inv,
}: {
  inv: Pick<
    Project,
    'template' | 'settings' | 'weddingDate' | 'groomName' | 'brideName'
  >;
}) {
  const design = readDesign(inv.settings);
  const theme = getTemplateTheme(inv.template?.componentName || 'elegant');
  if (design) return <Board page={design.cover} details={inv} />;
  const { background, text, secondary } = theme.colors;
  return (
    <div
      className="flex aspect-[9/16] w-full flex-col justify-center p-[6%]"
      style={{ background, color: text, containerType: 'inline-size' }}
    >
      <div
        className="flex h-full flex-col items-center justify-center gap-[6cqw] border text-center"
        style={{ borderColor: secondary }}
      >
        <span className="text-[6cqw] tracking-[.22em]">PERNIKAHAN</span>
        <div
          className="max-w-full break-words px-1 text-[17cqw] leading-tight"
          style={{ fontFamily: theme.fonts.heading }}
        >
          {inv.groomName.split(' ')[0]}
          <span
            className="block font-script text-[16cqw]"
            style={{ color: secondary }}
          >
            &amp;
          </span>
          {inv.brideName.split(' ')[0]}
        </div>
        {inv.weddingDate && (
          <span className="text-[7cqw]">
            {formatDate(inv.weddingDate, 'short')}
          </span>
        )}
      </div>
    </div>
  );
}

export function InvitationCard({ invitation: inv }: { invitation: Project }) {
  const router = useRouter(),
    utils = trpc.useUtils();
  const [open, setOpen] = useState(false);
  const invalidate = () => {
    utils.invitation.list.invalidate();
    utils.user.getQuota.invalidate();
  };
  const remove = trpc.invitation.delete.useMutation({
    onSuccess: () => {
      invalidate();
      setOpen(false);
      toast.success('Undangan berhasil dihapus');
    },
    onError: (e) => toast.error(e.message),
  });
  const duplicate = trpc.invitation.duplicate.useMutation({
    onSuccess: (copy) => {
      invalidate();
      toast.success('Undangan disalin ke draf');
      router.push('/dashboard/invitations/' + copy.id);
    },
    onError: (e) => toast.error(e.message),
  });
  const name = projectName(inv);
  return (
    <article className="wd-row">
      <div className="wd-jacket">
        <div className="w-[60%] overflow-hidden rounded shadow-lg">
          <Jacket inv={inv} />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <Status inv={inv} />
          <span className="wd-caption">{projectDesign(inv)}</span>
        </div>
        <Link
          href={projectPath(inv)}
          className="wd-subtitle my-2 block [overflow-wrap:anywhere] hover:underline"
        >
          {name}
        </Link>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>
            {inv.weddingDate
              ? formatDate(inv.weddingDate, 'short')
              : 'Tanpa tanggal'}
          </span>
          <span>{inv._count.guests} tamu</span>
          <span>{inv._count.analyticsEvents} kunjungan</span>
          <span>{inv._count.wishes} ucapan</span>
        </p>
      </div>
      <div className="wd-row-actions">
        <Button asChild size="sm">
          <Link href={projectPath(inv)}>
            Kelola
            <ArrowUpRight size={15} />
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={studioPath(inv)}>
            <PenTool size={15} />
            Edit di kanvas
          </Link>
        </Button>
        <Button asChild variant="ghost" size="icon" title="Pratinjau">
          <a
            aria-label="Pratinjau"
            href={'/' + inv.slug}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Eye size={17} />
          </a>
        </Button>
        <ShareControl inv={inv} />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Salin undangan"
          aria-label={'Salin undangan ' + name}
          disabled={duplicate.isLoading}
          onClick={() => duplicate.mutate({ id: inv.id })}
        >
          <Copy size={16} />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Hapus undangan"
          aria-label={'Hapus undangan ' + name}
          className="text-destructive"
          onClick={() => setOpen(true)}
        >
          <Trash2 size={16} />
        </Button>
      </div>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Hapus Undangan?"
        description={
          'Undangan ' +
          name +
          ' beserta seluruh data tamu, ucapan, dan riwayatnya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.'
        }
        confirmLabel="Ya, Hapus"
        isLoading={remove.isLoading}
        onConfirm={() => remove.mutate({ id: inv.id })}
      />
    </article>
  );
}
