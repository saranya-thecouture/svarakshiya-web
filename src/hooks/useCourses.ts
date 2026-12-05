import { useQuery } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { Course } from '@/data/courses';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';
import { COURSES_MOCK, DURATIONS_MOCK, MENTOR_MOCK, PROGRAMS_MOCK } from '@/mocks/courses.mock';

interface CoursesResponse {
  courses: Course[];
  maxRank: number;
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
