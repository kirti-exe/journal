'use client';
import { useEffect } from 'react';
import type { User } from '@/types/models';

/** Pushes saved preferences into CSS variables on <html>. */
export function useApplyTheme(user?: User) {
  useEffect(() => {
    if (!user) return;
    const root = document.documentElement;
    root.style.setProperty('--accent', user.accent);
    root.style.setProperty('--cover', user.coverColor);
    if (user.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', user.theme);
  }, [user]);
}