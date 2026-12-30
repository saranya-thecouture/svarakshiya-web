import { CalendarDays, Clock } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import type { Course } from '@/data/courses';
import { getCourseExpiryBadge, useCanSeeLearnerProgress, useMentor } from '@/hooks/useCourses';
import { useUI } from '@/components/layout/ui-context';
import { CourseThumb } from './CourseThumb';

export function CourseCard({ course }: { course: Course }) {
  const { openDialog } = useUI();
  const { name: MENTOR } = useMentor();
  const navigate = useNavigate();
  // Staff open a course to moderate it, not to study it. The labels the API
  // builds — "Start Learning", "Preview 5 Bonuses", "Unlock Course" — all
  // speak to a learner, and two of them open dialogs that make no sense here.
  const moderating = useCanSeeLearnerProgress();
  const locked = !moderating && course.status === 'locked';
  const expired = !moderating && course.status === 'expired';
  const showProgress = course.status === 'in-progress' || course.status === 'completed';
  const expiryBadge = !locked
    ? getCourseExpiryBadge(course.expiresAt, course.accessDurationDays)
    : null;

  const onAction = () => {
    if (expired) return;
    if (moderating) {
      void navigate({ to: '/courses/$courseId', params: { courseId: course.id } });
      return;
    }
    if (course.action === 'bonus') {
      openDialog('bonus');
      return;
    }
    if (course.action === 'unlock') {
      void navigate({
        to: '/checkout',
        search: { courseId: course.id, courseTitle: course.title },
      });
      return;
    }
    void navigate({ to: '/courses/$courseId', params: { courseId: course.id } });
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-brand/40">
      <CourseThumb art={course.art} locked={locked} customArtUrl={course.customArtUrl} />
      <div className="flex flex-1 flex-col p-4">
        {(course.badge || course.isNew || course.price) && (
          <div className="mb-3 flex min-h-6 items-center justify-between gap-2">
            {course.badge ? (
              <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-success/12 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-success tabular-nums">
                <CalendarDays className="size-3.5 shrink-0" />
                <span className="truncate">{course.badge}</span>
              </span>
            ) : course.price ? (
              <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-bold tabular-nums text-muted-foreground">
                {course.price}
              </span>
            ) : (
              <span />
            )}
            {course.isNew && (
              <span className="shrink-0 rounded-full bg-brass px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brass-foreground">
                New
              </span>
            )}
          </div>
        )}
        <h3 className="line-clamp-2 text-[17px] font-bold leading-snug">{course.title}</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">{MENTOR}</p>
        <p className="mt-2 text-xs text-muted-foreground">{course.structure}</p>

        {expiryBadge && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${expiryBadge.toneClass}`}
              title="Complete the course before this deadline to earn your certificate"
            >
              <Clock className="size-3 shrink-0" />
              {expiryBadge.label}
            </span>
            {expiryBadge.urgentLabel && (
              <span
                className={`inline-flex items-center rounded-full bg-destructive px-2 py-0.5 text-[10.5px] font-bold text-destructive-foreground tabular-nums ${expiryBadge.blink ? 'animate-pulse' : ''}`}
              >
                {expiryBadge.urgentLabel}
              </span>
            )}
          </div>
        )}

        {showProgress && course.progress !== undefined && (
          <div className="mt-4 flex items-center gap-3">
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-valuenow={course.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${course.title} progress`}
            >
              <div
                className="h-full rounded-full bg-success"
                style={{ width: `${course.progress}%` }}
              />
            </div>
            <span className="text-xs font-bold tabular-nums text-success">{course.progress}%</span>
          </div>
        )}

        <div className="mt-auto pt-5">
          <Button
            variant={locked ? 'brass' : expired ? 'outline' : 'default'}
            disabled={expired}
            className="h-10 w-full rounded-lg"
            onClick={onAction}
          >
            {moderating ? 'View course' : course.cta}
          </Button>
        </div>
      </div>
      {course.update && (
        <div className="flex items-center gap-2 border-t border-border px-4 py-2.5 text-xs">
          {course.update.tag && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${course.update.tag === 'NEW' ? 'bg-brass text-brass-foreground' : 'bg-tint text-brand'}`}
            >
              {course.update.tag}
            </span>
          )}
          <span className="min-w-0 truncate text-muted-foreground">
            {course.update.tag === 'NEW'
              ? course.update.text.replace(/^NEW\s*/, '')
              : course.update.text}
          </span>
        </div>
      )}
    </article>
  );
}
