import { useQuery } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { ChannelGroup, Post } from '@/data/community';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';
import {
  CHANNEL_GROUPS_MOCK,
  LEADERBOARD_MOCK,
  POSTS_MOCK,
  TIERS_MOCK,
  TOPIC_TAGS_MOCK,
} from '@/mocks/community.mock';

interface SectionsApiResponse {
  sections: {
    id: string;
    slug: string;
    title: string;
    tag: string | null;
    hasNew: boolean;
    channels: {
      id: string;
      slug: string;
      name: string;
      description: string;
    }[];
  }[];
}

interface PostsApiResponse {
  posts: {
    id: string;
    channelId: string;
    channelName: string;
    postType: string;
    title: string;
    body: string;
    topicTag: string | null;
    isPinned: boolean;
    likesCount: number;
    commentsCount: number;
    createdAt: string;
    author: {
      id: string;
      username: string;
      name: string;
      headline: string | null;
    };
  }[];
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'S'
  );
}

export function useChannelGroups() {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['community-sections', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: async (): Promise<ChannelGroup[]> => {
      const json = await apiFetch<SectionsApiResponse>('/api/v1/community/sections');
      return json.sections.map((s) => ({
        id: s.id,
        title: s.title,
        tag: s.tag ?? undefined,
        hasNew: s.hasNew,
        channels: s.channels.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
        })),
      }));
    },
  });

  if (isLovableMode) {
    return { data: CHANNEL_GROUPS_MOCK, isLoading: false };
  }
  return {
    data: session ? (query.data ?? []) : [],
    isLoading: session ? query.isLoading : false,
  };
}

export function useCommunityPosts() {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['community-posts', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: async (): Promise<Post[]> => {
      const json = await apiFetch<PostsApiResponse>('/api/v1/community/posts');
      return json.posts.map((p) => ({
        id: p.id,
        author: p.author.name,
        initials: getInitials(p.author.name),
        role: p.author.headline ?? 'Member',
        time: p.isPinned ? 'Pinned' : new Date(p.createdAt).toLocaleDateString(),
        channelId: p.channelId,
        channelName: p.channelName,
        tier: p.postType,
        tags: p.topicTag ? [p.topicTag] : [],
        body: p.body,
        pinned: p.isPinned,
        preview: p.title ? { title: p.title, meta: p.channelName } : undefined,
        likes: p.likesCount,
        comments: [],
      }));
    },
  });

  if (isLovableMode) {
    return { data: POSTS_MOCK, isLoading: false };
  }
  return {
    data: session ? (query.data ?? []) : [],
    isLoading: session ? query.isLoading : false,
  };
}

export function useLeaderboard() {
  if (isLovableMode) {
    return { data: LEADERBOARD_MOCK, isLoading: false };
  }
  return { data: LEADERBOARD_MOCK, isLoading: false };
}

export function useCommunityMeta() {
  if (isLovableMode) {
    return { tiers: TIERS_MOCK, topicTags: TOPIC_TAGS_MOCK };
  }
  return { tiers: TIERS_MOCK, topicTags: TOPIC_TAGS_MOCK };
}
