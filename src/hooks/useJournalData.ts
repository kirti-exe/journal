'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import { repo } from '@/lib/db/repository';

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
    return useLiveQuery(() => db.workoutLogs.where('date').equals(date).toArray(), [date], []);
}