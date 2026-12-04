import Dexie, { type Table } from 'dexie';
import type { User, Section, Page, Goal, GoalLog, WorkoutLog, StickyNote } from '@/types/models';

export class JournalDB extends Dexie {
  users!: Table<User, string>;
  sections!: Table<Section, string>;
  pages!: Table<Page, string>;
  goals!: Table<Goal, string>;
  goalLogs!: Table<GoalLog, string>;
  workoutLogs!: Table<WorkoutLog, string>;
  stickyNotes!: Table<StickyNote, string>;

  constructor() {
    super('journal');
    this.version(1).stores({
      users: 'id',
      sections: 'id, order',
      pages: 'id, sectionId, date, updatedAt',
      goals: 'id, archived',
      goalLogs: 'id, goalId, date, [goalId+date]',
      workoutLogs: 'id, date, exercise',
      stickyNotes: 'id, pageId',
    });

    this.version(2).stores({
      workoutLogs: 'id, date, exercise, pageId',
    });
  }
}

// IndexedDB only exists in the browser; Next renders on the server first.
export const db = typeof window !== 'undefined' ? new JournalDB() : (null as unknown as JournalDB);