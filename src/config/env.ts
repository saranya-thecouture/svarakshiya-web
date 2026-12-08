export const env = {
  appEnv: (import.meta.env.ENV ?? 'api') as 'lovable' | 'local' | 'staging' | 'production' | 'api',
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
  googleClientId: (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '') as string,
};

const isLovableHost =
  typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('.lovable.app') ||
    window.location.hostname.endsWith('.lovableproject.com'));

/**
 * True when running with ENV=lovable (via `bun run lovable` / `.env.lovable`) or hosted on a Lovable preview domain.
 * Hooks can short-circuit and return mock data from `@/mocks` instead of calling `svarakshiya-core`.
 */
export const isLovableMode = env.appEnv === 'lovable' || isLovableHost;
