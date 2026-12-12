'use client';
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { StickyNote } from '@/types/models';
import { useStickyNotes } from '@/hooks/useJournalData';
import { repo } from '@/lib/db/repository';

/** All note colors are tints of the one accent, plus a neutral. Text is always dark. */
export const NOTE_COLORS = {
  a: 'color-mix(in srgb, var(--accent) 16%, #fff)',
  b: 'color-mix(in srgb, var(--accent) 32%, #fff)',
  c: 'color-mix(in srgb, var(--accent) 50%, #fff)',
  n: '#ececec',
} as const;
type ColorKey = keyof typeof NOTE_COLORS;
const KEYS = Object.keys(NOTE_COLORS) as ColorKey[];
const colorOf = (c: string) => NOTE_COLORS[(c in NOTE_COLORS ? c : 'b') as ColorKey];

const MIN_W = 140;
const MIN_H = 110;
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const stop = (e: PointerEvent) => e.stopPropagation(); // buttons inside the drag handle must not start a drag

type Box = { x: number; y: number; w: number; h: number };
type Mode = 'idle' | 'drag' | 'resize';

/** The "Add note" button. It drops the note into the part of the page you are looking at. */
export function AddNoteButton({ pageId, wrap }: { pageId: string; wrap: RefObject<HTMLElement> }) {
  const add = () => {
    const el = wrap.current;
    if (!el) return;
    const scroller = el.offsetParent as HTMLElement | null; // the page, which scrolls
    const visibleTop = scroller ? scroller.scrollTop - el.offsetTop + 90 : 90;
    repo.addNote(pageId, { x: el.clientWidth - 216, y: Math.max(16, visibleTop) });
  };
  return (
    <button
      type="button"
      onClick={add}
      className="text-xs text-muted transition-colors duration-200 hover:text-fg"
    >
      Add note
    </button>
  );
}

/** Covers the page content. It ignores the pointer, so only the notes themselves are clickable. */
export function StickyLayer({ pageId }: { pageId: string }) {
  const notes = useStickyNotes(pageId);
  const layer = useRef<HTMLDivElement>(null);
  const maxZ = Math.max(0, ...notes.map((n) => n.z));
  const area = () => ({ W: layer.current?.clientWidth ?? 600, H: layer.current?.clientHeight ?? 600 });

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 z-10">
      <AnimatePresence>
        {notes.map((n) => (
          <Note key={n.id} note={n} maxZ={maxZ} area={area} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function Note({
  note, maxZ, area,
}: { note: StickyNote; maxZ: number; area: () => { W: number; H: number } }) {
  const [mode, setMode] = useState<Mode>('idle');
  const [live, setLive] = useState<Box | null>(null); // position while dragging or resizing
  const start = useRef<(Box & { px: number; py: number }) | null>(null);
  const box: Box = live ?? note;

  // Once the saved values catch up with the live ones, stop overriding them (avoids a one-frame jump back).
  useEffect(() => {
    if (mode === 'idle' && live && live.x === note.x && live.y === note.y && live.w === note.w && live.h === note.h) {
      setLive(null);
    }
  }, [mode, live, note.x, note.y, note.w, note.h]);

  // ---- text: save 500ms after typing stops, and again if the note goes away ----
  const [text, setText] = useState(note.text);
  const latest = useRef(note.text);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const flush = () => {
    clearTimeout(timer.current);
    if (!dirty.current) return;
    dirty.current = false;
    repo.updateNote(note.id, { text: latest.current });
  };
  useEffect(() => () => flush(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- drag and resize ----
  const begin = (e: PointerEvent<HTMLElement>, m: Mode) => {
    e.preventDefault(); // no text selection while dragging
    e.currentTarget.setPointerCapture(e.pointerId); // keep receiving moves even if the pointer leaves the note
    start.current = { ...box, px: e.clientX, py: e.clientY };
    setMode(m);
  };
  const move = (e: PointerEvent) => {
    const s = start.current;
    if (!s || mode === 'idle') return;
    const { W, H } = area();
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    setLive(
      mode === 'drag'
        ? { x: clamp(s.x + dx, 0, W - s.w), y: clamp(s.y + dy, 0, H - 28), w: s.w, h: s.h }
        : { x: s.x, y: s.y, w: clamp(s.w + dx, MIN_W, W - s.x), h: Math.max(MIN_H, s.h + dy) },
    );
  };
  const end = () => {
    if (mode === 'idle') return;
    const m = mode;
    start.current = null;
    setMode('idle');
    if (!live) return; // a click with no movement
    repo.updateNote(note.id, {
      x: live.x, y: live.y, w: live.w, h: live.h,
      ...(m === 'drag' ? { z: maxZ + 1 } : {}), // dropped notes go on top
    });
  };

  const lifted = mode === 'drag';
  const tilt = note.rotation >= 0 ? 2 : -2;

  return (
    <motion.div
      className="pointer-events-auto absolute flex flex-col overflow-hidden rounded-[3px] text-[#1a1a1a]"
      style={{
        left: box.x, top: box.y, width: box.w, height: box.h,
        background: colorOf(note.color),
        zIndex: mode === 'idle' ? note.z : maxZ + 2,
      }}
      initial={{ opacity: 0, scale: 0.85, rotate: note.rotation }}
      animate={{
        opacity: 1,
        scale: lifted ? 1.05 : 1, // pick up...
        rotate: lifted ? note.rotation + tilt : note.rotation, // ...with a little extra tilt, then settle
        boxShadow: lifted ? '0 18px 28px -10px rgba(0,0,0,0.38)' : '0 2px 6px -2px rgba(0,0,0,0.25)',
      }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
    >
      {/* handle: drag from here. Colors and delete live in it too. */}
      <div
        onPointerDown={(e) => begin(e, 'drag')}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className={`flex h-7 shrink-0 touch-none select-none items-center justify-between px-2 ${
          lifted ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ background: 'rgba(0,0,0,0.06)' }}
      >
        <div className="flex gap-1.5" onPointerDown={stop}>
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              aria-label={`Color ${k}`}
              aria-pressed={note.color === k}
              onClick={() => repo.updateNote(note.id, { color: k })}
              className={`size-3 rounded-full border border-black/25 transition-transform duration-200 hover:scale-125 ${
                note.color === k ? 'ring-1 ring-black/60 ring-offset-1 ring-offset-transparent' : ''
              }`}
              style={{ background: NOTE_COLORS[k] }}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Delete note"
          onPointerDown={stop}
          onClick={() => repo.removeNote(note.id)}
          className="px-1 text-base leading-none text-black/50 transition-colors duration-200 hover:text-black"
        >
          ×
        </button>
      </div>

      <textarea
        value={text}
        autoFocus={!note.text && Date.now() - note.updatedAt < 800} // a note you just created is ready to type in
        onChange={(e) => {
          setText(e.target.value);
          latest.current = e.target.value;
          dirty.current = true;
          clearTimeout(timer.current);
          timer.current = setTimeout(flush, 500);
        }}
        onBlur={flush}
        placeholder="Note…"
        aria-label="Note text"
        className="writing min-h-0 flex-1 resize-none bg-transparent p-2 text-sm leading-snug outline-none placeholder:text-black/40"
      />

      {/* resize grip: a folded corner */}
      <div
        onPointerDown={(e) => begin(e, 'resize')}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        aria-hidden
        className="absolute bottom-0 right-0 size-4 cursor-nwse-resize touch-none"
        style={{ background: 'linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.3) 50%)' }}
      />
    </motion.div>
  );
}