interface N {
    type?: string;
    text?: string;
    attrs?: { checked?: boolean };
    content?: N[];
}

/** Text of a task item's own paragraphs (not its nested sub-tasks). */
const ownText = (item: N) =>
    (item.content ?? [])
    .filter((c) => c.type === 'paragraph')
    .map((p) => (p.content ?? []).map((t) => t.text ?? '').join(''))
    .join(' ')
    .trim();

/** Every unchecked, non-empty task in a Tiptap document. */
export function uncheckedTasks(doc: unknown): string[] {
    const out: string[] = [];
    const walk = (n: N) => {
        if(n.type === 'taskItem' && !n.attrs?.checked){
            const t = ownText(n);
            if(t) out.push(t);
        }
        n.content?.forEach(walk);
    };
    if(doc) walk(doc as N);
    return out;
}

/** A Tiptap checklist node, ready to insert. */
export const taskListNode = (tasks: string[]) => ({
    type: 'taskList',
    content: tasks.map((text) => ({
        type: 'taskItem',
        attrs: { checked: false },
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    })),
});