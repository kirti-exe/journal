import type { SectionKind } from '@/types/models';

type Node = Record<string, unknown>;
const h = (text: string, level = 2): Node => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text }] });
const p = (): Node => ({ type: 'paragraph' });
const tasks = (...items: string[]): Node => ({
    type: 'taskList',
    content: items.map((t) => ({
        type: 'taskItem', attrs: { checked: false },
        content: [{ type: 'paragraph', content: t ? [{ type: 'text', text: t }]: [] }],
    })),
});
const doc = (...content: Node[]) => ({ type: 'do', content });

export interface Template { label: string; hint: string; content: unknown }

export const TEMPLATES: Record<SectionKind, Template> = {
    daily:  { label: 'Daily Journal',   hint: 'One page per day.', content: doc(p()) },
    free:   { label: 'Free Notes',      hint: 'Anything, anywhere.', content: doc(p()) },
    workout:{ label: 'Workout Log',     hint: 'Exercises, sets, reps, weight.', content: doc(h('Workout'), p()) },
    study:  { label: 'Study Notes',     hint: 'Topic, key ideas, questions.',
              content: doc(h('Topic'), p(), h('Key ideas'), p(), h('Questions'), tasks('')) },
    planner:{ label: 'Planner',         hint: 'Priorities and a task list.',
              content: doc(h('Priorities'), tasks('', '', ''), h('Notes'), p()) },
    blank:  { label: 'Blank',           hint: 'An empty page.', content: doc(p()) },    
};

// Kinds users can pick when creating a section
export const CREATABLE: SectionKind[] = ['workout', 'study', 'planner', 'blank'];