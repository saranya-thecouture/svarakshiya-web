import { useMutation, useQueryClient } from '@tanstack/react-query';
import { env, isLovableMode } from '@/config/env';
import { ApiError } from '@/lib/api-client';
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
/** Sign-in answers with a session, or with a request to confirm the address. */
export type LoginResponse =
  paths['/api/v1/auth/login']['post']['responses'][200]['content']['application/json'];

/** Just the session half, which is what everything downstream stores. */
export type AuthResponse = Extract<LoginResponse, { accessToken: string }>;
export type LogoutResponse =
  paths['/api/v1/auth/logout']['post']['responses'][200]['content']['application/json'];
export type VerifyEmailRequest = Body<'/api/v1/auth/verify-email'>;

/**
 * Register answers one of two ways: a session, or a request to confirm the
 * address first. Which one depends on the signup_otp_required flag, so the
 * caller has to handle both rather than assume tokens are there.
 */
export type RegisterResponse =
  paths['/api/v1/auth/register']['post']['responses'][201]['content']['application/json'];

export function isVerificationRequired<T extends object>(
  res: T,
): res is Extract<T, { verificationRequired: true }> {
  return 'verificationRequired' in res;
}

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new Error(
      data.error?.message ?? data.message ?? 'Something went wrong. Please try again.',
    );
  }
  return data as T;
}

export { useAuthSession };

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: LoginRequest): Promise<LoginResponse> => {
      if (isLovableMode) {
        await delay();
        return authResponseMock(
          body.identifier.includes('@')
            ? { email: body.identifier }
            : { username: body.identifier },
        );
      }
      return post<LoginResponse>('/api/v1/auth/login', {
        ...body,
        deviceInfo: body.deviceInfo ?? getDeviceInfo(),
      });
    },
    onSuccess: (res) => {
      // An account that never confirmed its address answers here too. There
      // is no session to store in that case; the caller shows the code step.
      if (isVerificationRequired(res)) return;
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

/**
 * A Lovable preview has no API behind it, so the confirmation step is mocked
 * rather than skipped, and accepts the same fixed code a developer's own
 * machine does.
 */
const LOVABLE_STATIC_CODE = '000000';
const LOVABLE_CODE_TTL_MINUTES = 10;

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: RegisterRequest): Promise<RegisterResponse> => {
      if (isLovableMode) {
        await delay();
        // Ask for the code here too, so the confirmation step is part of what a
        // Lovable preview shows. Returning a session would hide a whole screen
        // from the one place the design is reviewed.
        return {
          verificationRequired: true as const,
          email: body.email,
          expiresAt: new Date(Date.now() + LOVABLE_CODE_TTL_MINUTES * 60_000).toISOString(),
        };
      }
      return post<RegisterResponse>('/api/v1/auth/register', body);
    },
    onSuccess: (res) => {
      // Nothing to store yet when the address still has to be confirmed; the
      // session arrives from the verify call instead.
      if (isVerificationRequired(res)) return;
      setAuthSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
      void qc.invalidateQueries();
    },
  });
}

export function useVerifyEmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: VerifyEmailRequest): Promise<AuthResponse> => {
      if (isLovableMode) {
        await delay();
        // The same fixed code a local API accepts, and a wrong one still fails,
        // so the error state can be seen in a preview as well.
        if (body.code !== LOVABLE_STATIC_CODE) {
          throw new ApiError(
            `That code is not right. Use ${LOVABLE_STATIC_CODE} in preview.`,
            400,
            'VERIFICATION_CODE_INVALID',
          );
        }
        return authResponseMock({ email: body.email });
      }
      return post<AuthResponse>('/api/v1/auth/verify-email', {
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

export function useResendVerification() {
  return useMutation({
    mutationFn: async (body: { email: string }): Promise<{ sent: true }> => {
      if (isLovableMode) {
        await delay();
        return { sent: true };
      }
      return post<{ sent: true }>('/api/v1/auth/resend-verification', body);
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
