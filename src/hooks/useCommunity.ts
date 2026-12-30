import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { env, isLovableMode } from '@/config/env';
import type {
  ChannelGroup,
  ChannelPostingPolicy,
  ChannelReactionPolicy,
  Comment,
  Post,
  Thread,
} from '@/data/community';
import type { ApiDirectMessage } from '@/hooks/useMessages';
import type { NotificationItem, NotificationsResponse } from '@/hooks/useNotifications';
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
    minRoleRank: number;
    channels: {
      id: string;
      slug: string;
      name: string;
      description: string;
      minRoleRank: number;
      minWriteRoleRank: number;
      canPost: boolean;
      postingPolicy: ChannelPostingPolicy;
      reactionPolicy: ChannelReactionPolicy;
    }[];
  }[];
}

interface ApiComment {
  id: string;
  postId: string;
  parentCommentId: string | null;
  commentType: string;
  body: string;
  likesCount: number | null;
  likedByMe: boolean;
  createdAt: string;
  author: {
    id: string;
    username: string;
    name: string;
    headline: string | null;
  };
}

interface ApiPost {
  id: string;
  channelId: string;
  channelName: string;
  channelIds: string[];
  channelNames: string[];
  postType: string;
  title: string;
  body: string;
  topicTag: string | null;
  isPinned: boolean;
  likesCount: number | null;
  commentsCount: number | null;
  likedByMe: boolean;
  effectiveReactions: ChannelReactionPolicy;
  attachments: {
    id: string;
    fileName: string;
    mimeType: string;
    title: string | null;
  }[];
  comments: ApiComment[];
  createdAt: string;
  author: {
    id: string;
    username: string;
    name: string;
    headline: string | null;
  };
}

interface PostsApiResponse {
  posts: ApiPost[];
}

export interface CommunityPolicyOption {
  id: string;
  slug: string;
  name: string;
  description: string;
  policyType: string;
}

/** Close code the API uses when it rejects the token (community.ws.ts). */
const WS_AUTH_REJECTED = 4001;
const WS_RECONNECT_BASE_MS = 1000;
const WS_RECONNECT_MAX_MS = 30000;

const MOCK_POST_POLICIES: CommunityPolicyOption[] = [
  {
    id: 'mock-post-no-comments',
    slug: 'post-no-comments',
    name: 'Disable Comments on Post',
    description: 'Post-level override disabling replies while keeping likes active.',
    policyType: 'post',
  },
  {
    id: 'mock-post-hide-counts',
    slug: 'post-hide-counts',
    name: 'Hide Reaction & Comment Counts',
    description: 'Post-level override hiding like and comment counts from learners.',
    policyType: 'post',
  },
];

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

function mapApiComment(c: ApiComment): Comment {
  return {
    id: c.id,
    postId: c.postId,
    parentCommentId: c.parentCommentId,
    author: c.author.name,
    text: c.body,
    likesCount: c.likesCount,
    likedByMe: c.likedByMe,
    createdAt: c.createdAt,
  };
}

function mapApiPost(p: ApiPost): Post {
  return {
    id: p.id,
    author: p.author.name,
    initials: getInitials(p.author.name),
    role: p.author.headline ?? 'Member',
    time: p.isPinned ? 'Pinned' : new Date(p.createdAt).toLocaleDateString(),
    channelId: p.channelId,
    channelName: p.channelName,
    channelIds: p.channelIds,
    channelNames: p.channelNames,
    tier: p.postType,
    tags: p.topicTag ? [p.topicTag] : [],
    title: p.title,
    body: p.body,
    pinned: p.isPinned,
    preview: p.title ? { title: p.title, meta: p.channelNames.join(' • ') } : undefined,
    likes: p.likesCount,
    commentsCount: p.commentsCount,
    likedByMe: p.likedByMe,
    effectiveReactions: p.effectiveReactions,
    attachments: p.attachments,
    comments: p.comments.map(mapApiComment),
  };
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
          minRoleRank: c.minRoleRank,
          minWriteRoleRank: c.minWriteRoleRank,
          canPost: c.canPost,
          postingPolicy: c.postingPolicy,
          reactionPolicy: c.reactionPolicy,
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
      return json.posts.map(mapApiPost);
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

export function usePostPolicies() {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['community-policies', 'post', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: async () => {
      const json = await apiFetch<{ policies: CommunityPolicyOption[] }>(
        '/api/v1/community/policies?type=post',
      );
      return json.policies;
    },
  });

  if (isLovableMode) {
    return { data: MOCK_POST_POLICIES, isLoading: false };
  }
  return { data: session ? (query.data ?? []) : [], isLoading: false };
}

