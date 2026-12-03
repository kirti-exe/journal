'use client';
import { useRef } from 'react';
import type { User } from '@/types/models'
import { repo } from '@/lib/db/repository';

const toDataUrl = (f: File) => 
    new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.readAsDataURL(f);
    });

export function Profile({ user }: { user: User }){
    const fileInput = useRef<HTMLInputElement>(null);

    return(
        <section className="flex items-center gap-6">
            <button
                type="button"
                aria-label="Change avatar"
                onClick={() => fileInput.current?.click()}
                className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-surface text-xl text-muted transition-colors duration-200 hover:border-fg"
            >
                {user.avatar ? (
                    <img src={user.avatar} alt="" className="size-full object-cover" />
                ) : (
                    user.name[0]?.toUpperCase() ?? '+'
                )}
            </button>
            <input
                ref={fileInput}
                type="file"
                accept="image/"
                hidden
                onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) await repo.saveUser({ avatar: await toDataUrl(f) });
                }}
            />

            <div className="flex min-w-9 flex-1 flex-col gap-1">
                <input
                    aria-label="Name"
                    placeholder="Your name"
                    defaultValue={user.name}
                    onBlur={(e) => repo.saveUser({ name: e.target.value.trim() })}
                    className="w-full bg-transparent font-serif text-3x1 tracking-tight outline-none placeholder:text-muted md:text-4x1"
                />
                <input
                aria-label="Quote"
                placeholder="A line to start the day with"
                defaultValue={user.quote}
                onBlur={(e) => repo.saveUser({ quote: e.target.value })}
                className="writing w-full bg-transparent italic text-muted outline-none palceholder:text-muted/60"
                />
            </div>
        </section>
    );
}