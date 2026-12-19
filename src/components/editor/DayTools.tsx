'use client';
import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";
import type { CarryOver } from "@/types/models";
import { repo } from "@/lib/db/repository";
import { promptFor } from "@/lib/prompts";
import { taskListNode } from "@/lib/tasks";

const LINK = 'text-xs text-muted underline-offset-4 transition-colors duration-200 hover:text-fg hover:underline';

export function DayTools({ editor, date }: { editor: Editor | null; date: string }) {
    const prompt = promptFor(date);
    const [usedPrompt, setUsedPrompt] = useState(false);
    const [carry, setCarry] = useState<CarryOver | null>(null);

    useEffect(() => {
        let alive = true;
        repo.findCarryOver(date).then((c) => alive && setCarry(c));
        return () => { alive = false; };
    }, [date]);

    if(!editor) return null;

    const usePrompt = () => {
        editor
            .chain()
            .insertContentAt(0, { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: prompt}] })
            .focus('end')
            .run();
        setUsedPrompt(true);
    };

    const carryOver = async () => {
        if(!carry) return;
        editor.chain().focus('end').insertContent(taskListNode(carry.tasks)).run(); //trigger autosave
        await repo.markCarried(carry.pageId);
        setCarry(await repo.findCarryOver(date)); //offer the next older page, if any
    };

    return (
        <div className="mb-5 flex flex-col gap-2">
            <p className="writing flex flex-wrap items-baseline gap-x-3 italic text-muted">
                {prompt}
                {!usedPrompt && (
                    <button type="button" onClick={usePrompt} className={`${LINK} not-italic`}>
                        Use as heading
                    </button>
                )}
            </p>

            {carry && (
                <button type="button" onClick={carryOver} className={`${LINK} self-start`}>
                    Carry over {carry.tasks.length} unfinished {carry.tasks.length === 1 ? 'task' : 'tasks'} from {carry.title}
                </button>
            )}
        </div>
    );
}