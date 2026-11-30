import { isLovableMode } from '@/config/env';
import {
  CHANNEL_GROUPS_MOCK,
  LEADERBOARD_MOCK,
  POSTS_MOCK,
  TIERS_MOCK,
  TOPIC_TAGS_MOCK,
} from '@/mocks/community.mock';

export function useChannelGroups() {
  if (isLovableMode) {
    return { data: CHANNEL_GROUPS_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/community/channels when svarakshiya-core Slice 3 is live
  return { data: CHANNEL_GROUPS_MOCK, isLoading: false };
}

export function useCommunityPosts() {
  if (isLovableMode) {
    return { data: POSTS_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/community/posts when svarakshiya-core Slice 3 is live
  return { data: POSTS_MOCK, isLoading: false };
}

export function useLeaderboard() {
  if (isLovableMode) {
    return { data: LEADERBOARD_MOCK, isLoading: false };
  }
  // TODO: Replace with GET /api/v1/community/leaderboard when svarakshiya-core Slice 3 is live
  return { data: LEADERBOARD_MOCK, isLoading: false };
}

export function useCommunityMeta() {
  if (isLovableMode) {
    return { tiers: TIERS_MOCK, topicTags: TOPIC_TAGS_MOCK };
  }
  // TODO: Replace with dynamic tiers & topic tags from API when Slice 3 is live
  return { tiers: TIERS_MOCK, topicTags: TOPIC_TAGS_MOCK };
}
