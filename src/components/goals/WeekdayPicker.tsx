const LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Selected weekdays. An empty selection means every day. */
export function WeekdayPicker({ days, onChange }: { days: number[]; onChange: (days: number[]) => void}) {
    const toggle = (n: number) => 
        onChange(days.includes(n) ? days.filter((d) => d !== n) : [...days, n].sort());

    return (
        <div className="flex items-center gap-3">
            <div className="flex gap-1" role="group" aria-label="Repeat on">
                {LABELS.map((label, n) => (
                    <button
                        key={n}
                        type="button"
                        aria-pressed={days.includes(n)}
                        aria-label={NAMES[n]}
                        onClick={() => toggle(n)}
                        className={`size-6 rounded-full border text-[11px] transition-colors duration-200 ${
                            days.includes(n) ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:border-fg'
                        }`}     
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    )
}