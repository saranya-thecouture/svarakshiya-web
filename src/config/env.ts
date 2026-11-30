export const env = {
  appEnv: (import.meta.env.ENV ?? 'api') as 'lovable' | 'local' | 'staging' | 'production' | 'api',
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
};

/**
 * True when running with ENV=lovable (standalone Lovable preview without backend).
 * Hooks can short-circuit and return mock data from `@/mocks` instead of calling `svarakshiya-core`.
 */
export const isLovableMode = env.appEnv === 'lovable';
