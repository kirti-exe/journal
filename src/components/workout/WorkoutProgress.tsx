'use client';
import { useState } from "react";
import { useExerciseHistory, useExerciseNames } from "@/hooks/useJournalData";
import { LineChart, type Point } from "./LineChart";

type Metric = 'top' | 'volume';
const METRICS: { id: Metric; name: string; label: string }[] = [
    { id: 'top', name: 'Top weight', label: 'top weight' },
    { id: 'volume', name: 'Volume', label: 'total volume (weight x reps'},
];

export function WorkoutProgress() {
    const names = useExerciseNames();
    const [picked, setPicked] = useState('');
    const [metric, setMetric] = useState<Metric>('top');
    
    const exercise = names.includes(picked) ? picked : (names[0] ?? '');
    const history = useExerciseHistory(exercise);

    // One value per day. Two entries of the same exercise on one day are combined.
    const byDate = new Map<string, number>();
    for(const log of history){
        const prev = byDate.get(log.date) ?? 0;
        byDate.set(
            log.date,
            metric == 'top'
                ? Math.max(prev, ...log.sets.map((s) => s.weight))
                : prev + log.sets.reduce((sum, s) => sum + s.weight * s.reps, 0),
        );
    }
    const points: Point[] = [...byDate].map(([date, value]) => ({ date, value })).filter((p) => p.value > 0);

    const best = points.length ? Math.max(...points.map((p) => p.value)) : 0;
    const latest = points.length ? points[points.length - 1].value : 0;

    return(
        <section aria-label="Progress">
            <h2 className="mb-6 font-serif text-2xl">Progress</h2>

            {names.length === 0 ? (
                <p className="text-sm text-muted">Log an exercise on the left and its progress will appear here.</p>
            ) : (
                <>
                    <div className="mb-6 flex flex-wrap items-center gap-4">
                        <select
                            aria-label="Exercise"
                            value={exercise}
                            onChange={(e) => setPicked(e.target.value)}
                            className="writing max-w-full rounded-md border border-line bg-paper px-2 py-1.5 text-sm outline-none focus:border-fg"
                        >
                            {names.map((n) => <option key={n} value={n}>{n}</option>)}
                        </select>

                        <div className="flex gap-1" role="group" aria-label="Measure">
                            {METRICS.map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={metric === m.id}
                                    onClick={() => setMetric(m.id)}
                                    className={`rounded border px-2 py-1 text-xs transition-colors duration-200 ${
                                        metric === m.id ? 'border-fg' : 'border-line text-muted'
                                    }`}
                                >
                                    {m.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {points.length === 0 ? (
                        <p className="text-sm text-muted">Add weight and reps to a set to start the chart.</p>
                    ) : (
                        <>
                            <LineChart points={points} label={METRICS.find((m) => m.id === metric)!.label} />
                            <dl className="mt-6 flex gap-8 border-t border-paperLine pt-4">
                                <Stat name="Best" value={best} />
                                <Stat name="Latest" value={latest} />
                                <Stat name="Sessions" value={points.length} />
                            </dl>
                        </>
                    )}
                </>
            )}
        </section>
    );
}

function Stat({ name, value }: { name: string; value: number }){
    return (
        <div>
            <dt className="text-xs text-muted">{name}</dt>
            <dd className="font-serif text-2xl">{Math.round(value * 10) / 10}</dd>
        </div>
    );
}