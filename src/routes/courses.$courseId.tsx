import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Download,
  FileText,
  Lock,
  PlayCircle,
  Radio,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CourseThumb } from '@/components/courses/CourseThumb';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SHOW_COURSE_RESOURCES } from '@/config/features';
import {
  fetchAttachmentSignedUrl,
  formatModuleUnlockDate,
  getCourseExpiryBadge,
  useCanSeeLearnerProgress,
  useCourseDetail,
} from '@/hooks/useCourses';

export const Route = createFileRoute('/courses/$courseId')({
  head: () => ({
    meta: [{ title: 'Course Overview — Svarakshiya Institute of Fashion Technology' }],
  }),
  component: CourseDetailPage,
});

/**
 * When a live session runs, in place of a duration it does not have.
 *
 * A date with no year reads as soon; one in another year needs the year to
 * mean anything. Undated sessions say so rather than showing nothing.
 */
function formatSessionDate(iso: string | null): string {
  if (!iso) return 'Date to be announced';
  const when = new Date(iso);
  const thisYear = when.getFullYear() === new Date().getFullYear();
  return when.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(thisYear ? {} : { year: 'numeric' }),
  });
}

function formatDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0min';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const parts: string[] = [];
  if (hrs > 0) parts.push(`${hrs}hr`);
  if (mins > 0) parts.push(`${mins}min`);
  if (secs > 0 && hrs === 0) parts.push(`${secs}s`);
  return parts.join(' ') || '0min';
}

