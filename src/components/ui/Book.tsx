'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 0.61, 0.36, 1] as const;
const FLIP = 0.8; // seconds

const BOX = 'overflow-y-auto border border-line bg-paper p-8 md:p-14';
const PAGE = `relative ${BOX} md:h-[720px] md:max-h-[calc(100dvh-7rem)]`; // takes part in layout
const FACE = `absolute inset-0 ${BOX}`; // fills a leaf
const HIDE = { backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' } as const;

type Leaf = { id: number; front: ReactNode; frozen: ReactNode };
type Back = { id: number; oldLeft: ReactNode; oldRight: ReactNode };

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

interface Props {
  left: ReactNode;
  right: ReactNode;
  tabs: ReactNode;
  cover: ReactNode;
  open: boolean;
  /** Change this value to turn a page. */
  flipKey: string;
  /** Depth of the current view. A lower number than before turns the page backward. */
  rank: number;
}

export function Book({ left, right, tabs, cover, open, flipKey, rank }: Props) {
  const desktop = useIsDesktop();

  // leaves[0] is the page resting on the left. Newer leaves are turning over it.
  const [leaves, setLeaves] = useState<Leaf[]>([{ id: 0, front: null, frozen: null }]);
  // A backward turn: the old left page swings over to the right.
  const [back, setBack] = useState<Back | null>(null);
  const [trackedKey, setTrackedKey] = useState(flipKey);
  const [trackedRank, setTrackedRank] = useState(rank);
  const nextId = useRef(1);
  const committed = useRef({ left, right }); // what the book showed last render

  // flipKey changed: start a new leaf. Done during render so there is no one-frame flash.
  if (trackedKey !== flipKey) {
    setTrackedKey(flipKey);
    setTrackedRank(rank);
    if (open && desktop) {
      const prev = committed.current;
      const id = nextId.current++;
      if(rank < trackedRank){
        setBack({ id, oldLeft: prev.left, oldRight: prev.right });
      } else {
        setBack(null);
        setLeaves((ls) => [
          ...ls.slice(0, -1),
          { ...ls[ls.length - 1], frozen: prev.left }, // the page being covered stops updating
          { id, front: prev.right, frozen: null },
        ]);
      }
    }
  }
  useEffect(() => {
    committed.current = { left, right };
  });

  // A forward leaf landed: drop the pages under it and its no-longer-needed front face.
  const landed = (id: number) =>
    setLeaves((ls) => {
      if (!ls.some((l) => l.id < id) && ls.find((l) => l.id === id)?.front === null) return ls;
      return ls.filter((l) => l.id >= id).map((l) => (l.id === id ? { ...l, front: null } : l));
    });

  return (
    // Closed: shift left by 25% so the single cover is centered.
    <motion.div
      className="mx-auto w-full max-w-[1400px]"
      initial={false}
      animate={{ x: desktop && !open ? '-25%' : '0%' }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="relative grid gap-4 md:grid-cols-2 md:gap-0" style={{ perspective: 2500 }}>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{ boxShadow: 'var(--book-shadow)', opacity: open ? 1 : 0 }}
        />

        {desktop ? (
          <>
            {/* While a backward leaf is turning. the old right page stays put until it is covered */}
            <section className={`${PAGE} rounded-r-md md:col-start-2`}>{back ? back.oldRight : right}</section>
            {leaves.map((leaf, i) => (
              <LeafView
                key={leaf.id}
                leaf={leaf}
                content={i === leaves.length - 1 ? left : leaf.frozen}
                open={open}
                onLanded={landed}
              />
            ))}

            {back && (
              <BackLeaf
                key={back.id}
                back={back}
                right={right}
                onLanded={() => setBack((b) => (b && b.id === back.id ? null : b))}
              />
            )}
          </>
        ) : (
          <>
            <motion.section
              className={`${PAGE} rounded-md`}
              initial={false}
              animate={{ opacity: open ? 1 : 0 }}
              transition={{ duration: 0.4, delay: open ? 0.55 : 0.35 }}
              style={{ pointerEvents: open ? 'auto' : 'none' }}
            >
              {left}
            </motion.section>
            <section className={`${PAGE} rounded-md`}>{right}</section>
          </>
        )}

        {/* fold in the middle */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-20 -translate-x-1/2 transition-opacity duration-700 md:block"
          style={{ background: 'linear-gradient(to right, transparent, var(--spine), transparent)', opacity: open ? 1 : 0 }}
        />

        {/* bookmark tabs: outside the pages, so they never turn with a leaf */}
        <div className="md:absolute md:left-full md:top-12">{tabs}</div>

        {cover}
      </div>
    </motion.div>
  );
}

function LeafView({
  leaf, content, open, onLanded,
}: { leaf: Leaf; content: ReactNode; open: boolean; onLanded: (id: number) => void }) {
  const resting = leaf.id === 0; // the first leaf starts already on the left
  return (
    <motion.div
      className="absolute inset-y-0 left-1/2 right-0 origin-left"
      style={{ transformStyle: 'preserve-3d' }}
      initial={{ rotateY: resting ? -180 : 0 }}
      animate={{ rotateY: -180 }}
      transition={{ duration: resting ? 0 : FLIP, ease: EASE }}
      onAnimationComplete={() => onLanded(leaf.id)}
    >
      {/* front: the old right page, turning away */}
      {leaf.front && (
        <div className={`${FACE} rounded-r-md`} style={HIDE} aria-hidden>
          {leaf.front}
        </div>
      )}

      {/* back: the new left page. This element is the left page from now on. */}
      <motion.div
        className={`${FACE} rounded-l-md`}
        style={{ rotateY: 180, pointerEvents: open ? 'auto' : 'none', ...HIDE }}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.4, delay: open ? 0.55 : 0.35 }}
      >
        {content}
      </motion.div>
    </motion.div>
  );
}

/** Backward turn: the old left page swings onto the right. The front face becomes the new right page. */
function BackLeaf({
  back, right, onLanded,
}: { back: Back; right: ReactNode; onLanded: () => void }){
  return (
    <motion.div
      className="absolute inset-y-0 left-1/2 right-0 origin-left"
      style={{ transformStyle: 'preserve-3d' }}
      initial={{ rotateY: -100 }}
      animate={{ rotateY: 0 }}
      transition={{ duration: FLIP, ease: EASE }}
      onAnimationComplete={onLanded}
    >
      {/* front: the new right page, visible once the leaf has landed */}
      <div className={`${FACE} rounded-r-md`} style={HIDE}>
        {right}
      </div>

      {/* back: the old left page, lifting off the left side */}
      <div className={`${FACE} rounded-l-md`} style={{ rotateY: 180, ...HIDE }} aria-hidden>
        {back.oldLeft}
      </div>
    </motion.div>
  )
}