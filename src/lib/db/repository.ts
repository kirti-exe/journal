import { db } from './dexie';
import { TEMPLATES } from '../templates';
import type { User, Goal, GoalLog, Section, SectionKind, Page, WorkoutSet, StickyNote, CarryOver } from '@/types/models';
import { dateKey } from '../date';
import { uncheckedTasks } from '../tasks';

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
  updateGoal(id: string, patch: Partial<Pick<Goal, 'title' | 'days'>>): Promise<void>;

  // sections
  ensureDefaultSections(): Promise<void>;
  addSection(kind: SectionKind, title?: string): Promise<void>;
  updateSection(id: string, patch: Partial<Pick<Section, 'title' | 'color'>>): Promise<void>;
  moveSection(id: string, dir: -1 | 1): Promise<void>;
  removeSection(id: string): Promise<void>;

  addWorkout(date: string, exercise: string, pageId?: string): Promise<void>;
  updateWorkout(id: string, sets: WorkoutSet[]): Promise<void>;
  removeWorkout(id: string): Promise<void>;

  openSectionPage(sectionId: string): Promise<string>;
  getPage(id: string): Promise<Page | undefined>;
  savePage(id: string, content: unknown, plainText: string): Promise<void>;

  openDayPage(date: string): Promise<string>;
  setPageMood(id: string, mood: Page['mood']): Promise<void>;

  addNote(pageId: string, at: { x: number; y: number }): Promise<void>;
  updateNote(
    id: string,
    patch: Partial<Pick<StickyNote, 'text' | 'color' | 'x' | 'y' | 'w' | 'h' | 'z'>>,
  ): Promise<void>;
  removeNote(id: string): Promise<void>;

  setPageTags(id: string, tags: string[]): Promise<void>;

  findCarryOver(date: string): Promise<CarryOver | null>;
  makeCarried(pageId: string): Promise<void>;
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

  async updateGoal(id: string, patch: Partial<Pick<Goal, 'title' | 'days'>>) {
    await db.goals.update(id, { ...patch, updatedAt: Date.now() });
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

  async addWorkout(date: string, exercise: string, pageId?: string) {
    const now = Date.now();
    await db.workoutLogs.add({
      id: uid(), pageId, date, exercise,
      sets: [{ reps: 0, weight: 0}],
      createdAt: now, updatedAt: now,
    });
  }

  async updateWorkout(id: string, sets: WorkoutSet[]) {
    await db.workoutLogs.update(id, { sets, updatedAt: Date.now() });
  }

  async removeWorkout(id: string){
    await db.workoutLogs.delete(id);
  }

    async addNote(pageId: string, at: { x: number; y: number }) {
    const existing = await db.stickyNotes.where('pageId').equals(pageId).toArray();
    const stagger = (existing.length % 6) * 28; // so a new note never lands exactly on the last one
    await db.stickyNotes.add({
      id: uid(),
      pageId,
      text: '',
      color: 'b',
      x: Math.max(0, at.x - stagger),
      y: at.y + stagger,
      w: 200,
      h: 180,
      rotation: Math.round((Math.random() * 6 - 3) * 10) / 10, // -3° to +3°
      z: Math.max(0, ...existing.map((n) => n.z)) + 1,
      updatedAt: Date.now(),
    });
  }

  async updateNote(
    id: string,
    patch: Partial<Pick<StickyNote, 'text' | 'color' | 'x' | 'y' | 'w' | 'h' | 'z'>>,
  ) {
    await db.stickyNotes.update(id, { ...patch, updatedAt: Date.now() });
  }

  async removeNote(id: string) {
    await db.stickyNotes.delete(id);
  }

  /** Find or create the daily page for a date. Call inside a transaction. */
  private async dailyPage(sectionId: string, date: string) {
    const pages = await db.pages.where('sectionId').equals(sectionId).toArray();
    const found = pages.find((p) => p.date === date);
    if (found) return found.id;

    const [y, m, d] = date.split('-').map(Number);
    const title = new Date(y, m - 1, d).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
    const page: Page = { ...this.newPage(sectionId, 'daily', title), date };
    await db.pages.add(page);
    return page.id;
  }

  /** Returns the page id to show for a section, creating it if needed. */
  async openSectionPage(sectionId: string) {
    const section = await db.sections.get(sectionId);
    if (!section) throw new Error('Section not found');

    return db.transaction('rw', db.pages, async () => {
      if (section.kind === 'daily') return this.dailyPage(sectionId, dateKey());

      const [first] = await db.pages.where('sectionId').equals(sectionId).sortBy('createdAt');
      if (first) return first.id;
      const page = this.newPage(sectionId, section.kind, section.title);
      await db.pages.add(page);
      return page.id;
    });
  }

  /** The daily page for any date (used by the calendar). */
  async openDayPage(date: string) {
    return db.transaction('rw', db.sections, db.pages, async () => {
      let section = await db.sections.filter((s) => s.kind === 'daily').first();
      if (!section) {
        await this.addSection('daily');
        section = await db.sections.filter((s) => s.kind === 'daily').first();
      }
      return this.dailyPage(section!.id, date);
    });
  }

  async setPageMood(id: string, mood: Page['mood']) {
    await db.pages.update(id, { mood, updatedAt: Date.now() });
  }

  async setPageTags(id: string, tags: string[]){
    await db.pages.update(id, { tags, updatedAt: Date.now() });
  }

  /** The nearest earlier daily page that has unfinished tasks which were not carried yet. */
  async findCarryOver(date: string): Promise<CarryOver | null> {
    const earlier = await db.pages.where('date').below(date).reverse().limit(30).toArray();
    for(const p of earlier){
      if(p.carried) continue;
      const tasks = uncheckedTasks(p.content);
      if(tasks.length) return { pageId: p.id, title: p.title, tasks };
    }
    return null;
  }

  async markCarried(pageId: string){
    await db.pages.update(pageId, { carried: true });
  }

  async getPage(id: string) {
    return db.pages.get(id);
  }

  async savePage(id: string, content: unknown, plainText: string) {
    await db.pages.update(id, { content, plainText, updatedAt: Date.now() });
  }
}

export const repo: JournalRepository = new LocalRepository();