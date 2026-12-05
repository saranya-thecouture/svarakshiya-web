import { env } from '@/config/env';
import { getAuthSession, setAuthSession, type AuthSession } from '@/lib/auth-session';

let refreshPromise: Promise<AuthSession | null> | null = null;

async function refreshSession(): Promise<AuthSession | null> {
  if (refreshPromise) return refreshPromise;

  const current = getAuthSession();
  if (!current?.refreshToken) {
    setAuthSession(null);
    return null;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${env.apiUrl}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      });
      if (!res.ok) {
        setAuthSession(null);
        return null;
      }
      const next = (await res.json()) as AuthSession;
      setAuthSession({
        accessToken: next.accessToken,
        refreshToken: next.refreshToken,
        user: next.user,
      });
      return next;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getAuthSession();
  const buildHeaders = (token?: string) => {
    const headers = new Headers(init.headers);
    if (
      init.body !== undefined &&
      !(init.body instanceof FormData) &&
      !headers.has('Content-Type')
    ) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  };

  let res = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: buildHeaders(session?.accessToken),
  });

  if (res.status === 401 && session?.refreshToken) {
    const refreshed = await refreshSession();
    if (refreshed?.accessToken) {
      res = await fetch(`${env.apiUrl}${path}`, {
        ...init,
        headers: buildHeaders(refreshed.accessToken),
      });
    }
  }

  if (res.status === 401) {
    setAuthSession(null);
    throw new Error('Session expired. Please log in again.');
  }

  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new Error(data.error?.message ?? data.message ?? 'Request failed');
  }
  return data as T;
}
