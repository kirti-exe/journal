'use client';
import { useReview } from "@/hooks/useJournalData";
import { addDays, startOfWeek } from "@/lib/review";
import { MOODS } from "../ui/MoodPicker";

const NAV = 'rounded px-2 py-1 text-sm text-muted transition-colors duration-200 hover:text-fg disabled:opacity-30 disabled:hover:text-muted';
const short = (d: Date) => d.toLocaleDateString('en', { day: 'numeric', month: 'short' });

export function WeekReview({
    start, onWeek, onThisWeek,
}: { start: Date; onWeek: (delta: number) => void; onThisWeek: () => void }) {
    const r = useReview(start);
    const isThisWeek = start.getTime() === startOfWeek(new Date()).getTime();
    const end = addDays(start, 6);

    const stats = [
        { name: 'Goals done', value: r.percent === null ? 'None set' : `${r.percent}%`, note: r.scheduled ? `${r.done} of ${r.scheduled}` : '' },
        { name: 'Days journaled', value: `${r.journaled} of ${r.elapsed}`, note: '' },
        {
            name: 'Average mood',
            value: r.avgMood === null ? 'Not recorded' : `${r.avgMood}`,
            note: r.avgMood === null ? '' : MOODS[Math.round(r.avgMood) - 1].toLowerCase(),
        },
        {
            name: 'Workout',
            value: r.workoutDays === 0 ? 'None' : `${r.workoutDays} ${r.workoutDays === 1 ? 'day' : 'days'}`,
            note: r.exercises ? `${r.exercises} ${r.exercises === 1 ? 'exercise' : 'exercises'}` : '',
        },
    ];

    return (
        <section aria-label="Weekly review">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl">
                    {short(start)} to {short(end)}
                </h2>
                <div className="flex items-center gap-1">
                    <button type="button" className={NAV} onClick={() => onWeek(-1)} aria-label="Previous week">←</button>
                    <button type="button" className={NAV} onClick={onThisWeek} disabled={isThisWeek}>This week</button>
                    <button type="button" className={NAV} onClick={() => onWeek(1)} disabled={isThisWeek} aria-label="Next week">→</button>
                </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-6">
                {stats.map((s) => (
                    <div key={s.name} className="border-t border-paperLine pt-3">
                        <dt className="text-xs text-muted">{s.name}</dt>
                        <dd className="font-serif text-2xl">{s.value}</dd>
                        {s.note && <dd className="text-xs text-muted">{s.note}</dd>}
                    </div>
                ))}
            </dl>

            <h3 className="mb-3 mt-10 text-sm text-muted">Day by day</h3>
            <ol className="grid grid-cols-7 gap-1.5">
                {r.days.map((d) => (
                    <li
                      key={d.key}
                      className="flex flex-col items-center gap-1.5"
                      aria-label={`${d.date.toLocaleDateString('en', { weekday: 'long' })}: ${
                        d.future ? 'not yet' : d.total ? `${d.done} of ${d.total} goals` : 'no goals'
                        }${d.journaled ? ', journal entry' : ''}${d.mood ? `, mood ${d.mood}` : ''}`}  
                    >
                        <span className="text-xs text-muted">{d.date.toLocaleDateString('en', { weekday: 'narrow' })}</span>
                        <span
                            className={`h-12 w-full rounded-[3px] border transition-colors duration-300 ${d.future ? 'border-dashed border-line' : 'border-line'}`}
                            style={{ background: d.future ? 'transparent' : `var(--heat-${d.level})`, borderColor: d.level && !d.future ? 'transparent' : undefined }}
                        />
                        <span className={`size-1.5 round-full ${d.journaled ? 'bg-fg' : 'bg-transparent'}`} />\
                        <span className="h-4 text-xs text-muted">{d.mood ?? ''}</span>
                    </li>
                ))}
            </ol>
            <p className="mt-4 text-xs text-mutted">Shade shows goals done, the dot marks a journal entry, the number is your mood.</p>
        </section>
    );
}