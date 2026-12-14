import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import { apiFetch } from '@/lib/api-client';
import { getAuthSession, setAuthSession, useAuthSession } from '@/lib/auth-session';
import { MY_PROFILE_MOCK } from '@/mocks/profile.mock';

export type GenderOption = 'Male' | 'Female' | 'Other';

export interface MyProfile {
  user: {
    id: string;
    username: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    lastLoginAt: string | null;
  };
  profile: {
    firstName: string;
    lastName: string | null;
    avatarUrl: string | null;
    headline: string | null;
    bio: string | null;
    location: string | null;
    dateOfBirth: string | null;
    gender: GenderOption | null;
    city: string | null;
    state: string | null;
    country: string | null;
    completionPercent: number;
    socialLinks: Record<string, string> | null;
    isPublic: boolean;
  };
  roles: { slug: string; name: string; rank: number }[];
  permissions: string[];
  maxRank: number;
}

export interface UpdateMyProfileInput {
  firstName?: string;
  lastName?: string | null;
  bio?: string | null;
  avatarKey?: string | null;
  dateOfBirth?: string | null;
  gender?: GenderOption | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export const MY_PROFILE_QUERY_KEY = ['me', 'profile'] as const;

export function useMyProfile() {
  const session = useAuthSession();

  return useQuery({
    queryKey: MY_PROFILE_QUERY_KEY,
    enabled: isLovableMode || Boolean(session?.accessToken),
    queryFn: async (): Promise<MyProfile> => {
      if (isLovableMode) return MY_PROFILE_MOCK;
      return apiFetch<MyProfile>('/api/v1/auth/me');
    },
  });
}

/**
 * Keeps the stored session in step with the saved profile, so the header's name,
 * avatar, and initials update the moment the user saves instead of waiting for next login.
 */
function syncSessionProfile(profile: MyProfile): void {
  const session = getAuthSession();
  if (!session) return;
  setAuthSession({
    ...session,
    user: {
      ...session.user,
      firstName: profile.profile.firstName,
      lastName: profile.profile.lastName,
      avatarUrl: profile.profile.avatarUrl,
    },
  });
}

export function useUpdateMyProfile() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateMyProfileInput): Promise<MyProfile> => {
      if (isLovableMode) {
        return {
          ...MY_PROFILE_MOCK,
          profile: {
            ...MY_PROFILE_MOCK.profile,
            firstName: input.firstName ?? MY_PROFILE_MOCK.profile.firstName,
            lastName:
              input.lastName !== undefined ? input.lastName : MY_PROFILE_MOCK.profile.lastName,
            bio: input.bio !== undefined ? input.bio : MY_PROFILE_MOCK.profile.bio,
            dateOfBirth:
              input.dateOfBirth !== undefined
                ? input.dateOfBirth
                : MY_PROFILE_MOCK.profile.dateOfBirth,
            gender: input.gender !== undefined ? input.gender : MY_PROFILE_MOCK.profile.gender,
            city: input.city !== undefined ? input.city : MY_PROFILE_MOCK.profile.city,
            state: input.state !== undefined ? input.state : MY_PROFILE_MOCK.profile.state,
            country: input.country !== undefined ? input.country : MY_PROFILE_MOCK.profile.country,
          },
        };
      }
      return apiFetch<MyProfile>('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
    onSuccess: (data) => {
      qc.setQueryData(MY_PROFILE_QUERY_KEY, data);
      if (!isLovableMode) syncSessionProfile(data);
    },
  });
}

export function useUploadAvatar() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (file: File): Promise<MyProfile> => {
      if (isLovableMode) {
        return {
          ...MY_PROFILE_MOCK,
          profile: {
            ...MY_PROFILE_MOCK.profile,
            avatarUrl: URL.createObjectURL(file),
          },
        };
      }

      const presign = await apiFetch<{ uploadUrl: string; objectKey: string }>(
        '/api/v1/auth/me/avatar-upload',
        {
          method: 'POST',
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
          }),
        },
      );

      const putRes = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error('Failed to upload image to storage');
      }

      return apiFetch<MyProfile>('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ avatarKey: presign.objectKey }),
      });
    },
    onSuccess: (data) => {
      qc.setQueryData(MY_PROFILE_QUERY_KEY, data);
      if (!isLovableMode) syncSessionProfile(data);
    },
  });
}
