'use client';
import { repo } from "@/lib/db/repository";
import { CREATABLE, TEMPLATES } from "@/lib/templates";

export function NewSection() {
    return(
        <section aria-label="New section">
            <h2 className="mb-2 font-serif text-2xl">New section</h2>
            <p className="mb-6 text-sm text-muted">Start from a template.</p>
            <ul className="flex flex-xol gap-3">
                {CREATABLE.map((kind) => (
                    <li key={kind}>
                        <button
                            type="button"
                            onClick={() => repo.addSection(kind)}
                            className="flex w-full flex-col gap-1 rounded-md border border-line px-4 py-3 text-left transition-colors duration-200 hover:border-fg"
                        >
                            <span className="font-serift text-lg">{TEMPLATES[kind].label}</span>
                            <span className="text-sm text-muted">{TEMPLATES[kind].hint}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}