'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { InvitationCard } from '@/components/dashboard/invitation-card';
import {
  CreateLink,
  projectName,
  Spotlight,
  states,
  stateOf,
} from '@/components/dashboard/overview';

export default function InvitationsPage() {
  const { data, isLoading, isError, error, refetch } =
    trpc.invitation.list.useQuery(undefined, { staleTime: 0 });
  const [term, setTerm] = useState(''),
    [filter, setFilter] = useState('');
  const visible =
    data?.filter(
      (row) =>
        (!filter || stateOf(row) === filter) &&
        (projectName(row) + ' ' + row.slug)
          .toLowerCase()
          .includes(term.trim().toLowerCase())
    ) ?? [];
  return (
    <div className="wd-stack">
      <div className="wd-heading">
        <h1>Undangan saya</h1>
        {!!data?.length && <CreateLink />}
      </div>
      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-60" />
      ) : !data?.length ? (
        <Spotlight />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm">
              <Search size={17} className="shrink-0" />
              <input
                aria-label="Cari undangan"
                type="search"
                placeholder="Cari nama atau tautan"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="min-w-0 flex-1 bg-transparent focus-visible:outline-none"
              />
            </label>
            <select
              className="rounded-xl border bg-white px-3 py-3 text-sm"
              aria-label="Filter status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Semua status</option>
              {Object.entries(states).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4">
            {visible.map((inv) => (
              <InvitationCard key={inv.id} invitation={inv} />
            ))}
            {!visible.length && (
              <div className="wd-panel text-center">
                <p>Tidak ada undangan yang cocok.</p>
                <Button
                  variant="link"
                  onClick={() => {
                    setTerm('');
                    setFilter('');
                  }}
                >
                  Atur ulang pencarian
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
