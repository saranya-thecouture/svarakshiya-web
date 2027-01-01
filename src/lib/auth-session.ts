import { useSyncExternalStore } from 'react';
import type { paths } from '@/types/api';

// Sign-in can answer without a session, so pick the branch that has one.
export type AuthUser = Extract<
  paths['/api/v1/auth/login']['post']['responses']['200']['content']['application/json'],
  { accessToken: string }
>['user'];

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

const STORAGE_KEY = 'svarakshiya_auth_session';
const DEVICE_ID_KEY = 'svarakshiya_device_id';
const SESSION_EVENT = 'svarakshiya:auth-session';
export const SESSION_REVOKED_EVENT = 'svarakshiya:session-revoked';

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'ssr';
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
    window.localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return 'unknown';
  }
}

export function getDeviceInfo(): string {
  if (typeof navigator === 'undefined') return 'Unknown device';
  const ua = navigator.userAgent;
  let browser = 'Browser';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('Chrome/') && !ua.includes('Edg/')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari';

  let os = 'Device';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  return `${browser} on ${os} (${getOrCreateDeviceId()})`.slice(0, 200);
}

let cachedRaw: string | null = null;
let cachedSession: AuthSession | null = null;

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  if (!raw) {
    cachedSession = null;
    return null;
  }
  try {
    cachedSession = JSON.parse(raw) as AuthSession;
  } catch {
    cachedSession = null;
  }
  return cachedSession;
}

export function setAuthSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  if (session) {
    const raw = JSON.stringify(session);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedSession = session;
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedSession = null;
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

function subscribe(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(SESSION_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SESSION_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(subscribe, getAuthSession, () => null);
}
