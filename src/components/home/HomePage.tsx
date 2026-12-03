'use client';
import type { User } from '@/types/models';
import { Book } from '../ui/Book';
import { Button } from '../ui/Button';
import { Cover } from '../cover/Cover';
import { Profile } from './Profile';
import { Heatmap } from './Heatmap';
import { GoalsToday } from './GoalsToday';
import { SettingsMenu } from './SettingsMenu';

type Props = { user: User; open: boolean; onOpen: () => void; onClose: () => void };

export function HomePage({ user, open, onOpen, onClose }: Props) {
  const date = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
  const reveal = open ? 'opacity-100 delay-700' : 'pointer-events-none opacity-0';

  return (
    <div className="relative flex min-h-dvh flex-col justify-center px-4 py-16 md:px-24">
      {/* toolbar sits outside the book and only appears once it is open */}
      <div className={`absolute right-5 top-5 flex gap-2 transition-opacity duration-300 ${reveal}`}>
        <SettingsMenu user={user} />
        <Button onClick={onClose}>Close journal</Button>
      </div>

      <Book
        open={open}
        cover={<Cover user={user} open={open} onOpen={onOpen} />}
        left={
          <div className="flex flex-col gap-10">
            <p className="text-sm text-muted">{date}</p>
            <Profile user={user} />
            <GoalsToday />
          </div>
        }
        right={
          <>
            <h2 className="mb-6 font-serif text-2xl">{new Date().getFullYear()}</h2>
            <Heatmap />

            <nav
              aria-label="Journal"
              className={`mt-10 flex gap-2 transition-opacity duration-300 md:absolute md:left-full md:top-12 md:mt-0 md:flex-col ${reveal}`}
            >
              <Button disabled title="Coming in Phase 3" className="bg-paper md:rounded-l-none md:border-l-0">
                Calendar
              </Button>
              <Button disabled title="Coming in Phase 2" className="bg-paper md:rounded-l-none md:border-l-0">
                Sections
              </Button>
            </nav>
          </>
        }
      />
    </div>
  );
}