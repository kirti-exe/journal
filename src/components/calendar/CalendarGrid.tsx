'use client';
import { usePagesBetween } from '@/hooks/useJournalData';
import { dateKey } from '@/lib/date';

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface Props {
    month: Date;
    selected: string;
    onSelect: (key: string) => void;
    onMonth: (delta: number) => void;
    onToday: () => void;
}

export function CalendarGrid({ month, selected, onSelect, onMonth, onToday }: Props){
    const y = month.getFullYear();
    const m = month.getMonth();
    const count = new Date(y, m + 1, 0).getDate();
    const offset = new Date(y, m, 1).getDay();
    const today = dateKey();

    // A dot marks a day whose daily page has text in it.
    const pages = usePagesBetween(dateKey(new Date(y, m, 1)), dateKey(new Date(y, m, count)));
    const withEntry = new Set(pages.filter((p) => p.plainText.trim()).map((p) => p.date));

    const nav = 'rounded px-2 py-1 text-sm text-muted transition-colors duration-200 hover: text-fg';

    return (
        <section aria-label="Calendar">
            <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-2xl">{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2>
                <div className="flex items-center gap-1">
                    <button type="button" className={nav} onClick={() => onMonth(-1)} aria-label="Previous month">←</button>
                    <button type="button" className={nav} onClick={onToday}>Today</button>
                    <button type="button" className={nav} onClick={() => onMonth(1)} aria-label="Next month">→</button>
                </div>
            </div>

            <div className="mb-2 grid grid-cols-7 text-center  text-xs text-muted" aria-hidden>
                {WEEK.map((w, i) => <span key={i}>{w}</span>)}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: offset }).map((_, i) => <span key={`b${i}`}/>)}
                {Array.from({ length: count }, (_, i) => {
                    const key = dateKey(new Date(y, m, i + 1));
                    const isSel = key === selected;
                    const isToday = key  === today;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onSelect(key)}
                            aria-pressed={isSel}
                            aria-label={new Date(y, m, i + 1).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}
                            className={`flex h-14 flex-col items-center justify-center gap-1 rounded-md border text-sm transition-colors duration-200 ${
                            isSel ? 'border-fg bg-fg text-bg' : isToday ? 'border-fg' : 'border-transparent hover:border-line'
                            }`}
                        >
                            {i + 1}
                            <span className={`size-1 rounded-full ${withEntry.has(key) ? (isSel ? 'bg-bg' : 'bg-fg') : 'bg-transparent'}`} />
                        </button>
                    );
                })}
            </div>
        </section>
    )
}