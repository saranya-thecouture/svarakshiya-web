import { Link, createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Circle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LearnerProgress } from '@/hooks/useCourses';
import { useCanSeeLearnerProgress, useCourseProgress } from '@/hooks/useCourses';

export const Route = createFileRoute('/courses/$courseId_/progress')({
  head: () => ({
    meta: [{ title: 'Learner Progress — Svarakshiya Institute of Fashion Technology' }],
  }),
  component: CourseProgressPage,
});

function displayName(l: LearnerProgress): string {
  const full = [l.firstName, l.lastName].filter(Boolean).join(' ').trim();
  return full || l.username;
}

/** "2 hours ago" reads better than a timestamp when scanning a list. */
function relativeTime(iso: string | null): string {
  if (!iso) return 'No activity yet';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full bg-brand transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

function LearnerRow({ learner, lessonCount }: { learner: LearnerProgress; lessonCount: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 p-4 text-left"
      >
        {open ? (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-semibold text-foreground">{displayName(learner)}</span>
            {learner.status === 'completed' ? (
              <Badge className="bg-success/15 text-success">Completed</Badge>
            ) : null}
          </div>
          <p className="truncate text-xs text-muted-foreground">{learner.email}</p>
        </div>

        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="truncate text-xs text-muted-foreground">
            {learner.currentLesson ? (
              <>
                Now on <span className="text-foreground">{learner.currentLesson.title}</span>
                {learner.currentLesson.percent > 0 ? ` · ${learner.currentLesson.percent}%` : null}
              </>
            ) : (
              'Finished every lesson'
            )}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {relativeTime(learner.lastActivityAt)}
          </p>
        </div>

        <div className="w-28 shrink-0 sm:w-36">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium tabular-nums text-foreground">
              {learner.progressPercent}%
            </span>
            <span className="tabular-nums text-muted-foreground">
              {learner.lessonsCompleted}/{lessonCount}
            </span>
          </div>
          <ProgressBar percent={learner.progressPercent} />
        </div>
      </button>

      {open ? (
        <div className="border-t border-border px-4 py-3">
          <ul className="space-y-2">
            {learner.lessons.map((lesson) => (
              <li key={lesson.id} className="flex items-center gap-3">
                {/* Coverage alone cannot say whether a part-watched lesson was
                    marked done, which is the thing a moderator is looking for. */}
                {lesson.isCompleted ? (
                  <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="Completed" />
                ) : (
                  <Circle className="size-4 shrink-0 text-muted-foreground/40" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{lesson.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{lesson.moduleTitle}</p>
                </div>
                <div className="w-24 shrink-0 sm:w-32">
                  <ProgressBar percent={lesson.percent} />
                </div>
                <span className="w-12 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                  {lesson.percent}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function CourseProgressPage() {
  const { courseId } = Route.useParams();
  const canSee = useCanSeeLearnerProgress();
  const { data, isLoading } = useCourseProgress(courseId);
  const [search, setSearch] = useState('');

  const learners = useMemo(() => {
    const all = data?.learners ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (l) =>
        l.username.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        displayName(l).toLowerCase().includes(q),
    );
  }, [data?.learners, search]);

  if (!canSee) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-foreground">Not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Learner progress is only visible to staff.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/courses">Back to courses</Link>
        </Button>
      </div>
    );
  }

  if (isLoading || !data) {
    return <div className="px-4 py-16 text-center text-muted-foreground">Loading progress…</div>;
  }

  const { course } = data;
  const started = data.learners.filter((l) => l.progressPercent > 0).length;
  const completed = data.learners.filter((l) => l.status === 'completed').length;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <Link
          to="/courses/$courseId"
          params={{ courseId }}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to course
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">Learner progress</h1>
        <p className="mt-1 text-sm text-muted-foreground">{course.title}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Learners', value: data.learners.length },
          { label: 'Started', value: started },
          { label: 'Completed', value: completed },
          { label: 'Lessons', value: course.lessonCount },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, username or email…"
          className="pl-9"
          aria-label="Search learners"
        />
      </div>

      {learners.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {data.learners.length === 0
              ? 'Nobody is enrolled in this course yet. Staff are not counted as learners.'
              : 'No learner matches that search.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {learners.map((learner) => (
            <LearnerRow key={learner.userId} learner={learner} lessonCount={course.lessonCount} />
          ))}
        </div>
      )}
    </div>
  );
}
