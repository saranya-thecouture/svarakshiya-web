# SVARAKSHIYA Web (`svarakshiya-web`) — AI Agent Instructions

> **Source of Truth:** This file defines the mandatory rules for **all AI coding agents** (Antigravity/Gemini, Claude Code, Codex, Cursor, etc.) working in `svarakshiya-web`.

---

## 1. Locked Tech Stack (Do NOT Suggest Alternatives)

- **Framework:** **React + Vite + TypeScript** (SPA).
  - **REJECTED:** Next.js, SSR/Server Components, Monorepo (`npm workspaces` / Turborepo).
- **Runtime (Dev/Build):** **Node.js `22.23.5`** (`22.x LTS`) — NEVER use `bun --bun` as the runtime.
- **Package Manager:** **Bun (`>= 1.4.0`)** — Use `bun install --frozen-lockfile`, `bun add`, `bunx`. NEVER use `npm install`, `yarn`, or `pnpm`.
- **API Contract Sync:** Generate API types from the backend's `openapi.json` using **`openapi-typescript`** (`bun run gen:api-types`). Do **not** manually duplicate backend request/response interfaces when they belong in `src/types/api.d.ts`.
- **Auth & Video:** Stateless **JWT + Refresh Token** auth against `svarakshiya-core`; video lessons play **short-lived Signed HLS URLs** returned by `svarakshiya-core` (NEVER embed YouTube Unlisted/Private links).

---

## 2. Coding & Git Standards

1. **Formatting & Types:** All code must pass Prettier (`bun run format:check`), ESLint (`bun run lint`), and TypeScript (`bun run typecheck`).
2. **Data Access via Hooks Only (`src/hooks/` + `src/mocks/`):**
   - Pages and components **MUST NEVER** import mock data directly from `src/data/` or `src/mocks/`.
   - Every data use-case must have its own dedicated hook in `src/hooks/` using **camelCase `use<Feature>.ts` naming** (e.g., `useCourses.ts`, `useWorkshops.ts`, `useCommunity.ts`, `useMessages.ts`).
   - **Mandatory `isLovableMode` Guard:** Every data hook must check `if (isLovableMode)` (from `@/config/env`, enabled via `ENV=lovable`) and return mock data from page-separated files in `src/mocks/` (`courses.mock.ts`, `workshops.mock.ts`, `community.mock.ts`). Until a backend API endpoint is wired, the default fallback also returns the mock.
3. **Component Organization (`ui/` vs `common/` vs `<feature>/`):**
   - `src/components/ui/` — Core design-system primitives (shadcn/Radix buttons, inputs, forms, cards, dialogs).
   - `src/components/common/` — Reusable cross-page components (e.g., `EmptyState`, shared feedback/cards). If a component can be reused on 2+ pages, move it here instead of keeping it inside a page/feature folder.
   - `src/components/<feature>/` — Feature/page-specific components only (`courses/`, `community/`, `messages/`, `layout/`).
4. **Theme Color Variables Only:** NEVER hardcode raw colors (`#hex`, `rgb()`, `oklch()`, or raw Tailwind palette classes like `bg-rose-500`) in components or CSS rules. Always define semantic CSS variables for **all themes** (`:root` light and `.dark` dark) in `src/styles.css` and use those variables/tokens everywhere.
5. **No Secret Leaks:** Never commit `.env` files. Only public `VITE_*` / `ENV` vars belong in `.env.example`.
6. **Pre-Commit & Pre-Push:** Never bypass Husky hooks (`--no-verify`). Fix all lint/type errors before committing or pushing.
7. **Auth & No Lovable Cloud/Supabase:** Auth hooks in `src/hooks/useAuth.ts` call `svarakshiya-core` `/api/v1/auth/*` with types derived from `src/types/api.d.ts`; NEVER use Lovable Cloud/Supabase auth, create `src/integrations/supabase/` or `supabase/`, or install `@supabase/supabase-js`.
8. **Lovable Preview Mode:** Run `bun run lovable` (`vite --mode lovable`, using `.env.lovable` with `ENV=lovable`) for standalone mock mode without a local backend.

---

## 3. Available Skills

- `.agents/skills/code-quality-check/SKILL.md` — Run formatting, linting, and TypeScript checks before finishing any task.
