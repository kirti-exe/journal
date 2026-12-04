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

  useApplyTheme(user);

  // Create Daily Journal and Free Notes on first run.
  useEffect(() => {
    repo.ensureDefaultSections();
  }, []);

  if (!user) return <div className="min-h-dvh" />;

  return (
    <main className="min-h-dvh overflow-hidden">
      <HomePage
        user={user}
        open={open}
        view={view}
        onNavigate={setView}
        onOpen={() => setOpen(true)}
        onClose={() => {
          setOpen(false);
          setView('home');
        }}
      />
    </main>
  );
}