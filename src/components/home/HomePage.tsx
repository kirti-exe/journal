'use client';
import type { User, View } from '@/types/models';
import { useSections } from '@/hooks/useJournalData';
import { Book } from '../ui/Book';
import { Button } from '../ui/Button';
import { Cover } from '../cover/Cover';
import { Profile } from './Profile';
import { Heatmap } from './Heatmap';
import { StreakStats } from './StreakStats';
import { GoalsToday } from './GoalsToday';
import { SettingsMenu } from './SettingsMenu';
import { GoalsManager } from '../goals/GoalsManager';
import { SectionsList } from '../sections/SectionsList';
import { NewSection } from '../sections/NewSection';
import { PageEditor } from '../editor/PageEditor';

type Props = {
  user: User;
  open: boolean;
  view: View;
  pageId: string | null;
  onNavigate: (v: View) => void;
  onOpenSection: (sectionId: string) => void;
  onOpen: () => void;
  onClose: () => void;
};

export function HomePage({ user, open, view, pageId, onNavigate, onOpenSection, onOpen, onClose }: Props) {
  const sections = useSections();
  const date = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

  const reveal = open ? 'opacity-100 delay-700' : 'pointer-events-none opacity-0';
  const tab = 'bg-paper md:rounded-l-none md:border-l-0';

  const tabs = (
    <nav aria-label="Journal" className={`mt-4 flex gap-2 transition-opacity duration-300 md:mt-0 md:flex-col ${reveal}`}>
      <Button disabled title="Coming in the next step" className={tab}>Calendar</Button>
      {view !== 'home' && <Button onClick={() => onNavigate('home')} className={tab}>Home</Button>}
      {view !== 'goals' && <Button onClick={() => onNavigate('goals')} className={tab}>Goals</Button>}
      {view !== 'sections' && <Button onClick={() => onNavigate('sections')} className={tab}>Sections</Button>}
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
      <StreakStats user={user} />
    </>
  );

  const switcher = (
    <section aria-label="Jump to section">
      <h2 className="mb-2 font-serif text-2xl">Sections</h2>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onOpenSection(s.id)}
              className="writing flex h-11 w-full items-center gap-3 border-b border-paperLine text-left leading-none transition-colors duration-200 hover:text-muted"
            >
              <span className="size-2.5 shrink-0 rounded-full border border-line" style={{ background: s.color ?? 'transparent' }} />
              {s.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  const left =
    view === 'home' ? homeLeft
    : view === 'goals' ? <GoalsManager />
    : view === 'sections' ? <SectionsList sections={sections} onOpen={onOpenSection} />
    : pageId ? <PageEditor key={pageId} pageId={pageId} />
    : null;

  const right =
    view === 'home' ? homeRight
    : view === 'goals' ? <GoalsToday />
    : view === 'sections' ? <NewSection />
    : switcher;

  // Home is the front, Goals and Sections sit one level in, a page is deepest. Going to a lower number turns backward.
  const rank = view === 'home' ? 0 : view === 'page' ? 2 : 1;

  return (
    <div className="relative flex min-h-dvh flex-col justify-center px-4 py-16 md:px-24">
      <div className={`absolute right-5 top-5 flex gap-2 transition-opacity duration-300 ${reveal}`}>
        <SettingsMenu user={user} />
        <Button onClick={onClose}>Close journal</Button>
      </div>

      <Book
        open={open}
        flipKey={`${view}:${view === 'page' ? pageId : ''}`}
        rank={rank}
        cover={<Cover user={user} open={open} onOpen={onOpen} />}
        left={left}
        right={right}
        tabs={tabs}
      />
    </div>
  );
}