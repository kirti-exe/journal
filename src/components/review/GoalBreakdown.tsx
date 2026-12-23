'use client';
import { useReview } from "@/hooks/useJournalData";

export function GoalBreakdown({ start }: { start: Date }) {
    const { goalRows, days } = useReview(start);
    const sorted = [...goalRows].sort((a, b) => b.done / b.scheduled - a.done / a.scheduled || a.title.localeCompare(b.title));

    // Best day = most goals done, ignoring days with nothing done.
    const best = days.filter((d) => !d.future && d.done > 0).sort((a, b) => b.done - a.done)[0];

    return (
        <section aria-label="Goal breakdown">
            <h2 className="mb-6 font-serif text-2xl">By goal</h2>

            {sorted.length === 0 ? (
                <p className="text-sm text-muted">No goals were schedled this week. Add some on the Goals page.</p>
            ):(
                <ul className="flex flex-col gap-5">
                    {sorted.map((g) => (
                        <li key={g.id}>
                            <div className="mb-1.5 flex items-baseline justify-between gap-4">
                                <span className="writing">{g.title}</span>
                                <span className="shrink-0 text-sm text-muted">{g.done} of {g.scheduled}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-paperLine" role="img" aria-label={`${g.done} of ${g.scheduled} days`}>
                                <div className="h-full rounded-full bg-fg transition=[width] duration-500" style={{ width: `${(g.done / g.scheduled) * 100}%`}} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {best && (
                <p className="mt-10 border-t border-paperLine pt-4 text-sm text-muted">
                    Best day: <span className="text-fg">{best.date.toLocaleDateString('en', { weekday: 'long' })}</span>, with {best.done} of {best.total} goals.
                </p>
            )}
        </section>
    );
}