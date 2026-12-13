'use client';
import { useDebounced } from '@/hooks/useDebounced';
import { useSearch, useTagCounts } from '@/hooks/useJournalData';
import { parseKey } from '@/lib/date';

interface Props {
  query: string;
  onQuery: (q: string) => void;
  tag: string;
  onTag: (t: string) => void;
  onOpenPage: (id: string) => void;
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.map(escape).join('|')})`, 'gi');
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded-sm bg-fg/15 text-fg">{part}</mark> : part,
      )}
    </>
  );
}

export function SearchPanel({ query, onQuery, tag, onTag, onOpenPage }: Props) {
  const q = useDebounced(query, 150);
  const hits = useSearch(q, tag);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0 || tag !== '';

  return (
    <section aria-label="Search">
      <h2 className="mb-4 font-serif text-2xl">Search</h2>

      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Search titles, text and tags…"
        aria-label="Search pages"
        className="writing w-full border-b border-paperLine bg-transparent py-2 outline-none placeholder:text-muted/60 focus:border-fg"
      />

      {tag && (
        <button
          type="button"
          onClick={() => onTag('')}
          className="mt-3 rounded-full border border-fg px-3 py-0.5 text-xs transition-colors duration-200 hover:bg-surface"
        >
          #{tag} ×
        </button>
      )}

      <div className="mt-6">
        {!searching && <p className="text-sm text-muted">Type to search, or pick a tag on the right page.</p>}
        {searching && hits.length === 0 && <p className="text-sm text-muted">No pages match.</p>}
        {searching && hits.length > 0 && (
          <p className="mb-2 text-xs text-muted">{hits.length === 50 ? 'First 50 pages' : `${hits.length} ${hits.length === 1 ? 'page' : 'pages'}`}</p>
        )}

        <ul>
          {hits.map((h) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => onOpenPage(h.id)}
                className="flex w-full flex-col gap-1 border-b border-paperLine py-3 text-left transition-colors duration-200 hover:bg-surface/60"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="writing"><Highlight text={h.title} words={words} /></span>
                  <span className="shrink-0 text-xs text-muted">
                    {h.section}
                    {h.date && `, ${parseKey(h.date).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                  </span>
                </span>
                {h.snippet && (
                  <span className="text-sm text-muted"><Highlight text={h.snippet} words={words} /></span>
                )}
                {h.tags.length > 0 && <span className="text-xs text-muted">{h.tags.map((t) => `#${t}`).join(' ')}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TagCloud({ tag, onTag }: { tag: string; onTag: (t: string) => void }) {
  const tags = useTagCounts();
  return (
    <section aria-label="Tags">
      <h2 className="mb-2 font-serif text-2xl">Tags</h2>
      {tags.length === 0 ? (
        <p className="text-sm text-muted">No tags yet. Add some at the top of any page.</p>
      ) : (
        <div className="flex flex-wrap gap-2 pt-4">
          {tags.map(({ tag: t, n }) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => onTag(tag === t ? '' : t)}
              className={`rounded-full border px-3 py-1 text-sm transition-colors duration-200 ${
                tag === t ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:border-fg hover:text-fg'
              }`}
            >
              #{t} <span className="text-xs opacity-60">{n}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}