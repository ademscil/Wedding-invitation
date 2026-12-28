'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Editor } from '@/components/studio/editor';
import {
  demo,
  draftKey,
  loadDraft,
  preset,
  collectionKeys,
  type Collection,
} from '@/lib/studio';

export default function StudioPage() {
  const router = useRouter();
  const [data, setData] = useState<ReturnType<typeof loadDraft>>();
  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get(
      'koleksi'
    ) as Collection;
    setData(
      collectionKeys.includes(k)
        ? { design: preset(k), details: demo }
        : (loadDraft() ?? { design: preset(), details: demo })
    );
  }, []);
  if (!data) return <p className="p-8">Menyiapkan kanvas…</p>;
  const { design, details } = data;
  const date = details.weddingDate ? new Date(details.weddingDate) : null;
  return (
    <Editor
      initial={design}
      demo
      onClose={() => router.push('/')}
      onSave={async (design, details) => {
        localStorage.setItem(draftKey, JSON.stringify({ design, details }));
        toast.success('Draf tersimpan di browser ini', {
          action: {
            label: 'Buat undangan',
            onClick: () => router.push('/dashboard/invitations/new'),
          },
        });
      }}
      invitation={{
        id: 'demo',
        userId: 'demo',
        slug: 'contoh',
        template: null,
        templateId: null,
        wishes: [],
        settings: '{}',
        ...details,
        weddingDate: date,
        brideParents: null,
        groomParents: null,
        groomPhoto: null,
        bridePhoto: null,
        customDomain: null,
        customDomainVerifiedAt: null,
        expiresAt: null,
        status: 'DRAFT',
        createdAt: new Date(0),
        updatedAt: new Date(0),
        events: JSON.stringify([
          {
            id: '1',
            name: 'Akad Nikah',
            date: date?.toISOString().slice(0, 10),
            startTime: '09:00',
            venue: 'Pendopo Taman Sari',
            address: 'Yogyakarta',
          },
        ]),
        galleryImages: '[]',
        bankAccounts: '[]',
        loveStory: '[]',
        quote:
          'Bersama keluarga, kami mengundang Anda untuk merayakan hari pernikahan kami.',
        dressCode: null,
        streamingUrl: null,
      }}
    />
  );
}
