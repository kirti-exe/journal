import type { Page } from "@/types/models";

type Mood = NonNullable<Page['mood']>;
export const MOODS = ['Awful', 'Low', 'Okay', 'Good', 'Great'] as const;

export function MoodPicker({ value, onChange }: { value?: Mood; onChange: (v?: Mood) => void }) {
    return (
        <div className="flex items-center gap-2" role="radiogroup" aria-label="Mood">
            <span className="text-xs text-muted">Mood</span>
            {MOODS.map((label, i) => {
                const n = (i + 1) as Mood;
                const on = value === n;
                return (
                    <button
                        key={label}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={label}
                        title={label}
                        onClick={() => onChange(on ? undefined : n)} // Click again to clear
                        className={`size-6 rounded-full border text-[11px] transition-colors duration-200 ${
                            on ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:border-fg'
                        }`}
                    >
                        {n}
                    </button>
                );
            })}
            {value && <span className="text-xs text-muted">{MOODS[value - 1]}</span>}
        </div>
    );
}