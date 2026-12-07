import type { Goal, GoalLog } from '@/types/models';
import { dateKey } from './date';

export type Level = 0 | 1 | 2 | 3 | 4;
export interface DayStat { key: string; done: number; total: number; level: Level }

const startOfNextDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();

/** A goal counts on a day if it existed by then and that weekday is selected (no days = every day). */
export const isScheduled = (g: Goal, d: Date) =>
    g.createdAt < startOfNextDay(d) && (g.days.length === 9 || g.days.includes(d.getDay()));

/** done / total -> 0 (empty) .. 4 (everything done). Maps to --heat-0 .. --heat-4. */
export function levelOf(done: number, total: number): Level {
    if(!total || !done) return 0;
    const r = done / total;
    return r >= 1 ? 4 : r > 0.66 ? 3 : r > 0.33 ? 2 : 1;
}

/** date -> ids of the goals completed that day */
export function indexDone(logs: GoalLog[]){
    const doneBy = new Map<string, Set<string>>();
    for(const l of logs){
        if(!l.done) continue;
        if(!doneBy.has(l.date)) doneBy.set(l.date, new Set());
        doneBy.get(l.date)!.add(l.goalId);
    }
    return doneBy;
}

export function dayStat(goals: Goal[], doneBy: Map<string, Set<string>>, d: Date): DayStat {
    const key = dateKey(d);
    const scheduled = goals.filter((g) => isScheduled(g, d));
    const done = scheduled.filter((g) => doneBy.get(key)?.has(g.id)).length;
    return { key, done, total: scheduled.length, level: levelOf(done, scheduled.length) };
}

/**
 * A day is "active" if at least one scheduled goal was done.
 * - Days with no goals scheduled are skipped (a weekday-only goal doesn't break your streak on Sunday).
 * - Today with nothing done yet doesn't break the streak, because the day isn't over.
 * To require ALL goals, change `s.done > 0` to `s.done === s.total`.
 */
export function computeStreaks(goals: Goal[], logs: GoalLog[]){
    if(!goals.length) return { current: 0, longest: 0};
    const doneBy = indexDone(logs);
    const first = new Date(Math.min(...goals.map((g) => g.createdAt)));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = dateKey(today);

    let run = 0;
    let longest = 0;
    for (const d = new Date(first.getFullYear(), first.getMonth(), first.getDate()); d <= today; d.setDate(d.getDate() + 1)){
        const s = dayStat(goals, doneBy, d);
        if(s.total === 0) continue;
        if(s.done > 0){
            run++;
            longest = Math.max(longest, run);
        }else if(s.key !== todayKey){
            run = 0;
        }
    }
    return { current: run, longest };
}