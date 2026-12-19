'use client';
import { useEffect, useState } from 'react';
import { useUser } from '@/hooks/useJournalData';
import { useApplyTheme } from '@/lib/theme/useApplyTheme';
import { repo } from '@/lib/db/repository';
import type { View } from '@/types/models';
import { HomePage } from './home/HomePage';

export function JournalShell() {
  const user = useUser();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('home');
  const [pageId, setPageId] = useState<string | null>(null);

  useApplyTheme(user);

  useEffect(() => {
    repo.ensureDefaultSections();
  }, []);

  const show = async (getPageId: () => Promise<string>) => {
    try {
      setPageId(await getPageId());
      setView('page');
    } catch (err) {
      console.error('Could not open page:', err);
    }
  };

  if (!user) return <div className="min-h-dvh" />;

  return (
    <main className="min-h-dvh overflow-hidden">
      <HomePage
        user={user}
        open={open}
        view={view}
        pageId={pageId}
        onNavigate={setView}
        onOpenSection={(id) => show(() => repo.openSectionPage(id))}
        onOpenDay={(date) => show(() => repo.openDayPage(date))}
        onOpenPage={(id) => show(async () => id)}
        onOpen={() => setOpen(true)}
        onClose={() => {
          setOpen(false);
          setView('home');
        }}
      />
    </main>
  );
}