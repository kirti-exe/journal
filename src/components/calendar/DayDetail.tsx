'use client';
import { useGoalLogs, useGoals, usePagesBetween, useWorkoutLogsOn } from '@/hooks/useJournalData';
import { repo } from '@/lib/db/repository';
import { dateKey, parseKey } from '@/lib/date';
import { indexDone, isScheduled } from '@/lib/goals';
import { MOODS } from '../ui/MoodPicker';

const H = 'mb-2 text-sm text-muted';

export function DayDetail({ date, onOpenEntry }: { date: string; onOpenEntry: (date: string) => void }) {
    const goals = useGoals();
    const logs = useGoalLogs();
    const pages = usePagesBetween(date, date);
    const workouts = useWorkoutLogsOn(date);

    const d = parseKey(date);
    const future = date > dateKey();
    const scheduled = goals.filter((g) => isScheduled(g, d));
    const doneIds = indexDone(logs).get(date);
    const doneCount = scheduled.filter((g) => doneIds?.has(g.id)).length;

    const page = pages[0];
    const text = page?.plainText.trim();

    return (
        <section aria-label="Selected day" className="flex flex-col gap-8">
            <h2 className="font-serif text-2xl">
                {d.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
        
            <div>
                <h3 className={H}>Journal Entry</h3>
                {text ? (
                    <p className="writing mb-3 line-clamp-6 whitespace-prg-line">{text}</p>
                ) : (
                    <p className="mb-3 text-sm text-muted">{future ? 'Nothing written yet.' : 'No entry for this day.'}</p>
                )}
                <button
                    type="button"
                    onClick={() => onOpenEntry(date)}
                    className="rounded-md border border-line px-3 py-1.5 text-sm transition-colors duration-200 hover:bg-surface"    
                >
                    {text ? 'Open entry' : 'Write entry'}
                </button>
            </div>

            <div>
                <h3 className={H}>Mood</h3>
                <p className={page?.mood ? 'writing' : 'text-sm text-muted'}>
                    {page?.mood ? `${page.mood} of 5, ${MOODS[page.mood - 1].toLowerCase()}` : 'Not recorded.'}
                </p>
            </div>

            <div>
                <h3 className={H}>Goals{scheduled.length > 0 && `: ${doneCount} of ${scheduled.length}`}</h3>
                {scheduled.length === 0 ? (
                    <p className="text-sm text-muted">No goals scheduled.</p>
                ) : (
                    <ul>
                        {scheduled.map((g) => (
                            <li key={g.id} className="flex h-10 items-center gap-3 border-b border-paperLine">
                                <input
                                    type="checkbox"
                                    checked={!!doneIds?.has(g.id)}
                                    disabled={future}
                                    onChange={(e) => repo.setGoalDone(g.id, date, e.target.checked)}
                                    className="size-4 shrink-0 cursor-pointer appearance-none rounded-[3px] border border-fg/60 transition-colors duration-200 checked:bg-fg disabled:cursor-not-allowed disabled:opacity-40"
                                />
                                <span className={`writing leading-none ${doneIds?.has(g.id) ? 'text-muted line-through' : ''}`}>{g.title}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div>
                <h3 className={H}>Workout</h3>
                {workouts.length === 0 ? (
                    <p className="text-sm text-muted">No workouts logged.</p>
                ) : (
                    <ul>
                        {workouts.map((w) => (
                            <li key={w.id} className="flex items-baseline justfy-between gap-4 border-b border-paperLine py-2">
                                <span className="writing">{w.exercise}</span>
                                <span className="text-sm text-muted">{w.sets.map((s) => `${s.weight}x${s.reps}`).join(', ')}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}