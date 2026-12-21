export type ID = string;
export type ThemeMode = 'light' | 'dark' | 'system';

export interface User {
  id: ID;
  name: string;
  avatar?: string;          // data URL, so it stays local
  quote: string;
  theme: ThemeMode;
  accent: string;           // hex
  coverColor: string;       // hex
  pinHash?: string;         // used later for PIN lock
  createdAt: number;
  updatedAt: number;
}

export type SectionKind = 'daily' | 'free' | 'workout' | 'study' | 'planner' | 'blank';

export interface Section {
  id: ID;
  title: string;
  kind: SectionKind;
  color?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Page {
  id: ID;
  sectionId: ID;
  title: string;
  date?: string;            // 'YYYY-MM-DD', only for daily pages
  content: unknown;         // Tiptap JSON
  plainText: string;        // kept separately for full-text search
  mood?: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  carried?: boolean;        // true once this page's unfinsihed taks were carried forward
  createdAt: number;
  updatedAt: number;
}

export interface Goal {
  id: ID;
  title: string;
  days: number[];           // 0-6 (Sun-Sat). Empty array means every day
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface GoalLog {
  id: ID;
  goalId: ID;
  date: string;             // 'YYYY-MM-DD'
  done: boolean;
  updatedAt: number;
}

export interface WorkoutSet { reps: number; weight: number }

export interface WorkoutLog {
  id: ID;
  pageId?: ID;
  date: string;
  exercise: string;
  sets: WorkoutSet[];
  createdAt: number;
  updatedAt: number;
}

export interface StickyNote {
  id: ID;
  pageId: ID;
  text: string;
  color: string;
  x: number; y: number;
  w: number; h: number;
  rotation: number;
  z: number;
  updatedAt: number;
}

export type View = 'home' | 'goals' | 'calendar' | 'review' | 'sections' | 'search' | 'page';

export interface CarryOver { pageId: ID; title: string; tasks: string[] }