/**
 * Uploads a single file using the backend S3 presign flow and returns its attachment UUID.
 */
async function uploadAttachmentFile(file: File): Promise<string> {
  const presigned = await apiFetch<{ attachmentId: string; uploadUrl: string }>(
    '/api/v1/attachments/presign',
    {
      method: 'POST',
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      }),
    },
  );

  const uploadRes = await fetch(presigned.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error(`Upload failed for ${file.name}`);
  }

  return presigned.attachmentId;
}

export function useCreatePost() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      channelIds: string[];
      channelNames?: string[];
      title: string;
      body: string;
      topicTag?: string;
      policyId?: string | null;
      files?: File[];
    }): Promise<Post> => {
      if (isLovableMode) {
        const displayName =
          [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') ||
          session?.user.username ||
          'Saranya Learner [Demo]';
        return {
          id: `mock-${Date.now()}`,
          author: displayName,
          initials: getInitials(displayName),
          role: 'Member',
          time: 'Just now',
          channelId: input.channelIds[0] ?? 'kurti-qa',
          channelName: input.channelNames?.[0] ?? 'Channel',
          channelIds: input.channelIds,
          channelNames: input.channelNames ?? ['Channel'],
          tier: 'discussion',
          tags: input.topicTag ? [input.topicTag] : [],
          title: input.title,
          body: input.body,
          likes: 0,
          commentsCount: 0,
          likedByMe: false,
          comments: [],
        };
      }

      const attachmentIds: string[] = [];
      for (const file of input.files ?? []) {
        attachmentIds.push(await uploadAttachmentFile(file));
      }

      const json = await apiFetch<{ post: ApiPost }>('/api/v1/community/posts', {
        method: 'POST',
        body: JSON.stringify({
          channelIds: input.channelIds,
          title: input.title,
          body: input.body,
          topicTag: input.topicTag || null,
          policyId: input.policyId || null,
          attachmentIds,
        }),
      });
      return mapApiPost(json.post);
    },
    onSuccess: (created) => {
      queryClient.setQueryData<Post[]>(
        ['community-posts', session?.user.id ?? 'anon'],
        (prev = []) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]),
      );
    },
  });
}

