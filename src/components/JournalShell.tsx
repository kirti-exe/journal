'use client';
import { useState } from 'react';
import { useUser } from '@/hooks/useJournalData';
import { useApplyTheme } from '@/lib/theme/useApplyTheme';
import { HomePage } from './home/HomePage';

export function JournalShell() {
  const user = useUser();
  const [open, setOpen] = useState(false);
  useApplyTheme(user);

  if (!user) return <div className="min-h-dvh" />;

  return (
    <main className="min-h-dvh overflow-hidden">
      <HomePage user={user} open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} />
    </main>
  );
}