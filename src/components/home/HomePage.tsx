'use client';
import { useState } from 'react';
import type { User, View } from '@/types/models';
import { usePageKind, useSections } from '@/hooks/useJournalData';
import { dateKey } from '@/lib/date';
import { addDays, startOfWeek } from '@/lib/review';
import { Book } from '../ui/Book';
import { Button } from '../ui/Button';
import { Cover } from '../cover/Cover';
import { Profile } from './Profile';
import { Heatmap } from './Heatmap';
import { StreakStats } from './StreakStats';
import { GoalsToday } from './GoalsToday';
import { SettingsMenu } from './SettingsMenu';
import { GoalsManager } from '../goals/GoalsManager';
import { CalendarGrid } from '../calendar/CalendarGrid';
import { DayDetail } from '../calendar/DayDetail';
import { WeekReview } from '../review/WeekReview';
import { GoalBreakdown } from '../review/GoalBreakdown';
import { SectionsList } from '../sections/SectionsList';
import { NewSection } from '../sections/NewSection';
import { PageEditor } from '../editor/PageEditor';
import { WorkoutLogger } from '../workout/WorkoutLogger';
import { WorkoutProgress } from '../workout/WorkoutProgress';
import { SearchPanel, TagCloud } from '../search/SearchPanel';

type Props = {
  user: User;
  open: boolean;
  view: View;
  pageId: string | null;
  onNavigate: (v: View) => void;
  onOpenSection: (sectionId: string) => void;
  onOpenDay: (date: string) => void;
  onOpenPage: (pageId: string) => void;
  onOpen: () => void;
  onClose: () => void;
};

const firstOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export function HomePage({
  user, open, view, pageId, onNavigate, onOpenSection, onOpenDay, onOpenPage, onOpen, onClose,
}: Props) {
  const sections = useSections();
  const kind = usePageKind(pageId);
  const date = new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

  // Calendar, review and search state live here so they survive page turns.
  const [selected, setSelected] = useState(dateKey());
  const [month, setMonth] = useState(() => firstOf(new Date()));
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');

  const reveal = open ? 'opacity-100 delay-700' : 'pointer-events-none opacity-0';
  const tab = 'bg-paper md:rounded-l-none md:border-l-0';

  const tabs = (
    <nav aria-label="Journal" className={`mt-4 flex gap-2 transition-opacity duration-300 md:mt-0 md:flex-col ${reveal}`}>
      {view !== 'home' && <Button onClick={() => onNavigate('home')} className={tab}>Home</Button>}
      {view !== 'calendar' && <Button onClick={() => onNavigate('calendar')} className={tab}>Calendar</Button>}
      {view !== 'goals' && <Button onClick={() => onNavigate('goals')} className={tab}>Goals</Button>}
      {view !== 'review' && <Button onClick={() => onNavigate('review')} className={tab}>Review</Button>}
      {view !== 'sections' && <Button onClick={() => onNavigate('sections')} className={tab}>Sections</Button>}
      {view !== 'search' && <Button onClick={() => onNavigate('search')} className={tab}>Search</Button>}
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

  const calendarLeft = (
    <CalendarGrid
      month={month}
      selected={selected}
      onSelect={setSelected}
      onMonth={(n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))}
      onToday={() => {
        setSelected(dateKey());
        setMonth(firstOf(new Date()));
      }}
    />
  );

  const reviewLeft = (
    <WeekReview
      start={weekStart}
      onWeek={(n) => setWeekStart((s) => addDays(s, n * 7))}
      onThisWeek={() => setWeekStart(startOfWeek(new Date()))}
    />
  );

  // While the page's section is still loading (a few ms), show nothing rather than the wrong screen.
  const pageLeft =
    !pageId || !kind ? null
    : kind === 'workout' ? <WorkoutLogger key={pageId} pageId={pageId} />
    : <PageEditor key={pageId} pageId={pageId} />;

  // Workout pages show the chart on the right. Use the Sections tab to switch sections.
  const pageRight = kind === 'workout' ? <WorkoutProgress /> : switcher;

  const left =
    view === 'home' ? homeLeft
    : view === 'calendar' ? calendarLeft
    : view === 'goals' ? <GoalsManager />
    : view === 'review' ? reviewLeft
    : view === 'sections' ? <SectionsList sections={sections} onOpen={onOpenSection} />
    : view === 'search' ? <SearchPanel query={query} onQuery={setQuery} tag={tag} onTag={setTag} onOpenPage={onOpenPage} />
    : pageLeft;

  const right =
    view === 'home' ? homeRight
    : view === 'calendar' ? <DayDetail date={selected} onOpenEntry={onOpenDay} />
    : view === 'goals' ? <GoalsToday />
    : view === 'review' ? <GoalBreakdown start={weekStart} />
    : view === 'sections' ? <NewSection />
    : view === 'search' ? <TagCloud tag={tag} onTag={setTag} />
    : pageRight;

  // Home is the front, everything else sits one level in, a page is deepest.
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