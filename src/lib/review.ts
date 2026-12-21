import type { Goal, GoalLog, Page, WorkoutLog } from "@/types/models";
import { dateKey } from "./date";
import { dayStat, indexDone, isScheduled, type Level } from "./goals";

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const startOfWeek = (d: Date) => addDays(d, -d.getDay()); // Sunday

export interface ReviewDay {
    key: string;
    date: Date;
    level: Level;
    done: number;
    total: number;
    journaled: boolean;
    mood?: number;
    future: boolean;
}
export interface GoalRow { id: string; title: string; done: number; scheduled: number }
export interface Review {
    days: ReviewDay[];
    done: number;
    scheduled: number;
    percent: number | null; // null when  nothing was scheduled
    journaled: number;
    elapsed: number; // days of this week that have started
    avgMood: number | null;
    workoutDays: number;
    exercises: number;
    goalRows: GoalRow[];
}

export function computeReview(
    goals: Goal[], logs: GoalLog[], pages: Page[], workouts: WorkoutLog[], start: Date,
): Review {
    const doneBy = indexDone(logs);
    const todayKey = dateKey();

    const days: ReviewDay[] = Array.from({ length: 7 },  (_, i) => {
        const date = addDays(start, i);
        const s = dayStat(goals, doneBy, date);
        const page = pages.find((p) => p.date == s.key);
        return {
            ...s,
            date,
            journaled: !!page?.plainText.trim(),
            mood: page?.mood,
            future: s.key > todayKey,
        };
    });
    const past = days.filter((d) => !d.future);

    const goalRows: GoalRow[] = goals
        .map((g) => {
            const mine = past.filter((d) => isScheduled(g, d.date));
            return {
                id: g.id,
                title: g.title,
                scheduled: mine.length,
                done: mine.filter((d) => doneBy.get(d.key)?.has(g.id)).length,
            };
        })
        .filter((r) => r.scheduled > 0);
    
    const done = goalRows.reduce((n, r) => n + r.done, 0);
    const scheduled = goalRows.reduce((n, r) => n + r.scheduled, 0);
    const moods = pages.map((p) => p.mood).filter((m): m is NonNullable<Page['mood']> => !!m);

    return {
        days,
        done,
        scheduled,
        percent: scheduled ? Math.round((done / scheduled) * 100) : null,
        journaled: past.filter((d) => d.journaled).length,
        elapsed: past.length,
        avgMood: moods.length ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length)  * 10) / 10 : null,
        workoutDays: new Set(workouts.map((w) => w.date)).size,
        exercises: workouts.length,
        goalRows,
    };
}