'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/hooks/useJournalData';
import { useApplyTheme } from '@/lib/theme/useApplyTheme';
import { Cover } from './cover/Cover';

export function JournalShell() {
  const user = useUser();
  const [open, setOpen] = useState(false);
  useApplyTheme(user);

  if (!user) return <div className="min-h-dvh" />; // waiting for IndexedDB

  return (
    <main className="relative min-h-dvh overflow-hidden">
      {open && (
        <motion.div
          className="min-h-dvh p-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.25 }}
        >
          <p className="text-muted">Home page goes here (step 6).</p>
          <button className="mt-4 rounded-md border border-line px-3 py-1.5 text-sm"
            onClick={() => setOpen(false)}>
            Close journal
          </button>
        </motion.div>
      )}
      <Cover user={user} open={open} onOpen={() => setOpen(true)} />
    </main>
  );
}