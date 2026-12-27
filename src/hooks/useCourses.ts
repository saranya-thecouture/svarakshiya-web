import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload as TusUpload } from 'tus-js-client';
import { isLovableMode } from '@/config/env';
import type { Course } from '@/data/courses';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';
import type { paths } from '@/types/api';
import {
  COURSES_MOCK,
  DURATIONS_MOCK,
  MENTOR_MOCK,
  PROGRAMS_MOCK,
  courseDetailMock,
  courseProgressMock,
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
  lastPositionSeconds?: number;
  lessonProgressPercent?: number;
  isCompleted: boolean;
  progressPercent: number;
}

export interface LocalLessonProgressBackup {
  lastPositionSeconds: number;
  pendingRanges: [number, number][];
  durationSeconds?: number;
  updatedAt: number;
}

function getBackupKey(userId: string | undefined, lessonId: string): string {
  return `svarakshiya:lesson-progress:${userId ?? 'anon'}:${lessonId}`;
}

export function readLocalLessonBackup(
  userId: string | undefined,
  lessonId: string,
): LocalLessonProgressBackup | null {
  try {
    const raw = window.localStorage.getItem(getBackupKey(userId, lessonId));
    if (!raw) return null;
    return JSON.parse(raw) as LocalLessonProgressBackup;
  } catch {
    return null;
  }
}

export function writeLocalLessonBackup(
  userId: string | undefined,
  lessonId: string,
  backup: LocalLessonProgressBackup,
): void {
  try {
    window.localStorage.setItem(getBackupKey(userId, lessonId), JSON.stringify(backup));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalLessonBackup(userId: string | undefined, lessonId: string): void {
  try {
    window.localStorage.removeItem(getBackupKey(userId, lessonId));
  } catch {
    // Ignore
  }
}

interface SignedAttachmentResponse {
  url: string;
  fileName: string;
  mimeType: string;
  expiresInSeconds: number;
}

export function formatModuleUnlockDate(iso: string, alwaysShowYear = false): string {
  const date = new Date(iso);
  const includeYear = alwaysShowYear || date.getFullYear() !== new Date().getFullYear();
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
  });
}

export interface CourseExpiryBadgeInfo {
  label: string;
  urgentLabel: string | null;
  isExpired: boolean;
  toneClass: string;
  blink: boolean;
}

