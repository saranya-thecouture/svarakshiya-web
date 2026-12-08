import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isLovableMode } from '@/config/env';
import type { Thread } from '@/data/community';
import type { NotificationsResponse } from '@/hooks/useNotifications';
import { apiFetch } from '@/lib/api-client';
import { useAuthSession } from '@/lib/auth-session';
import { THREADS_MOCK } from '@/mocks/community.mock';

export interface MessageContact {
  id: string;
  username: string;
  name: string;
  headline: string;
  kind: 'mentor' | 'learner';
}

export interface ApiDirectMessage {
  id: string;
  from: 'me' | 'them';
  senderId: string;
  senderName: string;
  isSupport?: boolean;
  text: string;
  time: string;
  createdAt: string;
}

const MOCK_CONTACTS: MessageContact[] = [
  {
    id: 'mock-saranya',
    username: 'saranya',
    name: 'Saranya Rambhilash',
    headline: 'Founder & Lead Pattern Mentor',
    kind: 'mentor',
  },
  {
    id: 'mock-lakshmi',
    username: 'lakshmi',
    name: 'Lakshmi [Demo]',
    headline: 'Boutique Owner, Chennai',
    kind: 'learner',
  },
];

export function useMessageThreads() {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['dm-threads', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken,
    queryFn: async () => {
      const json = await apiFetch<{ threads: Thread[] }>('/api/v1/messages/threads');
      return json.threads;
    },
  });

  if (isLovableMode) {
    return { data: THREADS_MOCK, isLoading: false };
  }
  return {
    data: session ? (query.data ?? []) : [],
    isLoading: session ? query.isLoading : false,
  };
}

export function useMessageContacts(enabled = true) {
  const session = useAuthSession();
  const query = useQuery({
    queryKey: ['dm-contacts', session?.user.id ?? 'anon'],
    enabled: !isLovableMode && !!session?.accessToken && enabled,
    queryFn: async () => {
      const json = await apiFetch<{ contacts: MessageContact[] }>('/api/v1/messages/contacts');
      return json.contacts;
    },
  });

  if (isLovableMode) {
    return { data: MOCK_CONTACTS, isLoading: false };
  }
  return {
    data: session ? (query.data ?? []) : [],
    isLoading: session ? query.isLoading : false,
  };
}

export function useCreateThread() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientId: string): Promise<Thread> => {
      const json = await apiFetch<{ thread: Thread }>('/api/v1/messages/threads', {
        method: 'POST',
        body: JSON.stringify({ recipientId }),
      });
      return json.thread;
    },
    onSuccess: (thread) => {
      queryClient.setQueryData<Thread[]>(['dm-threads', session?.user.id ?? 'anon'], (prev = []) =>
        prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev],
      );
    },
  });
}

export function useOpenSupportThread() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<Thread> => {
      const json = await apiFetch<{ thread: Thread }>('/api/v1/messages/support', {
        method: 'POST',
      });
      return json.thread;
    },
    onSuccess: (thread) => {
      queryClient.setQueryData<Thread[]>(['dm-threads', session?.user.id ?? 'anon'], (prev = []) =>
        prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev],
      );
    },
  });
}

export function useSendDirectMessage() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { threadId: string; body: string }) => {
      const json = await apiFetch<{ message: ApiDirectMessage }>(
        `/api/v1/messages/threads/${input.threadId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ body: input.body }),
        },
      );
      return json.message;
    },
    onSuccess: (msg, { threadId }) => {
      queryClient.setQueryData<Thread[]>(['dm-threads', session?.user.id ?? 'anon'], (prev = []) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          const exists = t.messages.some((m) => m.id === msg.id);
          return {
            ...t,
            time: msg.time,
            unread: 0,
            messages: exists ? t.messages : [...t.messages, msg],
          };
        }),
      );
    },
  });
}

export function useMarkThreadRead() {
  const session = useAuthSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (threadId: string) =>
      apiFetch<{ success: true }>(`/api/v1/messages/threads/${threadId}/read`, {
        method: 'POST',
      }),
    onSuccess: (_res, threadId) => {
      const userId = session?.user.id ?? 'anon';
      queryClient.setQueryData<Thread[]>(['dm-threads', userId], (prev = []) =>
        prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)),
      );
      queryClient.setQueryData<NotificationsResponse>(['notifications', userId], (prev) => {
        if (!prev) return prev;
        const next = prev.notifications.map((n) =>
          n.type === 'dm' && n.linkPath?.includes(`thread=${threadId}`)
            ? { ...n, isRead: true }
            : n,
        );
        return {
          notifications: next,
          unreadCount: next.filter((n) => !n.isRead).length,
        };
      });
    },
  });
}