function CourseDetailPage() {
  const { courseId } = Route.useParams();
  const navigate = useNavigate();
  const { data: course, isLoading } = useCourseDetail(courseId);
  const canSeeProgress = useCanSeeLearnerProgress();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  if (isLoading || !course) {
    return (
      <main className="mx-auto max-w-[1140px] px-5 py-10">
        <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
      </main>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstIncompleteLesson =
    allLessons.find((l) => !l.isCompleted && !l.isLocked) ??
    allLessons.find((l) => !l.isLocked) ??
    allLessons[0];

  const openLesson = (lessonId?: string) => {
    void navigate({
      to: '/courses/$courseId/learn',
      params: { courseId: course.id },
      search: lessonId ? { lesson: lessonId } : {},
    });
  };

  const handleOpenResource = async (attachmentId: string) => {
    try {
      const url = await fetchAttachmentSignedUrl(attachmentId);
      if (url === '#') {
        toast.info('Resource preview [Lovable Mock]');
        return;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to open resource');
    }
  };

  const expiryBadge = getCourseExpiryBadge(course?.expiresAt, course?.accessDurationDays);

  return (
    <>
      <main className="mx-auto w-full max-w-[1140px] flex-1 space-y-6 px-5 pb-12 pt-7">
        {/* Hero Summary Card */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="grid items-center gap-6 md:grid-cols-[320px_1fr]">
            <div className="overflow-hidden rounded-xl border border-border">
              <CourseThumb art={course.art} customArtUrl={course.customArtUrl} />
            </div>
            <div className="min-w-0">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
              >
                <ArrowLeft className="size-3.5" />
                Back to courses
              </Link>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {course.title}
              </h1>
              {course.mentor && (
                <p className="mt-1 text-sm text-muted-foreground">By {course.mentor}</p>
              )}
              {expiryBadge && course.expiresAt && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${expiryBadge.toneClass}`}
                  >
                    <Clock className="size-3.5 shrink-0" />
                    {expiryBadge.label}
                  </span>
                  {expiryBadge.urgentLabel && (
                    <span
                      className={`inline-flex items-center rounded-full bg-destructive px-2.5 py-0.5 text-xs font-bold text-destructive-foreground tabular-nums ${expiryBadge.blink ? 'animate-pulse' : ''}`}
                    >
                      {expiryBadge.urgentLabel}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    Complete before {formatModuleUnlockDate(course.expiresAt, true)} to earn your
                    certificate.
                  </span>
                </div>
              )}
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {canSeeProgress ? (
                  // Staff progress is never recorded, so their own figure is a
                  // permanent 0% that says nothing. The course shape — lectures
                  // and running time — is what they came for.
                  <div className="flex-1 text-sm text-muted-foreground">
                    {course.totalLessons} {course.totalLessons === 1 ? 'lecture' : 'lectures'} •{' '}
                    {formatDuration(
                      course.modules.reduce(
                        (acc, m) => acc + m.lessons.reduce((a, l) => a + l.durationSeconds, 0),
                        0,
                      ),
                    )}
                  </div>
                ) : (
                  <div className="flex-1">
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">
                        Overall progress {course.progressPercent}%
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {course.completedLessons} of {course.totalLessons} complete
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-brand transition-all duration-300"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
                {canSeeProgress ? (
                  <Button asChild type="button" className="shrink-0 rounded-lg px-6">
                    <Link to="/courses/$courseId/progress" params={{ courseId }}>
                      View progress
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => openLesson(firstIncompleteLesson?.id)}
                    className="shrink-0 rounded-lg px-6"
                  >
                    {course.progressPercent > 0 ? 'Continue' : 'Start learning'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Description Card */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold text-foreground">Description</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {course.description ?? 'No description provided for this course yet.'}
          </p>
        </section>

        {/* Course Resources — parked, see KNOWN_ISSUES.md 1.1 / 1.2 */}
        {SHOW_COURSE_RESOURCES && course.resources.length > 0 && (
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-foreground">Course Resources</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Shared guides and downloads available across every lesson in this course.
            </p>
            <ul className="mt-4 space-y-2.5">
              {course.resources.map((res) => (
                <li
                  key={res.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="size-4 shrink-0 text-brand" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-foreground">
                        {res.title}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{res.fileName}</div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleOpenResource(res.id)}
                  >
                    <Download className="mr-1.5 size-3.5" />
                    Open
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Contents / Modules & Lessons */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold text-foreground">Contents</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {course.modules.length} {course.modules.length === 1 ? 'section' : 'sections'} •{' '}
            {course.totalLessons} {course.totalLessons === 1 ? 'lecture' : 'lectures'} •{' '}
            {formatDuration(course.totalDurationSeconds)}
          </p>

          <div className="mt-5 space-y-3">
            {course.modules.map((mod) => {
              const isCollapsed = collapsed[mod.id] ?? false;
              const modDuration = mod.lessons.reduce((acc, l) => acc + l.durationSeconds, 0);
              const modDone = mod.lessons.filter((l) => l.isCompleted).length;
              const modProgress = mod.progressPercent ?? 0;

              return (
                <div
                  key={mod.id}
                  className="overflow-hidden rounded-xl border border-border bg-background/50"
                >
                  <button
                    type="button"
                    onClick={() => setCollapsed((prev) => ({ ...prev, [mod.id]: !isCollapsed }))}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-2/60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isCollapsed ? (
                        <ChevronRight className="size-4 shrink-0 text-brand" />
                      ) : (
                        <ChevronDown className="size-4 shrink-0 text-brand" />
                      )}
                      <span className="truncate font-semibold text-foreground">{mod.title}</span>
                      {mod.isLocked && mod.unlocksAt && (
                        <Badge
                          variant="outline"
                          className="inline-flex shrink-0 items-center gap-1 border-amber-500/40 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400"
                        >
                          <Lock className="size-2.5" />
                          Unlocks {formatModuleUnlockDate(mod.unlocksAt)}
                        </Badge>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {!canSeeProgress && (
                        <>
                          <span className="font-semibold text-brand">{modProgress}%</span> •{' '}
                          {modDone}/
                        </>
                      )}
                      {mod.lessons.length} {mod.lessons.length === 1 ? 'lecture' : 'lectures'} •{' '}
                      {formatDuration(modDuration)}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <ul className="divide-y divide-border/70 border-t border-border/70">
                      {mod.lessons.map((lesson) => {
                        const pct = lesson.isCompleted ? 100 : (lesson.progressPercent ?? 0);
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => {
                                if (lesson.isLocked) {
                                  if (mod.isLocked && mod.unlocksAt) {
                                    toast.info(
                                      `This module unlocks on ${formatModuleUnlockDate(mod.unlocksAt, true)}.`,
                                    );
                                  } else {
                                    toast.info(
                                      'Complete the previous lesson to 100% to unlock this lesson.',
                                    );
                                  }
                                  return;
                                }
                                openLesson(lesson.id);
                              }}
                              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-colors ${
                                lesson.isLocked
                                  ? 'cursor-not-allowed opacity-65 hover:bg-surface-2/20'
                                  : 'hover:bg-surface-2/40'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                {lesson.isLocked ? (
                                  <Lock className="size-4 shrink-0 text-muted-foreground" />
                                ) : canSeeProgress ? null : lesson.isCompleted ? (
                                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                                ) : (
                                  <Circle className="size-4 shrink-0 text-muted-foreground" />
                                )}
                                <PlayCircle className="size-4 shrink-0 text-muted-foreground" />
                                <span className="truncate font-medium text-foreground">
                                  {lesson.title}
                                </span>
                              </div>
                              <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
                                {lesson.resources.length > 0 && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-foreground">
                                    <FileText className="size-3" />
                                    Resources ({lesson.resources.length})
                                  </span>
                                )}
                                {lesson.kind === 'live' ? (
                                  <>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                                      <Radio className="size-3" />
                                      Live
                                    </span>
                                    <span>{formatSessionDate(lesson.sessionAt ?? null)}</span>
                                  </>
                                ) : (
                                  <span>{formatDuration(lesson.durationSeconds)}</span>
                                )}
                                {lesson.isLocked ? (
                                  <span className="flex w-12 justify-end sm:w-[100px]">
                                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                      Locked
                                    </span>
                                  </span>
                                ) : canSeeProgress ? null : (
                                  <span className="flex w-12 items-center justify-end gap-2 sm:w-[100px]">
                                    <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-surface-2 sm:inline-block">
                                      <span
                                        className={`block h-full rounded-full transition-all ${
                                          lesson.isCompleted ? 'bg-success' : 'bg-brand'
                                        }`}
                                        style={{ width: `${pct}%` }}
                                      />
                                    </span>
                                    <span
                                      className={`w-9 text-right font-semibold ${
                                        lesson.isCompleted
                                          ? 'text-success'
                                          : pct > 0
                                            ? 'text-brand'
                                            : 'text-muted-foreground'
                                      }`}
                                    >
                                      {pct}%
                                    </span>
                                  </span>
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
