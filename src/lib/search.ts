import { db } from "./db/dexie";

export interface Hit {
    id: string;
    title: string;
    date?: string;
    section: string;
    tags: string[];
    snippet: string;
}

const flat = (s: string) => s.replace(/\s+/g, ' ').trim();

/** A short excerpt starting a little before the first match. */
function snippet(text: string, words: string[]) {
    const t = flat(text);
    const lower = t.toLowerCase();
    const first = words.map((w) => lower.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
    const from = Math.max(0, first - 50);
    return (from > 0 ? '…' : '') + t.slice(from, from + 140) + (from + 140 < t.length ? '…' : '');
}

export async function searchPages(query: string, tag: string): Promise<Hit[]> {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if(!words.length && !tag) return [];

    const [pages, sections] = await Promise.all([db.pages.toArray(), db.sections.toArray()]);
    const names = new Map(sections.map((s) => [s.id, s.title]));

    return pages
        // Skip blank pages (an untouched template has nothing to find).
        .filter((p) => p.plainText.trim() || p.tags.length)
        .filter((p) => !tag || p.tags.includes(tag))
        .filter((p) => {
            const haystack = `${p.title}\n${p.plainText}\n${p.tags.join(' ')}`.toLowerCase();
            return words.every((w) => haystack.includes(w));
        })
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 50)
        .map((p) => ({
            id: p.id,
            title: p.title,
            date: p.date,
            section: names.get(p.sectionId) ?? '',
            tags: p.tags,
            snippet: snippet(p.plainText, words),
        }));
}