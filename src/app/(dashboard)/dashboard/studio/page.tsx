'use client';
import Link from 'next/link';
import { ArrowUpRight, PenTool } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Board } from '@/components/studio/artboard';
import { Jacket } from '@/components/dashboard/invitation-card';
import {
  CreateLink,
  studioPath,
  projectName,
  projectDesign,
} from '@/components/dashboard/overview';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { collectionKeys, collections, preset, demo } from '@/lib/studio';

export default function StudioLibrary() {
  const { data, isLoading, isError, error, refetch } =
    trpc.invitation.list.useQuery(undefined, { staleTime: 0 });
  return (
    <div className="wd-stack">
      <div className="wd-heading">
        <h1>Studio desain</h1>
        <CreateLink />
      </div>
      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-40" />
      ) : (
        !!data?.length && (
          <section className="wd-panel">
            <h2>Lanjutkan desain</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((inv) => (
                <Link
                  key={inv.id}
                  href={studioPath(inv)}
                  className="flex min-w-0 items-center gap-4 rounded-xl border p-3 transition-colors hover:bg-primary-50"
                >
                  <div className="w-14 shrink-0 overflow-hidden rounded-md shadow">
                    <Jacket inv={inv} />
                  </div>
                  <div className="grid min-w-0 gap-1">
                    <span className="wd-caption">{projectDesign(inv)}</span>
                    <strong className="text-sm [overflow-wrap:anywhere]">
                      {projectName(inv)}
                    </strong>
                    <span className="wd-text-link">
                      <PenTool size={14} />
                      Edit di kanvas
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      )}
      <div className="wd-heading">
        <h2 className="wd-subtitle">Koleksi untuk undangan baru</h2>
        <Link href="/templates/studio" className="wd-text-link">
          Coba studio demo <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {collectionKeys.map((k) => (
          <Link
            className="group grid gap-3"
            key={k}
            href={'/dashboard/invitations/new?koleksi=' + k}
          >
            <div
              className="grid aspect-[6/5] place-items-center rounded-2xl bg-[#eeeae1]"
              style={{ backgroundColor: collections[k].paper }}
            >
              <div className="w-[40%] overflow-hidden rounded-md shadow-xl transition-transform group-hover:scale-105">
                <Board page={preset(k).cover} details={demo} />
              </div>
            </div>
            <strong className="flex items-center justify-between gap-3">
              {collections[k].label}
              <ArrowUpRight size={17} />
            </strong>
          </Link>
        ))}
      </div>
    </div>
  );
}
