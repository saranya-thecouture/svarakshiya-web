import { COURSES, DURATIONS, MENTOR, PROGRAMS, type ThumbArt } from '@/data/courses';

export {
  COURSES as COURSES_MOCK,
  DURATIONS as DURATIONS_MOCK,
  MENTOR as MENTOR_MOCK,
  PROGRAMS as PROGRAMS_MOCK,
};

export interface CourseResource {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
}

export interface CourseLessonDetail {
  id: string;
  title: string;
  description: string | null;
  durationSeconds: number;
  /** 'recording' or 'live'. A live session has no video to watch. */
  kind?: string;
  /** When a live session runs, shown in place of a duration. */
  sessionAt?: string | null;
  /** Set once staff confirm the session happened. */
  liveCompletedAt?: string | null;
  practicePrompt: string | null;
  videoProviderId: string | null;
  isFreePreview: boolean;
  position: number;
  watchedSeconds: number;
  lastPositionSeconds?: number;
  progressPercent?: number;
  isCompleted: boolean;
  isLocked?: boolean;
  resources: CourseResource[];
}

export interface CourseModuleDetail {
  id: string;
  title: string;
  description: string | null;
  position: number;
  unlockAfterDays?: number;
  isLocked?: boolean;
  unlocksAt?: string | null;
  progressPercent?: number;
  lessons: CourseLessonDetail[];
}

export interface CourseDetail {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  minRoleRank: number;
  progressPercent: number;
  totalLessons: number;
  completedLessons: number;
  totalDurationSeconds: number;
  art: ThumbArt;
  customArtUrl?: string;
  mentor?: string;
  badge?: string;
  accessDurationDays?: number | null;
  expiresAt?: string | null;
  modules: CourseModuleDetail[];
  resources: CourseResource[];
}

export function courseDetailMock(courseId: string): CourseDetail {
  const base = COURSES.find((c) => c.id === courseId) ?? COURSES[0]!;
  const modules: CourseModuleDetail[] = base.modules.map((modTitle, mIdx) => {
    const lessonId = `${base.id}-mod-${mIdx + 1}-lesson-1`;
    return {
      id: `${base.id}-mod-${mIdx + 1}`,
      title: modTitle,
      description: `Module ${mIdx + 1} covering ${modTitle.toLowerCase()}.`,
      position: mIdx + 1,
      lessons: [
        {
          id: lessonId,
          title: `${modTitle} — Walkthrough`,
          description: `Step-by-step pattern drafting demonstration and fit notes for ${modTitle}. Keep your measuring tape, brown pattern paper, and French curve ready.`,
          durationSeconds: 18 * 60 + mIdx * 7 * 60 + 25,
          practicePrompt: null,
          videoProviderId: null,
          isFreePreview: mIdx === 0,
          position: 1,
          watchedSeconds: mIdx === 0 && (base.progress ?? 0) > 0 ? 600 : 0,
          isCompleted: mIdx === 0 && (base.progress ?? 0) >= 50,
          resources:
            mIdx === 0
              ? [
                  {
                    id: `${base.id}-res-1`,
                    title: `${modTitle} Reference Chart (PDF)`,
                    fileName: `${base.id}-guide.pdf`,
                    mimeType: 'application/pdf',
                  },
                ]
              : [],
        },
      ],
    };
  });

  const allLessons = modules.flatMap((m) => m.lessons);
  const completedLessons = allLessons.filter((l) => l.isCompleted).length;
  const totalDurationSeconds = allLessons.reduce((acc, l) => acc + l.durationSeconds, 0);

  return {
    id: base.id,
    slug: base.id,
    title: base.title,
    description: `${base.title} — ${base.structure}. Follow step-by-step pattern drafting lessons, download printable guides, and track your progress module by module.`,
    minRoleRank: 10,
    progressPercent:
      allLessons.length > 0 ? Math.round((completedLessons / allLessons.length) * 100) : 0,
    totalLessons: allLessons.length,
    completedLessons,
    totalDurationSeconds,
    art: base.art,
    mentor: MENTOR,
    badge: base.badge,
    modules,
    resources: [],
  };
}

/** Shape mirrors GET /api/v1/courses/:courseId/progress for Lovable previews. */
export function courseProgressMock(courseId: string) {
  const lesson = (n: number, percent: number, done: boolean) => ({
    id: `00000000-0000-4000-8000-00000000000${n}`,
    title:
      ['Taking Body Measurements', 'Reading a Measurement Chart', 'Drafting the Front Bodice'][
        n - 1
      ] ?? `Lesson ${n}`,
    moduleTitle: 'Measurements & Drafting',
    percent,
    isCompleted: done,
    watchedSeconds: Math.round((percent / 100) * 600),
  });

  return {
    course: { id: courseId, title: '21-Day Kurti Mastery Challenge', lessonCount: 3 },
    learners: [
      {
        userId: '00000000-0000-4000-8000-0000000000a1',
        username: 'lakshmi',
        email: 'lakshmi@example.com',
        firstName: 'Lakshmi',
        lastName: null,
        progressPercent: 67,
        status: 'active',
        lessonsCompleted: 2,
        lastActivityAt: new Date(Date.now() - 36e5).toISOString(),
        currentLesson: {
          id: '00000000-0000-4000-8000-000000000003',
          title: 'Drafting the Front Bodice',
          moduleTitle: 'Measurements & Drafting',
          percent: 12,
        },
        lessons: [lesson(1, 100, true), lesson(2, 100, true), lesson(3, 12, false)],
      },
      {
        userId: '00000000-0000-4000-8000-0000000000a2',
        username: 'viji',
        email: 'viji@example.com',
        firstName: 'Viji',
        lastName: null,
        progressPercent: 0,
        status: 'active',
        lessonsCompleted: 0,
        lastActivityAt: null,
        currentLesson: {
          id: '00000000-0000-4000-8000-000000000001',
          title: 'Taking Body Measurements',
          moduleTitle: 'Measurements & Drafting',
          percent: 0,
        },
        lessons: [lesson(1, 0, false), lesson(2, 0, false), lesson(3, 0, false)],
      },
    ],
  };
}
