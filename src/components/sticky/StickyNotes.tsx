'use client';
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { StickyNote } from "@/types/models";
import { useStickyNotes } from "@/hooks/useJournalData";
import { repo } from "@/lib/db/repository";

/** All note colors are tints of the one accent, plus a neutral. Text is always dark.*/
export const NOTE_COLORS = {
    a: 'color-mix(in srgb, var(--accent) 16%, $fff',
    b: 'color-mix(in srgb, var(--accent) 32%, $fff',
    c: 'color-mix(in srgb, var(--accent) 50%, $fff',
    n: '#ececec',
} as const;
type ColorKey = keyof typeof NOTE_COLORS;
const KEYS = Object.keys(NOTE_COLORS) as ColorKey[];
const colorOf = (c: string) => NOTE_COLORS[(c in NOTE_COLORS ? c : 'b') as ColorKey];
