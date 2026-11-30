import { isLovableMode } from '@/config/env';
import { COURSES_MOCK, DURATIONS_MOCK, MENTOR_MOCK, PROGRAMS_MOCK } from '@/mocks/courses.mock';

export function useCourses() {
  if (isLovableMode) {
    return { data: COURSES_MOCK, isLoading: false };
  }
  // TODO: Replace with TanStack Query call to GET /api/v1/courses when svarakshiya-core Slice 2 is live
  return { data: COURSES_MOCK, isLoading: false };
}

export function useCourseFiltersMeta() {
  if (isLovableMode) {
    return {
      programs: PROGRAMS_MOCK,
      durations: DURATIONS_MOCK,
    };
  }
  // TODO: Replace with API-backed filter metadata when svarakshiya-core Slice 2 is live
  return {
    programs: PROGRAMS_MOCK,
    durations: DURATIONS_MOCK,
  };
}

export function useMentor() {
  if (isLovableMode) {
    return { name: MENTOR_MOCK };
  }
  // TODO: Replace with academy/mentor metadata endpoint when available
  return { name: MENTOR_MOCK };
}
