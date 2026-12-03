'use client';
import { useState } from 'react';
import { useGoalLogs, useGoals } from '@/hooks/useJournalData';
import { repo } from '@/lib/db/repository';
import { dateKey } from '@/lib/date';

const ROW = 'flex h-10 items-center gap-3 border-b border-paperLine';

export function GoalsToday() {
  const goals = useGoals();
  const logs = useGoalLogs();
  const [title, setTitle] = useState('');

  const today = dateKey();
  const weekday = new Date().getDay();
  const todays = goals.filter((g) => !g.days.length || g.days.includes(weekday));
  const isDone = (id: string) => logs.some((l) => l.goalId === id && l.date === today && l.done);
  const blankLines = Math.max(0, 6 - todays.length - 1); // keep the page looking ruled

  return (
    <section aria-label="Today’s goals">
      <h2 className="mb-2 text-sm text-muted">Today’s goals</h2>

      <ul>
        {todays.map((g) => (
          <li key={g.id} className={`group ${ROW}`}>
            <input
              type="checkbox"
              checked={isDone(g.id)}
              onChange={(e) => repo.setGoalDone(g.id, today, e.target.checked)}
              className="size-4 shrink-0 cursor-pointer appearance-none rounded-[3px] border border-fg/60 transition-colors duration-200 checked:bg-fg"
            />
            <span className={`writing flex-1 leading-none ${isDone(g.id) ? 'text-muted line-through' : ''}`}>{g.title}</span>
            <button
              type="button"
              onClick={() => repo.removeGoal(g.id)}
              aria-label={`Delete ${g.title}`}
              className="text-xs text-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <form
        className={ROW}
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          repo.addGoal(title.trim());
          setTitle('');
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Write a goal…"
          className="writing w-full bg-transparent leading-none outline-none placeholder:text-muted/60"
        />
      </form>

      {Array.from({ length: blankLines }).map((_, i) => (
        <div key={i} className={ROW} aria-hidden />
      ))}
    </section>
  );
}