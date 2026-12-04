'use client';
import type { User, View } from '@/types/models';
import { useSections } from '@/hooks/useJournalData';
import { Book } from '../ui/Book';
import { Button } from '../ui/Button';
import { Cover } from '../cover/Cover';
import { Profile } from './Profile';
import { Heatmap } from './Heatmap';
import { GoalsToday } from './GoalsToday';
import { SettingsMenu } from './SettingsMenu';
import { SectionsList } from '../sections/SectionsList';
import { NewSection } from '../sections/NewSection';

type Props = {
  user: User;
  open: boolean;
  view: View;
  onNavigate: (v: View) => void;
  onOpen: () => void;
  onClose: () => void;
};

export function HomePage({ user, open, view, onNavigate, onOpen, onClose }: Props) {
  const sections = useSections();
  const date = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

  // Toolbar and tabs stay hidden while the journal is closed, then fade in after the cover opens.
  const reveal = open ? 'opacity-100 delay-700' : 'pointer-events-none opacity-0';
  const tab = 'bg-paper md:rounded-l-none md:border-l-0';

  const tabs = (
    <nav
      aria-label="Journal"
      className={`mt-10 flex gap-2 transition-opacity duration-300 md:absolute md:left-full md:top-12 md:mt-0 md:flex-col ${reveal}`}
    >
      <Button disabled title="Coming in Phase 3" className={tab}>
        Calendar
      </Button>
      {view === 'home' ? (
        <Button onClick={() => onNavigate('sections')} className={tab}>
          Sections
        </Button>
      ) : (
        <Button onClick={() => onNavigate('home')} className={tab}>
          Home
        </Button>
      )}
    </nav>
  );

  const homeLeft = (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-muted">{date}</p>
      <Profile user={user} />
      <GoalsToday />
    </div>
  );

  const homeRight = (
    <>
      <h2 className="mb-6 font-serif text-2xl">{new Date().getFullYear()}</h2>
      <Heatmap />
    </>
  );

  return (
    <div className="relative flex min-h-dvh flex-col justify-center px-4 py-16 md:px-24">
      {/* Outside the book, not part of the paper. */}
      <div className={`absolute right-5 top-5 flex gap-2 transition-opacity duration-300 ${reveal}`}>
        <SettingsMenu user={user} />
        <Button onClick={onClose}>Close journal</Button>
      </div>

      <Book
        open={open}
        cover={<Cover user={user} open={open} onOpen={onOpen} />}
        left={view === 'home' ? homeLeft : <SectionsList sections={sections} />}
        right={
          <>
            {view === 'home' ? homeRight : <NewSection />}
            {tabs}
          </>
        }
      />
    </div>
  );
}