export function useCreateComment() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      postId: string;
      body: string;
      parentCommentId?: string;
    }): Promise<{ comment: Comment; commentsCount: number | null }> => {
      if (isLovableMode) {
        const displayName =
          [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') ||
          session?.user.username ||
          'Learner [Demo]';
        return {
          comment: {
            id: `mock-c-${Date.now()}`,
            postId: input.postId,
            parentCommentId: input.parentCommentId ?? null,
            author: displayName,
            text: input.body,
            likesCount: 0,
            likedByMe: false,
            createdAt: new Date().toISOString(),
          },
          commentsCount: null,
        };
      }

      const json = await apiFetch<{ comment: ApiComment; commentsCount: number | null }>(
        `/api/v1/community/posts/${input.postId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            body: input.body,
            ...(input.parentCommentId ? { parentCommentId: input.parentCommentId } : {}),
          }),
        },
      );
      return { comment: mapApiComment(json.comment), commentsCount: json.commentsCount };
    },
    onSuccess: ({ comment, commentsCount }, variables) => {
      queryClient.setQueryData<Post[]>(
        ['community-posts', session?.user.id ?? 'anon'],
        (prev = []) =>
          prev.map((post) => {
            if (post.id !== variables.postId) return post;
            const exists = comment.id && post.comments.some((c) => c.id === comment.id);
            return {
              ...post,
              commentsCount:
                commentsCount !== null
                  ? commentsCount
                  : post.commentsCount !== null && post.commentsCount !== undefined
                    ? post.commentsCount + (exists ? 0 : 1)
                    : post.commentsCount,
              comments: exists ? post.comments : [...post.comments, comment],
            };
          }),
      );
    },
  });
}

export function useTogglePostLike() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (isLovableMode) return { liked: true, likesCount: null };
      return apiFetch<{ liked: boolean; likesCount: number | null }>(
        `/api/v1/community/posts/${postId}/like`,
        { method: 'POST' },
      );
    },
    onSuccess: (res, postId) => {
      if (isLovableMode) return;
      queryClient.setQueryData<Post[]>(
        ['community-posts', session?.user.id ?? 'anon'],
        (prev = []) =>
          prev.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likedByMe: res.liked,
                  likes: res.likesCount,
                }
              : post,
          ),
      );
    },
  });
}

export function useToggleCommentLike() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { postId: string; commentId: string }) => {
      if (isLovableMode) return { liked: true, likesCount: null };
      return apiFetch<{ liked: boolean; likesCount: number | null }>(
        `/api/v1/community/comments/${input.commentId}/like`,
        { method: 'POST' },
      );
    },
    onSuccess: (res, { postId, commentId }) => {
      if (isLovableMode) return;
      queryClient.setQueryData<Post[]>(
        ['community-posts', session?.user.id ?? 'anon'],
        (prev = []) =>
          prev.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: post.comments.map((c) =>
                    c.id === commentId
                      ? { ...c, likedByMe: res.liked, likesCount: res.likesCount }
                      : c,
                  ),
                }
              : post,
          ),
      );
    },
  });
}

/**
 * Maintains a live WebSocket subscription to `/api/v1/community/ws` and updates React Query caches.
 */
export function useCommunityLive(onNewPost?: (channelIds: string[]) => void): void {
  const session = useAuthSession();
  const queryClient = useQueryClient();
  const onNewPostRef = useRef(onNewPost);
  onNewPostRef.current = onNewPost;

  useEffect(() => {
    if (isLovableMode || !session?.accessToken || !session.user.id) {
      return;
    }

    let closedByEffect = false;
    let reconnectTimer: number | undefined;
    let socket: WebSocket | null = null;
    let reconnectAttempts = 0;
    const queryKey = ['community-posts', session.user.id];

    const connect = () => {
      const wsBase = env.apiUrl.replace(/^http/, 'ws').replace(/\/$/, '');
      const url = `${wsBase}/api/v1/community/ws?token=${encodeURIComponent(session.accessToken)}`;
      socket = new WebSocket(url);

      socket.onopen = () => {
        reconnectAttempts = 0;
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as
            | { type: 'post:created'; channelIds: string[]; post: ApiPost }
            | { type: 'comment:created'; postId: string; comment: ApiComment }
            | {
                type: 'like:toggled';
                targetType: 'post' | 'comment';
                targetId: string;
                likesCount: number;
                actorUserId: string;
                liked: boolean;
              }
            | { type: 'post:policy_updated' }
            | {
                type: 'dm:created';
                threadId: string;
                senderUserId: string;
                message: ApiDirectMessage;
              }
            | {
                type: 'notification:created';
                notification: NotificationItem;
              };

          if (msg.type === 'post:created') {
            const mapped = mapApiPost(msg.post);
            queryClient.setQueryData<Post[]>(queryKey, (prev = []) =>
              prev.some((p) => p.id === mapped.id) ? prev : [mapped, ...prev],
            );
            if (msg.post.author.id !== session.user.id) {
              onNewPostRef.current?.(msg.channelIds);
            }
          } else if (msg.type === 'comment:created') {
            const mappedComment = mapApiComment(msg.comment);
            queryClient.setQueryData<Post[]>(queryKey, (prev = []) =>
              prev.map((post) => {
                if (post.id !== msg.postId) return post;
                if (post.comments.some((c) => c.id === mappedComment.id)) return post;
                const showCount = post.effectiveReactions?.showCommentCount !== false;
                return {
                  ...post,
                  commentsCount: showCount
                    ? (post.commentsCount ?? post.comments.length) + 1
                    : null,
                  comments: [...post.comments, mappedComment],
                };
              }),
            );
          } else if (msg.type === 'like:toggled') {
            queryClient.setQueryData<Post[]>(queryKey, (prev = []) =>
              prev.map((post) => {
                if (msg.targetType === 'post' && post.id === msg.targetId) {
                  const showLikes = post.effectiveReactions?.showLikeCount !== false;
                  return {
                    ...post,
                    likes: showLikes ? msg.likesCount : null,
                    likedByMe: msg.actorUserId === session.user.id ? msg.liked : post.likedByMe,
                  };
                }
                if (msg.targetType === 'comment') {
                  const showLikes = post.effectiveReactions?.showLikeCount !== false;
                  return {
                    ...post,
                    comments: post.comments.map((c) =>
                      c.id === msg.targetId
                        ? {
                            ...c,
                            likesCount: showLikes ? msg.likesCount : null,
                            likedByMe:
                              msg.actorUserId === session.user.id ? msg.liked : c.likedByMe,
                          }
                        : c,
                    ),
                  };
                }
                return post;
              }),
            );
          } else if (msg.type === 'post:policy_updated') {
            void queryClient.invalidateQueries({ queryKey });
          } else if (msg.type === 'dm:created') {
            const dmKey = ['dm-threads', session.user.id];
            const isFromMe = msg.senderUserId === session.user.id;
            const normalizedMsg = {
              ...msg.message,
              from: isFromMe ? ('me' as const) : ('them' as const),
            };
            const existingThreads = queryClient.getQueryData<Thread[]>(dmKey);
            if (!existingThreads || !existingThreads.some((t) => t.id === msg.threadId)) {
              void queryClient.invalidateQueries({ queryKey: dmKey });
            } else {
              queryClient.setQueryData<Thread[]>(dmKey, (prev = []) =>
                prev.map((t) => {
                  if (t.id !== msg.threadId) return t;
                  if (t.messages.some((m) => m.id === normalizedMsg.id)) return t;
                  return {
                    ...t,
                    time: normalizedMsg.time,
                    unread: isFromMe ? t.unread : t.unread + 1,
                    messages: [...t.messages, normalizedMsg],
                  };
                }),
              );
            }
          } else if (msg.type === 'notification:created') {
            const notifKey = ['notifications', session.user.id];
            queryClient.setQueryData<NotificationsResponse>(notifKey, (prev) => {
              const current = prev ?? { notifications: [], unreadCount: 0 };
              if (current.notifications.some((n) => n.id === msg.notification.id)) {
                return current;
              }
              const nextList = [msg.notification, ...current.notifications].slice(0, 30);
              return {
                notifications: nextList,
                unreadCount: nextList.filter((n) => !n.isRead).length,
              };
            });
          }
        } catch {
          // Ignore malformed WS payloads
        }
      };

      socket.onclose = (event) => {
        if (closedByEffect) {
          return;
        }

        // 4001 is the server refusing the token (community.ws.ts). Retrying
        // with the same token cannot succeed, and a refreshed one re-runs this
        // effect anyway, since session.accessToken is a dependency.
        if (event.code === WS_AUTH_REJECTED) {
          return;
        }

        // A flat retry meant that an endpoint which could never succeed — as
        // ours could not while nginx was dropping the upgrade — was hit every
        // few seconds by every open tab, for as long as it stayed open. Backing
        // off keeps a brief network blip cheap to recover from while a genuine
        // outage costs one attempt every half minute.
        const base = Math.min(WS_RECONNECT_MAX_MS, WS_RECONNECT_BASE_MS * 2 ** reconnectAttempts);
        const jitter = base * 0.25 * (Math.random() * 2 - 1);
        reconnectAttempts += 1;
        reconnectTimer = window.setTimeout(connect, Math.round(base + jitter));
      };
    };

    connect();

    return () => {
      closedByEffect = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [queryClient, session?.accessToken, session?.user.id]);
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
