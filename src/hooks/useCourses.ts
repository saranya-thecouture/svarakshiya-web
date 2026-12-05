import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { Course } from '@/data/courses';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';
import {
  COURSES_MOCK,
  DURATIONS_MOCK,
  MENTOR_MOCK,
  PROGRAMS_MOCK,
  courseDetailMock,
  type CourseDetail,
} from '@/mocks/courses.mock';

export type { CourseDetail };

interface CoursesResponse {
  courses: Course[];
  maxRank: number;
}

interface ProgressResponse {
  lessonId: string;
  watchedSeconds: number;
  isCompleted: boolean;
  progressPercent: number;
}

interface SignedAttachmentResponse {
  url: string;
  fileName: string;
  mimeType: string;
  expiresInSeconds: number;
}

export function useCourses() {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['courses', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: () => apiFetch<CoursesResponse>('/api/v1/courses'),
  });

  if (isLovableMode) {
    return { data: COURSES_MOCK, isLoading: false };
  }

  return {
    data: session ? (query.data?.courses ?? []) : [],
    isLoading: session ? query.isLoading : false,
  };
}

export function useCourseDetail(courseId: string) {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['course-detail', courseId, session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken && Boolean(courseId),
    queryFn: () => apiFetch<CourseDetail>(`/api/v1/courses/${encodeURIComponent(courseId)}`),
  });

  if (isLovableMode) {
    return { data: courseDetailMock(courseId), isLoading: false, error: null };
  }

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
  };
}

export function useUpdateLessonProgress(courseId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      lessonId: string;
      watchedSeconds?: number;
      isCompleted?: boolean;
    }): Promise<ProgressResponse> => {
      if (isLovableMode) {
        return {
          lessonId: input.lessonId,
          watchedSeconds: input.watchedSeconds ?? 0,
          isCompleted: input.isCompleted ?? true,
          progressPercent: input.isCompleted ? 100 : 0,
        };
      }
      return apiFetch<ProgressResponse>(
        `/api/v1/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(input.lessonId)}/progress`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            watchedSeconds: input.watchedSeconds,
            isCompleted: input.isCompleted,
          }),
        },
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['course-detail', courseId] });
      void qc.invalidateQueries({ queryKey: ['courses'] });
    },
  });
}

export async function fetchAttachmentSignedUrl(attachmentId: string): Promise<string> {
  if (isLovableMode) {
    return '#';
  }
  const res = await apiFetch<SignedAttachmentResponse>(
    `/api/v1/attachments/${encodeURIComponent(attachmentId)}/url`,
  );
  return res.url;
}

export function useCourseFiltersMeta() {
  if (isLovableMode) {
    return {
      programs: PROGRAMS_MOCK,
      durations: DURATIONS_MOCK,
    };
  }
  return {
    programs: PROGRAMS_MOCK,
    durations: DURATIONS_MOCK,
  };
}

export function useMentor() {
  if (isLovableMode) {
    return { name: MENTOR_MOCK };
  }
  return { name: MENTOR_MOCK };
}
