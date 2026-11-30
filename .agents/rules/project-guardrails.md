---
trigger: always_on
---

# Project Guardrails (`svarakshiya-web`)

- Never suggest or introduce rejected technologies: Next.js, SSR/Server Components, Monorepo, or Bun as a dev/build runtime (`--bun`).
- Always use **Bun** (`bun install`, `bun add`, `bunx`) for package management and **Node.js `22.23.5`** as the runtime.
- Keep API request/response types synced from `svarakshiya-core` via `bun run gen:api-types` (`openapi-typescript`), not manually duplicated.
- Never embed YouTube Unlisted/Private links for course videos; always request short-lived Signed HLS URLs from `svarakshiya-core`.
- Run `bun run format:check`, `bun run lint`, and `bun run typecheck` before concluding any code task.
