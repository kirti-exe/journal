'use client';
import { useState } from "react";
import { repo } from "@/lib/db/repository";
import { normalizeTag } from "@/lib/tags";

export function TagEditor({ pageId, initial }: { pageId: string; initial: string[] }) {
    const [tags, setTags] = useState(initial);
    const [draft, setDraft] = useState('');

    const save = (next: string[]) => {
        setTags(next);
        repo.setPageTags(pageId, next);
    };
    const commit = () => {
        const t = normalizeTag(draft);
        setDraft('');
        if(t && !tags.includes(t)) save([...tags, t]);
    };

    return (
        <div className="mb-4 flex flex-wrap items-center gap-2">
            {tags.map((t) => (
                <span key={t} className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs text-muted">
                    #{t}
                    <button
                        type="button"
                        aria-label={`Remove tag ${t}`}
                        onClick={() => save(tags.filter((x) => x !== t))}
                        className="transition-colors duration-200 hover:text-fg"
                    >
                        x
                    </button>
                </span>
            ))}
            <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                    if(e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        commit();
                    }else if(e.key === 'Backspace' && !draft && tags.length){
                        save(tags.slice(0, -1));
                    }
                }}
                onBlur={commit}
                placeholder={tags.length ? 'Add tag' : 'Add tags…'}
                aria-label="Add tag"
                className="min-w-20 bg-transparent text-xs outline-none placeholder:text-muted/60"
            />
        </div>
    );
}