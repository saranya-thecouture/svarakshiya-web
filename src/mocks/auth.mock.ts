import type { AuthResponse } from '@/hooks/useAuth';

export const AUTH_USER_MOCK: AuthResponse['user'] = {
  id: '00000000-0000-4000-8000-000000000001',
  username: 'demo_learner',
  email: 'demo@svarakshiya.in',
  firstName: 'Demo',
  lastName: 'Learner',
  avatarUrl: null,
  roles: [{ slug: 'learner', name: 'Learner', rank: 1 }],
  permissions: [],
  maxRank: 1,
};

export function authResponseMock(overrides: Partial<AuthResponse['user']> = {}): AuthResponse {
  return {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    user: { ...AUTH_USER_MOCK, ...overrides },
  };
}
