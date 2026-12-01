import { db } from './dexie';
import type { User, Goal, GoalLog } from '@/types/models';

/**
 * The UI talks ONLY to this interface, never to Dexie directly.
 * For Supabase later, write a second class that implements it.
 */
export interface JournalRepository {
  getUser(): Promise<User>;
  saveUser(patch: Partial<Omit<User, 'id'>>): Promise<void>;
  addGoal(title: string, days?: number[]): Promise<void>;
  setGoalDone(goalId: string, date: string, done: boolean): Promise<void>;
  removeGoal(goalId: string): Promise<void>;
}

const uid = () => crypto.randomUUID();

const DEFAULT_USER: User = {
  id: 'me', name: '', quote: '', theme: 'system',
  accent: '#4f46e5', coverColor: '#1f1f1f', createdAt: 0, updatedAt: 0,
};

class LocalRepository implements JournalRepository {
  async getUser() {
    return (await db.users.get('me')) ?? DEFAULT_USER;
  }

  async saveUser(patch: Partial<Omit<User, 'id'>>) {
    const cur = await this.getUser();
    const now = Date.now();
    await db.users.put({ ...cur, ...patch, createdAt: cur.createdAt || now, updatedAt: now });
  }

  async addGoal(title: string, days: number[] = []) {
    const now = Date.now();
    const goal: Goal = { id: uid(), title, days, archived: false, createdAt: now, updatedAt: now };
    await db.goals.add(goal);
  }

  async setGoalDone(goalId: string, date: string, done: boolean) {
    const existing = await db.goalLogs.where('[goalId+date]').equals([goalId, date]).first();
    const log: GoalLog = { id: existing?.id ?? uid(), goalId, date, done, updatedAt: Date.now() };
    await db.goalLogs.put(log);
  }

  async removeGoal(goalId: string) {
    await db.transaction('rw', db.goals, db.goalLogs, async () => {
      await db.goals.delete(goalId);
      await db.goalLogs.where('goalId').equals(goalId).delete();
    });
  }
}

export const repo: JournalRepository = new LocalRepository();