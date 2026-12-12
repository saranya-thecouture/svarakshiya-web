import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import { apiFetch } from '@/lib/api-client';
import { getAuthSession, setAuthSession, useAuthSession } from '@/lib/auth-session';
import { MY_PROFILE_MOCK } from '@/mocks/profile.mock';
import type { paths } from '@/types/api';

export type MyProfile =
  paths['/api/v1/auth/me']['get']['responses']['200']['content']['application/json'];

export type UpdateMyProfileInput = NonNullable<
  paths['/api/v1/auth/me']['patch']['requestBody']
>['content']['application/json'];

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
 * Keeps the stored session in step with the saved profile, so the header's name and
 * initials change the moment the user saves instead of waiting for the next login.
 */
function syncSessionName(profile: MyProfile): void {
  const session = getAuthSession();
  if (!session) return;
  setAuthSession({
    ...session,
    user: {
      ...session.user,
      firstName: profile.profile.firstName,
      lastName: profile.profile.lastName,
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
          profile: { ...MY_PROFILE_MOCK.profile, ...input },
        };
      }
      return apiFetch<MyProfile>('/api/v1/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
    onSuccess: (data) => {
      qc.setQueryData(MY_PROFILE_QUERY_KEY, data);
      if (!isLovableMode) syncSessionName(data);
    },
  });
}
