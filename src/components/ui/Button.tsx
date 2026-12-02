import type { ButtonHTMLAttributes } from "react";

export function Button({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            type="button"
            {...p}
            className={`rounded-md border border-line px-3 py-1.5 text-sm text-fg transition-colors duration-200 hover:bg-surface disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent ${className}`}
        />
    );
}