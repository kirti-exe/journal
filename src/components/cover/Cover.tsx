'use client';
import { motion } from 'framer-motion';
import type { User } from '@/types/models';

const EASE = [0.22, 0.61, 0.36, 1] as const;
const HIDE_BACK = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' } as const;

export function Cover({ user, open, onOpen }: { user: User; open: boolean; onOpen: () => void }) {
  return (
    <motion.div
      className="absolute inset-0 z-10 origin-left md:left-1/2"
      style={{ transformStyle: 'preserve-3d', pointerEvents: open ? 'none' : 'auto' }}
      initial={false}
      animate={{ rotateY: open ? -180 : 0 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      {/* outside of the cover */}
      <div
        role="button"
        tabIndex={open ? -1 : 0}
        aria-label="Open journal"
        onClick={onOpen}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen()}
        className="absolute inset-0 cursor-pointer overflow-hidden rounded-r-md rounded-l-sm shadow-2xl transition-[filter] duration-300 hover:brightness-110"
        style={{ background: 'var(--cover)', ...HIDE_BACK }}
      >
        <span className="absolute inset-y-0 left-0 w-5 bg-black/25" aria-hidden />
        <span className="absolute inset-y-0 left-5 w-px bg-white/10" aria-hidden />
        <span className="absolute inset-y-6 left-10 right-6 border border-white/15" aria-hidden />
        <span className="absolute inset-x-16 top-[38%] flex flex-col gap-3 text-white/90">
          <span className="font-serif text-5xl tracking-tight">Journal</span>
          <span className="h-px w-12 bg-white/40" />
          <span className="text-xs text-white/50">
            {user.name ? `${user.name}’s journal` : 'Tap to open'}
          </span>
        </span>
      </div>

      {/* inside of the cover: blank paper that lands on the left page, then fades out */}
      <motion.div
        aria-hidden
        className="absolute inset-0 rounded-l-md border border-line bg-paper"
        style={{ rotateY: 180, ...HIDE_BACK }}
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: 0.3, delay: open ? 0.85 : 0 }}
      />
    </motion.div>
  );
}