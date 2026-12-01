---
trigger: always_on
---

# Project Guardrails (`svarakshiya-web`)

- Never suggest or introduce rejected technologies: Next.js, SSR/Server Components, Monorepo, or Bun as a dev/build runtime (`--bun`).
- Always use **Bun** (`bun install`, `bun add`, `bunx`) for package management and **Node.js `22.23.5`** as the runtime.
- Keep API request/response types synced from `svarakshiya-core` via `bun run gen:api-types` (`openapi-typescript`), not manually duplicated.
- Never embed YouTube Unlisted/Private links for course videos; always request short-lived Signed HLS URLs from `svarakshiya-core`.
- Never import mock data directly in pages/components—every data use-case must go through its own camelCase hook file in `src/hooks/use<Feature>.ts` (e.g., `useCourses.ts`, `useMessages.ts`) with a mandatory `if (isLovableMode)` check returning page-separated mocks from `src/mocks/`.
- Place reusable cross-page components in `src/components/common/` and core primitives in `src/components/ui/`; keep `src/components/<feature>/` strictly for feature-specific components.
- Never hardcode colors (`#hex`, `rgb()`, `oklch()`, or raw Tailwind color names) in components or CSS—always define CSS variables for all themes (`:root` and `.dark`) in `src/styles.css` and use semantic tokens.
- Use `ENV=lovable` (`isLovableMode` in `src/config/env.ts`) for standalone Lovable previews with `@/mocks`, and `ENV=api` when talking to `svarakshiya-core`.
- Run `bun run format:check`, `bun run lint`, and `bun run typecheck` before concluding any code task.
