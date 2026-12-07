'use client';
import { useState } from "react";
import { useGoals } from "@/hooks/useJournalData";
import { repo } from "@/lib/db/repository";
import { WeekdayPicker } from "./WeekdayPicker";

export function GoalsManager() {
    const goals = useGoals();
    const [title, setTitle] = useState('');
    const [days, setDays] = useState<number[]>([]);
    const [confirmId, setConfirmId] = useState<string | null>(null);

    return (
        <section aria-label="Goals">
            <h2 className="mb-1 font-serif text-2xl">Goals</h2>
            <p className="mb-6 text-sm text-mutted">Choose no days for a goal that repeats every day.</p>

            {goals.length === 0 && <p className="mb-6 text-sm text-muted">No goals yet. Add your first one below.</p>}

            <ul>
                {goals.map((g) => (
                    <li
                        key={g.id}
                        className="flex flex-col gap-3 border-b border-paperLine py-4"
                        onMouseLeave={() => setConfirmId(null)}
                    >
                        <div className="flex items-center gap-3">
                            <input
                                aria-label="Goal name"
                                defaultValue={g.title}
                                onBlur={(e) => repo.updateGoal(g.id, { title: e.target.value.trim() || g.title })}
                                className="writing min-w-0 flex-1 bg-transparent leading-none outline-none"
                            />
                            {confirmId === g.id ? (
                                <button
                                    type="button"
                                    className="text-xs"
                                    onClick={() => repo.removeGoal(g.id).catch((err) => console.error('Delete failed:', err))}
                                >
                                    Delete with history?
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="text-xs text-muted transition-colors duration-200 hover:text-fg"
                                    onClick={() => setConfirmId(g.id)}
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                        <WeekdayPicker days={g.days} onChange={(d) => repo.updateGoal(g.id, { days: d })} />
                    </li>
                ))}
            </ul>

            <form
                className="mt-6 flex flex-col gap-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    if(!title.trim()) return;
                    repo.addGoal(title.trim(), days);
                    setTitle('');
                    setDays([]);
                }}
            >
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Write a new goal…"
                    className="writing w-full border-b border-paperLine bg-transparent py-2 outline-none placeholder:text-muted/60"
                />
                <WeekdayPicker days={days} onChange={setDays} />
                <button
                    type="submit"
                    disabled={!title.trim()}
                    className="self-start rounded-md border border-line px-3 py-1.5 text-sm transition-colors duration-200 hover:bg-surface disabled:text-muted disabled:hover:bg-transparent"
                >
                    Add goal
                </button>
            </form>
        </section>
    )
}