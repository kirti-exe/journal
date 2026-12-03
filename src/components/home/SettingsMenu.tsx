'use client';
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ThemeMode, User } from "@/types/models";
import { repo } from "@/lib/db/repository";
import { Button } from "../ui/Button";

const MODES: ThemeMode[] = ['system', 'light', 'dark'];

export function SettingsMenu({ user }: { user: User }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <Button onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                Appearance
            </Button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 z-30 mt-2 w-60 rounded-md border border-line bg-surface =-4 text-sm dhadow-lg"
                    >
                        <div className="mb-4 flex gap-1" role="group" aria-label="Theme">
                            {MODES.map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => repo.saveUser({ theme: m })}
                                    className={`flex-1 rounded border px-2 py-1 capitalize transition-colors duration-200 ${
                                        user.theme === m ? 'border-fg' : 'border-line text-muted'
                                    }`}
                                >
                                    {m}
                                </button>
                            ))}
                        </div>
                        <ColorRow label="Accent" value={user.accent} onChange={(v) => repo.saveUser({ accent: v })} />
                        <ColorRow label="Cover" value={user.coverColor} onChange={(v) => repo.saveUser({ coverColor: v})} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v:string) => void }) {
    return (
        <label className="mt-2 flex items-center justify-between text-muted">
            {label}
            <input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-6 w-10 cursor-pointer rounded border border-lie bg-transparent"
            />
        </label>
    )
}