export function getCourseExpiryBadge(
  expiresAt?: string | null,
  accessDurationDays?: number | null,
): CourseExpiryBadgeInfo | null {
  if (!expiresAt || !accessDurationDays || accessDurationDays <= 0) return null;
  const expiryDate = new Date(expiresAt);
  const remainingMs = expiryDate.getTime() - Date.now();
  const totalMs = accessDurationDays * 86_400_000;
  const remainingPct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
  const isExpired = remainingMs <= 0;
  const dateLabel = formatModuleUnlockDate(expiresAt);

  if (isExpired) {
    return {
      label: `Expired ${dateLabel}`,
      urgentLabel: null,
      isExpired: true,
      toneClass: 'border-destructive/40 bg-destructive/12 text-destructive',
      blink: false,
    };
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expiryDayStart = new Date(
    expiryDate.getFullYear(),
    expiryDate.getMonth(),
    expiryDate.getDate(),
  ).getTime();
  const calendarDaysLeft = Math.round((expiryDayStart - todayStart) / 86_400_000);

  let urgentLabel: string | null = null;
  if (calendarDaysLeft <= 0) {
    urgentLabel = 'Expires Today';
  } else if (calendarDaysLeft === 1) {
    urgentLabel = '1 day left';
  } else if (calendarDaysLeft <= 5) {
    urgentLabel = `${calendarDaysLeft} days left`;
  }

  const isUrgent = calendarDaysLeft <= 5;

  if (isUrgent || remainingPct <= 33.33) {
    return {
      label: `Expires ${dateLabel}`,
      urgentLabel,
      isExpired: false,
      toneClass: 'border-destructive/40 bg-destructive/12 text-destructive',
      blink: isUrgent,
    };
  }
  if (remainingPct <= 66.67) {
    return {
      label: `Expires ${dateLabel}`,
      urgentLabel: null,
      isExpired: false,
      toneClass: 'border-amber-500/40 bg-amber-500/12 text-amber-600 dark:text-amber-400',
      blink: false,
    };
  }
  return {
    label: `Expires ${dateLabel}`,
    urgentLabel: null,
    isExpired: false,
    toneClass: 'border-success/35 bg-success/12 text-success',
    blink: false,
  };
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
      watchedRanges?: [number, number][];
      lastPositionSeconds?: number;
      durationSeconds?: number;
      watchedSeconds?: number;
      isCompleted?: boolean;
      keepalive?: boolean;
    }): Promise<ProgressResponse> => {
      if (isLovableMode) {
        return {
          lessonId: input.lessonId,
          watchedSeconds: input.watchedSeconds ?? 0,
          lastPositionSeconds: input.lastPositionSeconds ?? 0,
          lessonProgressPercent: input.isCompleted ? 100 : 0,
          isCompleted: input.isCompleted ?? true,
          progressPercent: input.isCompleted ? 100 : 0,
        };
      }
      return apiFetch<ProgressResponse>(
        `/api/v1/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(input.lessonId)}/progress`,
        {
          method: 'POST',
          keepalive: input.keepalive,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            watchedRanges: input.watchedRanges,
            lastPositionSeconds: input.lastPositionSeconds,
            durationSeconds: input.durationSeconds,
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

export interface LessonPlaybackResponse {
  provider: 'local' | 'bunny' | 'external' | null;
  streamType: 'hls' | 'mp4' | null;
  playbackUrl: string | null;
  expiresAt: string | null;
}

export function useLessonPlayback(courseId: string, lessonId: string | undefined) {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['lesson-playback', courseId, lessonId ?? 'none', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken && Boolean(courseId) && Boolean(lessonId),
    queryFn: () =>
      apiFetch<LessonPlaybackResponse>(
        `/api/v1/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId!)}/playback`,
      ),
    staleTime: 45 * 60 * 1000,
  });

  if (isLovableMode) {
    return { data: undefined, isLoading: false };
  }

  return {
    data: query.data,
    isLoading: query.isLoading,
  };
}

interface LessonVideoUploadInit {
  provider: 'local' | 'bunny';
  method: 'PUT' | 'TUS';
  uploadUrl: string;
  videoProviderId: string;
  headers: Record<string, string>;
}

export async function uploadLessonVideo(input: {
  courseId: string;
  lessonId: string;
  file: File;
  onProgress?: (percent: number) => void;
}): Promise<LessonVideoUploadInit> {
  const init = await apiFetch<LessonVideoUploadInit>(
    `/api/v1/courses/${encodeURIComponent(input.courseId)}/lessons/${encodeURIComponent(input.lessonId)}/video-upload`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: input.file.name,
        contentType: input.file.type || 'video/mp4',
      }),
    },
  );

  if (init.method === 'TUS') {
    await new Promise<void>((resolve, reject) => {
      const upload = new TusUpload(input.file, {
        endpoint: init.uploadUrl,
        chunkSize: 5 * 1024 * 1024,
        retryDelays: [0, 3000, 5000, 10000],
        headers: init.headers,
        metadata: {
          filetype: input.file.type || 'video/mp4',
          title: input.file.name,
        },
        onError: (err) => reject(err),
        onProgress: (bytesUploaded, bytesTotal) => {
          if (bytesTotal > 0) {
            input.onProgress?.(Math.round((bytesUploaded / bytesTotal) * 100));
          }
        },
        onSuccess: () => resolve(),
      });
      upload.start();
    });
  } else {
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', init.uploadUrl, true);
      for (const [k, v] of Object.entries(init.headers)) {
        xhr.setRequestHeader(k, v);
      }
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          input.onProgress?.(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Video upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during video upload'));
      xhr.send(input.file);
    });
  }

  const confirmed = await apiFetch<{ videoProviderId: string; streamType: 'hls' | 'mp4' }>(
    `/api/v1/courses/${encodeURIComponent(input.courseId)}/lessons/${encodeURIComponent(input.lessonId)}/video-confirm`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoProviderId: init.videoProviderId }),
    },
  );

  return {
    ...init,
    videoProviderId: confirmed.videoProviderId,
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

export type CourseProgressPanel =
  paths['/api/v1/courses/{courseId}/progress']['get']['responses'][200]['content']['application/json'];
export type LearnerProgress = CourseProgressPanel['learners'][number];

/**
 * Every learner's progress in one course, for moderation.
 *
 * Needs `progress:read:all`, which admin and support hold; `canSeeLearnerProgress`
 * is how a page decides whether to offer it. Staff are left out of the list by
 * the API, so this never shows moderators as students.
 */
export function useCourseProgress(courseId: string) {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['course-progress', courseId, session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken && Boolean(courseId),
    queryFn: () =>
      apiFetch<CourseProgressPanel>(`/api/v1/courses/${encodeURIComponent(courseId)}/progress`),
  });

  if (isLovableMode) {
    return { data: courseProgressMock(courseId), isLoading: false, error: null };
  }

  return { data: query.data, isLoading: query.isLoading, error: query.error };
}

/**
 * Whether this person may open the learner progress panel.
 *
 * Read from the permission rather than from a role name, so granting
 * `progress:read:all` to a new role is enough and this never has to change.
 */
export function useCanSeeLearnerProgress(): boolean {
  const session = useAuthSession();
  if (isLovableMode) return true;
  return Boolean(session?.user.permissions?.includes('progress:read:all'));
}
