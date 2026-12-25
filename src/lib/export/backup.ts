import { db } from "../db/dexie";
import { dateKey } from "../date";
import { downloadFile } from "./download";
import { pageToMarkdown } from "./tiptap";

const FORMAT = 'journal-backup';
const VERSION = 1;

/** Every table as one JSON file. This is the real backup: it includes goals, workouts, notes, settings and the avatar. */
export async function exportBackup() {
    const tables: Record<string, unknown[]> = {};
    for(const t of db.tables) tables[t.name] = await t.toArray();
    const payload = { format: FORMAT, version: VERSION, exportAt: new Date(). toISOString(), tables };
    downloadFile(`journal-backup-${dateKey()}.json`, JSON.stringify(payload), 'application/json');
}

/** Replaces ALL current data with the backup. Throws a readable Error for bad files. */
export async function restoreBackup(file: File) {
    let data: { format?: string; version?: number; tables?: Record<string, unknown> };
    try {
        data = JSON.parse(await file.text());
    }catch{
        throw new Error('The file is not valid JSON.');
    }
    if(data?.format !== FORMAT || typeof data.tables !== 'object' || !data.tables) {
        throw new Error('That is not a Journal backup file.');
    }
    if((data.version ?? 0) > VERSION) throw new Error('This backup was made by a newer version of Journal.');

    const tables = data.tables;
    for(const t of db.tables) {
        if(tables[t.name] !== undefined && !Array.isArray(tables[t.name])) throw new Error(`The "${t.name}" data is damaged.`);
    }

    // One transaction: if anything fails, your current data is left as it was.
    await db.transaction('rw', db.tables, async () => {
        for(const t of db.tables) {
            await t.clear();
            const rows = tables[t.name] as unknown[] | undefined;
            if(rows?.length) await t.bulkPut(rows);
        }
    });
}

/** Every page with text, grouped by section, as one Markdown files. */
export async function exportAllMarkdown(){
    const [pages, sections] = await Promise.all([db.pages.toArray(), db.sections.orderBy('order').toArray()]);
    const parts: string[] = [];

    for(const s of sections){
        const mine = pages
            .filter((p) => p.sectionId === s.id && (p.plainText.trim() || p.tags.length))
            .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || a.createdAt - b.createdAt);
        if(!mine.length) continue;
        parts.push(`# ${s.title}`);
        for(const p of mine) parts.push(pageToMarkdown(p, 2));
    }

    downloadFile(
        `journal-${dateKey()}.md`,
        parts.length ? parts.join('\n\n---\n\n') + '\n' : `# Journal\n\nNo pages with text yet.\n`,
        'text/markdown',
    )
}