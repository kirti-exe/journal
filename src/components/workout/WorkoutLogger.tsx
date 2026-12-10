'use client';
import { useState } from "react";
import type { WorkoutLog, WorkoutSet } from "@/types/models";
import { useExerciseHistory, useWorkoutLogsOn } from "@/hooks/useJournalData";
import { repo } from "@/lib/db/repository";
import { dateKey, parseKey } from "@/lib/date";

// Inputs hold strings while you type, so you can clear a field without it snapping back to 0
type Row = { w: string; r: string };
const toRow = (s: WorkoutSet): Row => ({ w: s.weight ? String(s.weight) : '', r: s.reps ? stringify(s.reps) : ''});
const toSet = (r: Row): WorkoutSet => ({ weight: parseFloat(r.w) || 0, reps: parseInt(r.r, 10) || 0 });

const NUM = 'w-20 border-b border-paperLine bg-transparent py-1 text-center outline-none focus:border-fg';
const NAV = 'rounded px-2 py-1 text-sm text-muted transition-colors duration-200 hover:text-fg disabled:opacity-30 disabled:hover:text-muted';

export function WorkoutLogger({ pageId }: { pageId: string }) {
    const [date, setDate] = useState(dateKey());
    const [name, setName] = useState('');
    const logs = useWorkoutLogsOn(date);
    const names = useExerciseNames();
    const today = dateKey();

    const shift = (n: number) => {
        const d = parseKey(date);
        d.setDate(d.getDate() + n);
        setDate(dateKey(d));
    };

    const add = () => {
        const typed = name.trim();
        if(!typed) return;
        // Reuse an exisiting spelling ("bench press" vs "Bench Press") so the chart keeps one line.
        const exercise = names.find((n) => n.toLowerCase() === typed.toLowerCase()) ?? typed;
        repo.addWorkout(date, exercise, pageId);
        setName('');
    };
}