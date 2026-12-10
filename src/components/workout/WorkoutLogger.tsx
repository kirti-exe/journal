'use client';
import { useState } from "react";
import type { WorkoutLog, WorkoutSet } from "@/types/models";
import { useExerciseNames, useWorkoutLogsOn } from "@/hooks/useJournalData";
import { repo } from "@/lib/db/repository";
import { dateKey, parseKey } from "@/lib/date";

// Inputs hold strings while you type, so you can clear a field without it snapping back to 0
type Row = { w: string; r: string };
const toRow = (s: WorkoutSet): Row => ({ w: s.weight ? String(s.weight) : '', r: s.reps ? String(s.reps) : ''});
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

    return (
        <section aria-label="Workout log">
            <div className="mb-6 flex flex-wrap items-center justofy-between gap-2">
                <h2 className="font-serif text-2xl">Workout</h2>
                <div className="flex items-center gap-1">
                    <button type="button" className={NAV} onClick={() => shift(-1)} aria-label="Previous day">←</button>
                    <span className="min-w-36 text-center text-sm">
                        {parseKey(date).toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short'})}
                    </span>
                    <button type="button" className={NAV} onClick={() => shift(1)} disabled={date >= today} aria-label="Next day">→</button>
                    {date !== today && <button type="button" className={NAV} onClick={() => setDate(today)}>Today</button>}
                </div>
            </div>

            <div className="flex flex-col gap-8">
                {logs.length === 0 && <p className="text-sm tex-muted">Nothing logged for this day yet.</p>}
                {logs.map((log) => <WorkoutCard key={log.id} log={log} />)}
            </div>

            <form
                className="mt-8 flex items-end gap-3 border-t border-paperLine pt-6"
                onSubmit={(e) => { e.preventDefault(); add(); }}
            >
                <input 
                    list="exercise-names"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Add an exercise…"
                    className="writing min-w-0 flex-1 border-b border-paperLine bg-transparent py-2 outline-none focus:border-fg"
                />
                <datalist id="exercise-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
                <button
                    type="submit"
                    disabled={!name.trim()}
                    className="rounded-md border border-line px-3 py-1.5 text-sm transition-colors duration-200 hover:bg-surface disabled:text-muted disabled:hover:bg-transparent"                
                >
                    Add
                </button>
            </form>
        </section>
    );
}

function WorkoutCard({ log }: { log: WorkoutLog }){
    const [rows, setRows] = useState<Row[]>(() => log.sets.map(toRow));
    const [confirm, setConfirm] = useState(false);

    const save = (next: Row[]) => repo.updateWorkout(log.id, next.map(toSet));
    const edit = (i: number, key: keyof Row, v: string) =>
        setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: v} : r)));
    const addSet = () => {
        const last = rows[rows.length - 1];
        const next = [...rows, last ? { ...last } : { w: '', r: '' }]; // copy the last set: usually the same weight
        setRows(next);
        save(next);
    };
    const removeSet = (i: number) => {
        const next = rows.filter((_, j) => j !== i);
        setRows(next);
        save(next);
    };

    return (
        <article onMouseLeave={() => setConfirm(false)}>
            <header className="mb-2 flex items-baseline justify-between gap-4">
                <h3 className="writing text-lg">{log.exercise}</h3>
                {confirm ? (
                    <button type="button" className="text-xs" onClick={() => repo.removeWorkout(log.id)}>Remove exercise?</button>
                ) : (
                    <button type="button" className="text-xs text-muted transition-colors duration-200 hover:text-fg" onClick={() => setConfirm(true)}>
                        Remove
                    </button>
                )}
            </header>

            <div className="grid grid-cols-[2rem_auto_auto_1fr] items-center gap-x-4 gap-y-1 text-sm">
                <span className="text-xs text-muted">Set</span>
                <span className="text-center text-xs text-muted">Weight</span>
                <span className="text-center text-xs text-muted">Reps</span>
                <span />
                {rows.map((r, i) => (
                    <div key={i} className="contents">
                        <span className="text-muted">{i + 1}</span>
                        <input inputMode="decimal" aria-label={`Set ${i+1} weight`} value={r.w} placeholder="0"
                            onChange={(e) => edit(i, 'w', e.target.value)} onBlur={() => save(rows)} className={NUM} />
                        <input inputMode="numeric" aria-label={`Set ${i+1} reps`} value={r.r} placeholder="0"
                            onChange={(e) => edit(i, 'r', e.target.value)} onBlur={() => save(rows)} className={NUM} />
                        <button type="button" aria-label={`Remove set ${i + 1}`} onClick={() => removeSet(i)}
                            className="justify-self-start text-xs text-muted transition-colors duration-200 hover:text-fg">×</button>
                    </div>
                ))}
            </div>

            <button type="button" onClick={addSet} className="mt-3 text-xs text-muted transition-colors duration-200 hover:text-fg">
                Add set
            </button>
        </article>
    );
}