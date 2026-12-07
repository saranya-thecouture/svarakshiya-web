import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { Thread } from '@/data/community';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string | null;
  linkPath: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
}

const MOCK_NOTIFICATIONS: NotificationsResponse = {
  notifications: [
    {
      id: 'mock-n-1',
      type: 'system',
      title: 'Zoom link for 10 Dec Kurti Masterclass will be sent to your registered email',
      body: null,
      linkPath: '/courses',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-n-2',
      type: 'system',
      title: '5 Special Bonuses (₹6,995 value) unlock right after live attendance',
      body: null,
      linkPath: '/courses',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'mock-n-3',
      type: 'system',
      title: 'New in Princess Cut & Katori Blouse Drafting: 4 armhole curve templates [Demo]',
      body: null,
      linkPath: '/community',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
  ],
  unreadCount: 3,
};

export function useNotifications() {
  const session = useAuthSession();
  const canReadCommunity = Boolean(session?.user.permissions?.includes('community:read'));
  const query = useQuery({
    queryKey: ['notifications', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken && canReadCommunity,
    retry: false,
    queryFn: () => apiFetch<NotificationsResponse>('/api/v1/notifications'),
  });

  if (isLovableMode) {
    return { data: MOCK_NOTIFICATIONS, isLoading: false };
  }
  return {
    data: session
      ? (query.data ?? { notifications: [], unreadCount: 0 })
      : { notifications: [], unreadCount: 0 },
    isLoading: session ? query.isLoading : false,
  };
}

export function useMarkNotificationRead() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      if (isLovableMode) return { success: true as const };
      return apiFetch<{ success: true }>(`/api/v1/notifications/${notificationId}/read`, {
        method: 'POST',
      });
    },
    onSuccess: (_res, notificationId) => {
      let linkedThreadId: string | null = null;
      queryClient.setQueryData<NotificationsResponse>(
        ['notifications', session?.user.id ?? 'anon'],
        (prev) => {
          if (!prev) return prev;
          const target = prev.notifications.find((n) => n.id === notificationId);
          if (target?.type === 'dm' && target.linkPath) {
            linkedThreadId = /[?&]thread=([0-9a-f-]+)/i.exec(target.linkPath)?.[1] ?? null;
          }
          const next = prev.notifications.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n,
          );
          return {
            notifications: next,
            unreadCount: next.filter((n) => !n.isRead).length,
          };
        },
      );
      if (linkedThreadId) {
        queryClient.setQueryData<Thread[]>(
          ['dm-threads', session?.user.id ?? 'anon'],
          (prev = []) => prev.map((t) => (t.id === linkedThreadId ? { ...t, unread: 0 } : t)),
        );
      }
    },
  });
}

export function useMarkAllNotificationsRead() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (isLovableMode) return { success: true as const };
      return apiFetch<{ success: true }>('/api/v1/notifications/read-all', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.setQueryData<NotificationsResponse>(
        ['notifications', session?.user.id ?? 'anon'],
        (prev) => {
          if (!prev) return prev;
          return {
            notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
            unreadCount: 0,
          };
        },
      );
      queryClient.setQueryData<Thread[]>(['dm-threads', session?.user.id ?? 'anon'], (prev = []) =>
        prev.map((t) => ({ ...t, unread: 0 })),
      );
    },
  });
}
