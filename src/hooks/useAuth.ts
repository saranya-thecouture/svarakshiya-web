import { useMutation, useQueryClient } from '@tanstack/react-query';
import { env, isLovableMode } from '@/config/env';
import { getDeviceInfo, setAuthSession, useAuthSession } from '@/lib/auth-session';
import { authResponseMock } from '@/mocks/auth.mock';
import type { paths } from '@/types/api';

type Body<P extends keyof paths> = paths[P] extends {
  post: { requestBody: { content: { 'application/json': infer B } } };
}
  ? B
  : never;

export type LoginRequest = Body<'/api/v1/auth/login'>;
export type RegisterRequest = Body<'/api/v1/auth/register'>;
export type GoogleLoginRequest = Body<'/api/v1/auth/google'>;
export type LogoutRequest = Body<'/api/v1/auth/logout'>;
export type AuthResponse =
  paths['/api/v1/auth/login']['post']['responses'][200]['content']['application/json'];
export type LogoutResponse =
  paths['/api/v1/auth/logout']['post']['responses'][200]['content']['application/json'];

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: { code?: string; message?: string };
  };
  if (!res.ok) {
    const err = new Error(
      data.error?.message ?? data.message ?? 'Something went wrong. Please try again.',
    ) as Error & { code?: string };
    err.code = data.error?.code;
    throw err;
  }
  return data as T;
}

export { useAuthSession };

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: LoginRequest): Promise<AuthResponse> => {
      if (isLovableMode) {
        await delay();
        return authResponseMock(
          body.identifier.includes('@')
            ? { email: body.identifier }
            : { username: body.identifier },
        );
      }
      return post<AuthResponse>('/api/v1/auth/login', {
        ...body,
        deviceInfo: body.deviceInfo ?? getDeviceInfo(),
      });
    },
    onSuccess: (res) => {
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: RegisterRequest): Promise<AuthResponse> => {
      if (isLovableMode) {
        await delay();
        return authResponseMock({
          email: body.email,
          username: body.username,
          firstName: body.firstName,
          lastName: body.lastName ?? null,
        });
      }
      return post<AuthResponse>('/api/v1/auth/register', body);
    },
    onSuccess: (res) => {
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

export function useGoogleLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: GoogleLoginRequest): Promise<AuthResponse> => {
      if (isLovableMode) {
        await delay();
        return authResponseMock();
      }
      return post<AuthResponse>('/api/v1/auth/google', {
        ...body,
        deviceInfo: body.deviceInfo ?? getDeviceInfo(),
      });
    },
    onSuccess: (res) => {
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

export function useGoogleLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      idToken: string;
      password: string;
      deviceInfo?: string;
    }): Promise<AuthResponse> => {
      if (isLovableMode) {
        await delay();
        return authResponseMock();
      }
      return post<AuthResponse>('/api/v1/auth/google/link', {
        ...body,
        deviceInfo: body.deviceInfo ?? getDeviceInfo(),
      });
    },
    onSuccess: (res) => {
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: LogoutRequest): Promise<LogoutResponse> => {
      if (isLovableMode) {
        await delay(200);
        return { success: true };
      }
      return post<LogoutResponse>('/api/v1/auth/logout', body);
    },
    onSettled: () => {
      setAuthSession(null);
      void qc.invalidateQueries();
    },
  });
}
