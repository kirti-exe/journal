'use client';
import { motion } from 'framer-motion';
import type { User } from '@/types/models';

export function Cover({ user, open, onOpen }: { user: User; open: boolean; onOpen: () => void }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 grid place-items-center p-6"
      style={{ perspective: 2000 }}
    >
      <motion.button
        type="button"
        aria-label="Open journal"
        onClick={onOpen}
        tabIndex={open ? -1 : 0}
        className="relative aspect-[3/4] w-full max-w-[340px] origin-left cursor-pointer overflow-hidden rounded-l-sm rounded-r-md text-left shadow-2xl sm:max-w-[400px]"
        style={{ background: 'var(--cover)', pointerEvents: open ? 'none' : 'auto' }}
        initial={false}
        animate={open ? { rotateY: -115, opacity: 0 } : { rotateY: 0, opacity: 1 }}
        transition={{
          duration: 0.9,
          ease: [0.22, 0.61, 0.36, 1],
          opacity: { duration: 0.4, delay: open ? 0.5 : 0 },
        }}
        whileHover={open ? undefined : { y: -4 }}
        whileTap={open ? undefined : { scale: 0.99 }}
      >
        {/* spine */}
        <span className="absolute inset-y-0 left-0 w-4 bg-black/25" aria-hidden />
        <span className="absolute inset-y-0 left-4 w-px bg-white/10" aria-hidden />

        <span className="absolute inset-x-12 top-1/3 flex flex-col gap-3 text-white/90">
          <span className="font-serif text-4xl tracking-tight">Journal</span>
          <span className="h-px w-10 bg-white/40" />
          <span className="text-xs text-white/50">
            {user.name ? `${user.name}’s journal` : 'Tap to open'}
          </span>
        </span>
      </motion.button>
    </div>
  );
}