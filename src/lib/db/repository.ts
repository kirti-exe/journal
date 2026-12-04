import { db } from './dexie';
import { TEMPLATES } from '../templates';
import type { User, Goal, GoalLog, Section, SectionKind, Page } from '@/types/models';

/**
 * The UI talks ONLY to this interface, never to Dexie directly.
 * For Supabase later, write a second class that implements it.
 */
export interface JournalRepository {
  // user
  getUser(): Promise<User>;
  saveUser(patch: Partial<Omit<User, 'id'>>): Promise<void>;

  // goals
  addGoal(title: string, days?: number[]): Promise<void>;
  setGoalDone(goalId: string, date: string, done: boolean): Promise<void>;
  removeGoal(goalId: string): Promise<void>;

  // sections
  ensureDefaultSections(): Promise<void>;
  addSection(kind: SectionKind, title?: string): Promise<void>;
  updateSection(id: string, patch: Partial<Pick<Section, 'title' | 'color'>>): Promise<void>;
  moveSection(id: string, dir: -1 | 1): Promise<void>;
  removeSection(id: string): Promise<void>;
}

const uid = () => crypto.randomUUID();

const DEFAULT_USER: User = {
  id: 'me',
  name: '',
  quote: '',
  theme: 'system',
  accent: '#4f46e5',
  coverColor: '#1f1f1f',
  createdAt: 0,
  updatedAt: 0,
};

class LocalRepository implements JournalRepository {
  // ---------- user ----------
  async getUser() {
    return (await db.users.get('me')) ?? DEFAULT_USER;
  }

  async saveUser(patch: Partial<Omit<User, 'id'>>) {
    const cur = await this.getUser();
    const now = Date.now();
    await db.users.put({ ...cur, ...patch, createdAt: cur.createdAt || now, updatedAt: now });
  }

  // ---------- goals ----------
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

  // ---------- sections ----------
  private newPage(sectionId: string, kind: SectionKind, title: string): Page {
    const now = Date.now();
    return {
      id: uid(),
      sectionId,
      title,
      content: TEMPLATES[kind].content,
      plainText: '',
      tags: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  async ensureDefaultSections() {
    // One transaction, so React StrictMode's double effect can't seed twice.
    await db.transaction('rw', db.sections, db.pages, async () => {
      if ((await db.sections.count()) > 0) return;
      await this.addSection('daily');
      await this.addSection('free');
    });
  }

  async addSection(kind: SectionKind, title?: string) {
    const now = Date.now();
    const last = await db.sections.orderBy('order').last();
    const section: Section = {
      id: uid(),
      title: title || TEMPLATES[kind].label,
      kind,
      order: (last?.order ?? -1) + 1,
      createdAt: now,
      updatedAt: now,
    };
    await db.transaction('rw', db.sections, db.pages, async () => {
      await db.sections.add(section);
      // Daily sections get one page per date later; every other kind starts with one page.
      if (kind !== 'daily') await db.pages.add(this.newPage(section.id, kind, section.title));
    });
  }

  async updateSection(id: string, patch: Partial<Pick<Section, 'title' | 'color'>>) {
    await db.sections.update(id, { ...patch, updatedAt: Date.now() });
  }

  async moveSection(id: string, dir: -1 | 1) {
    await db.transaction('rw', db.sections, async () => {
      const list = await db.sections.orderBy('order').toArray();
      const i = list.findIndex((s) => s.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
      await db.sections.bulkPut(list.map((s, order) => ({ ...s, order, updatedAt: Date.now() })));
    });
  }

  async removeSection(id: string) {
    await db.transaction('rw', [db.sections, db.pages, db.stickyNotes, db.workoutLogs], async () => {
      const pageIds = await db.pages.where('sectionId').equals(id).primaryKeys();
      await db.stickyNotes.where('pageId').anyOf(pageIds).delete();
      await db.workoutLogs.where('pageId').anyOf(pageIds).delete();
      await db.pages.bulkDelete(pageIds);
      await db.sections.delete(id);
    });
  }
}

export const repo: JournalRepository = new LocalRepository();