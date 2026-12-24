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
