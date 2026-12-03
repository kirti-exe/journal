'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 0.61, 0.36, 1] as const;
const PAGE = 'relative min-h-[680px] rounded-md border border-line bg-paper p-8 md:p-14';

function useIsDesktop() {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

export function Book({
  left, right, cover, open,
}: { left: ReactNode; right: ReactNode; cover: ReactNode; open: boolean }) {
  const desktop = useIsDesktop();

  return (
    // Closed: shift left by 25% of the book so the single cover is centered.
    <motion.div
      className="mx-auto max-w-[1400px]"
      initial={false}
      animate={{ x: desktop && !open ? '-25%' : '0%' }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="relative grid gap-4 md:grid-cols-2 md:gap-0" style={{ perspective: 2500 }}>
        {/* shadow of the open book; fades in as it opens */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{ boxShadow: 'var(--book-shadow)', opacity: open ? 1 : 0 }}
        />

        {/* left page: hidden while closed, appears once the cover has passed over it */}
        <motion.section
          className={`${PAGE} md:rounded-r-none`}
          initial={false}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ duration: 0.4, delay: open ? 0.55 : 0.35 }}
          style={{ pointerEvents: open ? 'auto' : 'none' }}
        >
          {left}
        </motion.section>

        <section className={`${PAGE} md:rounded-l-none`}>{right}</section>

        {/* fold in the middle */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-20 -translate-x-1/2 transition-opacity duration-700 md:block"
          style={{
            background: 'linear-gradient(to right, transparent, var(--spine), transparent)',
            opacity: open ? 1 : 0,
          }}
        />

        {cover}
      </div>
    </motion.div>
  );
}