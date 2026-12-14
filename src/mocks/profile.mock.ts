import type { MyProfile } from '@/hooks/useProfile';

export const MY_PROFILE_MOCK: MyProfile = {
  user: {
    id: '00000000-0000-4000-8000-000000000001',
    username: 'demo_learner',
    email: 'demo@svarakshiya.in',
    phone: null,
    isActive: true,
    lastLoginAt: null,
  },
  profile: {
    firstName: 'Priya',
    lastName: 'R. [Demo]',
    avatarUrl: null,
    headline: null,
    bio: 'Boutique owner from Chennai. Learning to draft kurti patterns that fit on the first try.',
    location: null,
    dateOfBirth: null,
    gender: null,
    city: null,
    state: null,
    country: null,
    completionPercent: 25,
    socialLinks: null,
    isPublic: true,
  },
  roles: [{ slug: 'bronze', name: 'Bronze', rank: 10 }],
  permissions: ['courses:read', 'community:read'],
  maxRank: 10,
};
