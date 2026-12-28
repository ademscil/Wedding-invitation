'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { trpc } from '@/lib/trpc/client';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { QuotaBanner } from '@/components/dashboard/quota-banner';
import { VerificationBanner } from '@/components/dashboard/verification-banner';
import {
  CreateLink,
  Manage,
  Overview,
  ProjectPicker,
  Spotlight,
} from '@/components/dashboard/overview';

export default function DashboardPage() {
  const { data: session } = useSession();
  const {
    data: invitations,
    isLoading,
    isError,
    error,
    refetch,
  } = trpc.invitation.list.useQuery(undefined, { staleTime: 0 });
  const [selected, setSelected] = useState('');
  const inv =
    invitations?.find((row) => row.id === selected) ?? invitations?.[0];
  const first = session?.user?.name?.trim().split(/\s+/)[0];
  return (
    <div className="wd-stack">
      <div className="wd-heading">
        <h1>Selamat datang{first ? ', ' + first : ''}</h1>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {inv && invitations && (
            <ProjectPicker
              projects={invitations}
              current={inv}
              onChange={setSelected}
            />
          )}
          {inv && <CreateLink />}
        </div>
      </div>
      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-80 rounded-3xl" />
      ) : (
        <>
          <Spotlight inv={inv} />
          {inv && (
            <div className="wd-grid">
              <Overview inv={inv} />
              <Manage inv={inv} />
            </div>
          )}
        </>
      )}
      <VerificationBanner />
      <QuotaBanner details />
    </div>
  );
}
