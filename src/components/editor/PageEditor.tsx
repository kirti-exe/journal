'use client';
import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import type { Page } from '@/types/models';
import { repo } from '@/lib/db/repository';
import { MoodPicker } from '../ui/MoodPicker';
import { AddNoteButton, StickyLayer } from '../sticky/StickyNotes';
import { TagEditor } from './TagEditor';
import { DayTools } from './DayTools';

/** Loads a page, then mounts the editor. Give it key={pageId} so each page gets a fresh editor. */
export function PageEditor({ pageId }: { pageId: string }) {
  const [page, setPage] = useState<Page | null>(null);

  useEffect(() => {
    let alive = true;
    repo.getPage(pageId).then((p) => alive && setPage(p ?? null));
    return () => { alive = false; };
  }, [pageId]);

  if (!page) return null;
  return <EditorBody page={page} />;
}

function EditorBody({ page }: { page: Page }) {
  const [status, setStatus] = useState<'saved' | 'saving'>('saved');
  const [mood, setMood] = useState(page.mood);
  const wrap = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const pending = useRef<{ json: unknown; text: string } | null>(null);

  const flush = () => {
    clearTimeout(timer.current);
    const p = pending.current;
    if (!p) return Promise.resolve();
    pending.current = null;
    return repo.savePage(page.id, p.json, p.text).then(() => setStatus('saved'));
  };

  const editor = useEditor({
    immediatelyRender: false, // required with Next.js: avoids a server/client mismatch
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Start writing…' }),
    ],
    content: page.content as object,
    editorProps: { attributes: { class: 'writing min-h-[480px] outline-none', 'aria-label': 'Page text' } },
    onUpdate: ({ editor }) => {
      // Debounce: save 600ms after the last keystroke, not on every one.
      pending.current = { json: editor.getJSON(), text: editor.getText() };
      setStatus('saving');
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 600);
    },
  });

  // Leaving the page (or closing the journal) saves anything still waiting.
  useEffect(() => () => { void flush(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    // `relative` makes this the anchor for the notes layer, so notes scroll with the page.
    <div ref={wrap} className="relative">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-2xl">{page.title}</h2>
        <div className="flex items-baseline gap-4">
          <AddNoteButton pageId={page.id} wrap={wrap} />
          <span className="text-xs text-muted" aria-live="polite">{status === 'saving' ? 'Saving…' : 'Saved'}</span>
        </div>
      </div>

      {page.date && (
        <div className="mb-4">
          <MoodPicker value={mood} onChange={(v) => { setMood(v); repo.setPageMood(page.id, v); }} />
        </div>
      )}

      <TagEditor pageId={page.id} initial={page.tags} />
      {page.date && <DayTools editor={editor} date={page.date} />}
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      <StickyLayer pageId={page.id} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const items = [
    { label: 'Heading', on: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
    { label: 'Subheading', on: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
    { label: 'Bold', on: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
    { label: 'Italic', on: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
    { label: 'Bullets', on: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
    { label: 'Checklist', on: () => editor.chain().focus().toggleTaskList().run(), active: editor.isActive('taskList') },
  ];
  return (
    <div className="mb-6 flex flex-wrap gap-1 border-y border-paperLine py-2" role="toolbar" aria-label="Formatting">
      {items.map((i) => (
        <button
          key={i.label}
          type="button"
          onMouseDown={(e) => e.preventDefault()} // keep the text selection while clicking
          onClick={i.on}
          aria-pressed={i.active}
          className={`rounded px-2 py-1 text-xs transition-colors duration-200 ${i.active ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}