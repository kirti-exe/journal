'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { repo } from '@/lib/db/repository';

export function useUser() {
  return useLiveQuery(() => repo.getUser(), []);
}