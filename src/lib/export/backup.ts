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