'use client';
import { useMemo, useRef, useState } from 'react';
import { useGoalLogs, useGoals } from '@/hooks/useJournalData';
import { dateKey } from '@/lib/date';

type Day = { key: string; row: number; lvl: number; text: string };
type Month = { name: string; days: Day[] };

const level = (done: number, total: number) => {
  if (!total || !done) return 0;
  const r = done / total;
  return r >= 1 ? 4 : r > 0.66 ? 3 : r > 0.33 ? 2 : 1;
};

export function Heatmap() {
  const goals = useGoals();
  const logs = useGoalLogs();
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  const months = useMemo(() => {
    const doneBy = new Map<string, Set<string>>();
    logs.forEach((l) => {
      if (!l.done) return;
      if (!doneBy.has(l.date)) doneBy.set(l.date, new Set());
      doneBy.get(l.date)!.add(l.goalId);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const year = today.getFullYear();
    const out: Month[] = [];

    // January up to the current month. Future months do not exist yet.
    for (let m = 0; m <= today.getMonth(); m++) {
      // The current month stops at today, so it grows one square a day.
      const last = m === today.getMonth() ? today.getDate() : new Date(year, m + 1, 0).getDate();
      const days: Day[] = [];
      for (let n = 1; n <= last; n++) {
        const d = new Date(year, m, n);
        const key = dateKey(d);
        const scheduled = goals.filter(
          (g) => g.createdAt <= d.getTime() + 86400000 && (!g.days.length || g.days.includes(d.getDay())),
        );
        const done = scheduled.filter((g) => doneBy.get(key)?.has(g.id)).length;
        const when = d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
        days.push({
          key,
          row: d.getDay() + 1,
          lvl: level(done, scheduled.length),
          text: scheduled.length ? `${when}: ${done} of ${scheduled.length} goals` : `${when}: no goals`,
        });
      }
      out.push({ name: new Date(year, m, 1).toLocaleString('en', { month: 'long' }), days });
    }
    return out;
  }, [goals, logs]);

  const show = (e: React.SyntheticEvent<HTMLElement>, text: string) => {
    const c = e.currentTarget.getBoundingClientRect();
    const w = wrap.current!.getBoundingClientRect();
    setTip({ x: c.left - w.left + c.width / 2, y: c.top - w.top, text });
  };

  return (
    <div ref={wrap} className="relative" onMouseLeave={() => setTip(null)}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 xl:grid-cols-4">
        {months.map((m) => (
          <div key={m.name}>
            <h3 className="mb-2 text-xs text-muted">{m.name}</h3>
            <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
              {m.days.map((d, i) => (
                <div
                  key={d.key}
                  onMouseEnter={(e) => show(e, d.text)}
                  className="size-[13px] rounded-[2px] border border-line transition-colors duration-300"
                  style={{
                    background: `var(--heat-${d.lvl})`,
                    borderColor: d.lvl ? 'transparent' : undefined,
                    gridRowStart: i === 0 ? d.row : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-1.5 text-xs text-muted">
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className="size-[11px] rounded-[2px] border border-line"
            style={{ background: `var(--heat-${l})`, borderColor: l ? 'transparent' : undefined }} />
        ))}
        More
      </div>

      {tip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded border border-line bg-surface px-2 py-1 text-xs shadow"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}