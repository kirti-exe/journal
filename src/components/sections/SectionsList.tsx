'use client';
import { useState } from "react";
import type { Section } from "@/types/models";
import { repo } from "@/lib/db/repository";

const ROW = 'group flex h-11 items-center gap-3 border-b border-paperline';
const ICON = 'px-1.5 text-muted transition-colors duration-200 hover:text-fg disabled:opacity-30 disabled:hover:text-muted';

export function SectionsList({ sections, onOpen}: { sections: Section[]; onOpen: (id: string) => void }){
    const [confirmId, setConfirmId] = useState<string | null>(null);

    return(
        <section aria-label="Sections">
            <h2 className="mb-2 font-serif text-2xl">Sections</h2>
            <ul>
                {sections.map((s, i) => (
                    <li key={s.id} className={ROW} onMouseLeave={() => setConfirmId(null)}>
                        {/* color dot: click to recolor (hiddern native color input underneath) */}
                        <label className="relative size-3.5 shrink-0 cursor-pointer rounded-full border border-line"
                            style={{ background: s.color ?? 'transparent' }} title="Change color">
                            <input type="color" value={s.color ?? '#9ca3af'}
                                onChange={(e) => repo.updateSection(s.id, { color: e.target.value })}
                                className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={`Color for ${s.title}`} />
                        </label>

                        <input aria-label="Section name" defaultValue={s.title}
                            onBlur={(e) => repo.updateSection(s.id, { title: e.target.value.trim() || s.title })}
                            className="writing min-w-0 flex-1 bg-transparent leading-none outline-none" />
                        
                        <button type="button" onClick={() => onOpen(s.id)}
                            className="text-xs text-muted transition-colors duration-200 hover:text-fg">Open</button>

                        <div className="flex item-center text-xs opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                            <button type="button" className={ICON} disabled={i === 0} aria-label="Move up"
                                onClick={() => repo.moveSection(s.id, -1)}>↑</button>
                            <button type="button" className={ICON} disabled={i === sections.length - 1} aria-label="Moove down"
                                onClick={() => repo.moveSection(s.id, 1)}>↓</button>
                            {confirmId === s.id ? (
                                <button type="button" className="pz-1.5 text-fg" onClick={() => repo.removeSection(s.id)}>Delete for good?</button>
                            ) : (
                                <button type="button" className={ICON} onClick={() => setConfirmId(s.id)}>Delete</button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}