import { useSyncExternalStore } from 'react';
import type { paths } from '@/types/api';

export type AuthUser =
  paths['/api/v1/auth/login']['post']['responses']['200']['content']['application/json']['user'];

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

const STORAGE_KEY = 'svarakshiya_auth_session';
const SESSION_EVENT = 'svarakshiya:auth-session';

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
