import { BookOpen, Play, Trophy } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLeaderboard } from '@/hooks/useCommunity';
import { useCourses } from '@/hooks/useCourses';

export function ContinueStrip() {
  const { data: courses } = useCourses();
  const inProgress = courses.filter((c) => c.status === 'in-progress');
  const displayCourses =
    inProgress.length > 0
      ? inProgress
      : courses.filter(
          (c) => c.status !== 'locked' && c.action !== 'unlock' && c.action !== 'bonus',
        );

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold">
          {inProgress.length > 0 ? 'Continue learning' : 'Your courses'}
        </h2>
        <Link to="/courses" className="text-xs font-semibold text-brand hover:underline">
          See all
        </Link>
      </div>

      {displayCourses.length > 0 ? (
        <div className="space-y-2.5">
          {displayCourses.map((course) => {
            const pct = course.progress ?? 0;
            return (
              <Link
                key={course.id}
                to="/courses/$courseId/learn"
                params={{ courseId: course.id }}
                className="flex items-center gap-3 rounded-lg border border-border bg-surface-2/60 p-2.5 transition hover:border-brand/50"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
                  <Play className="size-3.5 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{course.title}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-success transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold tabular-nums text-success">{pct}%</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
              <BookOpen className="size-4" />
            </span>
            <p className="text-xs text-muted-foreground">
              Explore your unlocked drafting &amp; pattern courses.
            </p>
          </div>
          <Link
            to="/courses"
            className="flex h-9 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </section>
  );
}

export function Leaderboard() {
  const { data: LEADERBOARD } = useLeaderboard();
  const periods = Object.keys(LEADERBOARD) as (keyof typeof LEADERBOARD)[];
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <Trophy className="size-4 text-brass" />
        <h2 className="text-sm font-bold">Community Leaderboard [Demo]</h2>
      </div>
      <Tabs defaultValue="All Time">
        <TabsList className="bg-surface-2">
          {periods.map((p) => (
            <TabsTrigger key={p} value={p} className="text-xs">
              {p}
            </TabsTrigger>
          ))}
        </TabsList>
        {periods.map((p) => (
          <TabsContent key={p} value={p}>
            <ol>
              {LEADERBOARD[p].map((r, i) => (
                <li
                  key={r.name}
                  className="flex items-center gap-3 border-b border-dashed border-border py-2.5 last:border-0"
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${i === 0 ? 'bg-brass text-brass-foreground' : 'bg-surface-2'}`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.name}</span>
                    <span className="text-xs text-muted-foreground">{r.role}</span>
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {r.points.toLocaleString('en-IN')}
                  </span>
                  <span className="hidden text-[10px] text-muted-foreground sm:inline">
                    Atelier Points
                  </span>
                </li>
              ))}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
