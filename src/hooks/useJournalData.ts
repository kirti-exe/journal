'use client';
import { useMemo } from 'react';
import { dateKey } from '@/lib/date';
import { addDays, computeReview } from '@/lib/review';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import { repo } from '@/lib/db/repository';
import type { SectionKind, StickyNote, WorkoutLog } from '@/types/models';
import { searchPages, type Hit } from '@/lib/search';

export function useUser() { return useLiveQuery(() => repo.getUser(), []); }
export function useGoals() { return useLiveQuery(() => db.goals.filter((g) => !g.archived).toArray(), [], []); }
export function useGoalLogs() { return useLiveQuery(() => db.goalLogs.toArray(), [], []); } 
export function useSections() {
    return useLiveQuery(() => db.sections.orderBy('order').toArray(), [], []);
}

export function usePagesBetween(from: string, to: string){
    return useLiveQuery(() => db.pages.where('date').between(from, to, true, true).toArray(), [from, to], []);
}

export function useWorkoutLogsOn(date: string){
    return useLiveQuery(() => db.workoutLogs.where('date').equals(date).sortBy('createdAt'), [date], [] as WorkoutLog[]);
}

/** Every exercise name you have ever logged (for suggestions and the chart picker). */
export function useExerciseNames() {
    return useLiveQuery(
        () => db.workoutLogs.orderBy('exercise').uniqueKeys().then((k) => k as string[]),
        [],
        [] as string[],
    );
}

export function useExerciseHistory  (exercise: string){
    return useLiveQuery(
        () => (exercise ? db.workoutLogs.where('exercise').equals(exercise).sortBy('date') : Promise.resolve([] as WorkoutLog[])),
        [exercise],
        [] as WorkoutLog[],
    );
}

/** What kind of section a page belongs to, undefined = still loading, null = not found. */
export function usePageKind(pageId: string | null) {
    return useLiveQuery(async (): Promise<SectionKind | null> => {
        if(!pageId) return null;
        const page = await db.pages.get(pageId);
        const section = page ? await db.sections.get(page.sectionId) : undefined;
        return section?.kind ?? null;
    }, [pageId]);
}

export function useStickyNotes(pageId: string) {
  return useLiveQuery(
    () => db.stickyNotes.where('pageId').equals(pageId).toArray(),
    [pageId],
    [] as StickyNote[],
  );
}

export function useSearch(query: string, tag: string){
    return useLiveQuery(() => searchPages(query, tag), [query, tag], [] as Hit[]);
}

export function useTagCounts(){
    return useLiveQuery(
        async () => {
            const counts = new Map<string, number>();
            await db.pages.each((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
            return Array.from(counts, ([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag));
        },
        [],
        [] as { tag: string; n: number }[],
    );
}

export function useWorkoutLogsBetween(from: string, to: string){
    return useLiveQuery(() => db.workoutLogs.where('date').between(from, to, true, true).toArray(), [from, to], [] as WorkoutLog[]);
}

/** Everything the weekly review shows, for the week starting on `start`. */
export function useReview(start: Date){
    const goals = useGoals();
    const logs = useGoalLogs();
    const from = dateKey(start);
    const to = dateKey(addDays(start, 6));
    const pages = usePagesBetween(from, to);
    const workouts = useWorkoutLogsBetween(from, to);
    return useMemo(
        () => computeReview(goals, logs, pages, workouts, start),
        // `from` stands in for `start`, because a  new Date object every render would recompute needlesslly
        // eslint-disable-next-liine react-hooks/exhaustive-deps
        [goals, logs, pages, workouts, from],
    );
}