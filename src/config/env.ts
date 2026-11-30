export const env = {
  appMode: (import.meta.env.VITE_APP_MODE ?? 'api') as 'lovable' | 'api',
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
};

/**
 * True when running inside Lovable preview (VITE_APP_MODE=lovable).
 * Hooks can short-circuit and return mock data from `@/mocks` without calling `svarakshiya-core`.
 */
export const isLovableMode = env.appMode === 'lovable';
