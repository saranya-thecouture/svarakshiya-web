import { env } from '@/config/env';

/**
 * A non-2xx response from svarakshiya-core, carrying the error code and details
 * the API sent rather than flattening everything to a message string. Extends
 * Error, so existing `err instanceof Error` handling keeps working.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
import {
  SESSION_REVOKED_EVENT,
  getAuthSession,
  getDeviceInfo,
  setAuthSession,
  type AuthSession,
} from '@/lib/auth-session';

let refreshPromise: Promise<{ session: AuthSession | null; revoked: boolean }> | null = null;

function notifySessionRevoked(message?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SESSION_REVOKED_EVENT, { detail: { message } }));
}

async function refreshSession(): Promise<{ session: AuthSession | null; revoked: boolean }> {
  if (refreshPromise) return refreshPromise;

  const current = getAuthSession();
  if (!current?.refreshToken) {
    setAuthSession(null);
    return { session: null, revoked: false };
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${env.apiUrl}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refreshToken: current.refreshToken,
          deviceInfo: getDeviceInfo(),
        }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          error?: { code?: string; message?: string };
        };
        const isRevoked =
          errBody.error?.code === 'SESSION_REVOKED' ||
          errBody.error?.code === 'INVALID_REFRESH_TOKEN';
        if (isRevoked) {
          notifySessionRevoked(errBody.error?.message);
        } else {
          setAuthSession(null);
        }
        return { session: null, revoked: isRevoked };
      }
      const next = (await res.json()) as AuthSession;
      setAuthSession({
        accessToken: next.accessToken,
        refreshToken: next.refreshToken,
        user: next.user,
      });
      return { session: next, revoked: false };
    } catch {
      return { session: null, revoked: false };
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
    const errBody = (await res
      .clone()
      .json()
      .catch(() => ({}))) as { error?: { code?: string; message?: string } };
    if (errBody.error?.code === 'SESSION_REVOKED') {
      notifySessionRevoked(errBody.error.message);
      throw new Error(errBody.error.message ?? 'Session revoked');
    }

    const { session: refreshed } = await refreshSession();
    if (refreshed?.accessToken) {
      res = await fetch(`${env.apiUrl}${path}`, {
        ...init,
        headers: buildHeaders(refreshed.accessToken),
      });
    }
  }

  if (res.status === 401) {
    const errBody = (await res.json().catch(() => ({}))) as {
      error?: { code?: string; message?: string };
    };
    if (errBody.error?.code === 'SESSION_REVOKED') {
      notifySessionRevoked(errBody.error.message);
    }
    throw new Error(errBody.error?.message ?? 'Unauthorized');
  }

  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: { code?: string; message?: string; details?: unknown };
  };
  if (!res.ok) {
    throw new ApiError(
      data.error?.message ?? data.message ?? 'Request failed',
      res.status,
      data.error?.code,
      data.error?.details,
    );
  }
  return data as T;
}
