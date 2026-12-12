'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import { repo } from '@/lib/db/repository';
import type { SectionKind, StickyNote, WorkoutLog } from '@/types/models';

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

export function useStickyNotes(pageId: string){
    return useLiveQuery(
        () => db.stickyNotes.where('pageId').equals(pageId).toArray(),
        [pageId],
        [] as StickyNote[],
    );
}