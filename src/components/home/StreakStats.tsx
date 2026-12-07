'use client';
import { useMemo } from 'react';
import type { User } from '@/types/models';
import { useGoalLogs, useGoals } from '@/hooks/useJournalData';
import { computeStreaks } from '@/lib/goals';
import { repo } from '@/lib/db/repository';

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export function StreakStats({ user }: { user: User }) {
  const goals = useGoals();
  const logs = useGoalLogs();
  const { current, longest } = useMemo(() => computeStreaks(goals, logs), [goals, logs]);

  return (
    <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-paperLine pt-6">
      <dl className="flex gap-8">
        <div>
          <dt className="text-xs text-muted">Current streak</dt>
          <dd className="font-serif text-2xl">{days(current)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Longest streak</dt>
          <dd className="font-serif text-2xl">{days(longest)}</dd>
        </div>
      </dl>

      <label className="flex items-center gap-3 text-xs text-muted">
        Heatmap color
        <input
          type="color"
          value={user.accent}
          onChange={(e) => repo.saveUser({ accent: e.target.value })}
          className="h-6 w-10 cursor-pointer rounded border border-line bg-transparent"
        />
      </label>
    </div>
  );
}