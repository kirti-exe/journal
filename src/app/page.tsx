'use client';
import { useEffect, useState } from 'react';
import { repo } from '@/lib/db/repository';

export default function Page() {
  const [name, setName] = useState('…');
  useEffect(() => { repo.getUser().then((u) => setName(u.name || '(empty)')); }, []);
  return (
    <main className="p-12">
      <p>Saved name: {name}</p>
      <button className="mt-4 rounded border border-line px-3 py-1"
        onClick={async () => { await repo.saveUser({ name: 'Ada' }); setName('Ada'); }}>
        Save "Ada"
      </button>
    </main>
  );
}