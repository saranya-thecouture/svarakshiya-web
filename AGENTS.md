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
2. **Clean Component Structure:** Keep API calls in `src/api/` or hooks, not inline inside large UI components. Prune unused Lovable/template packages before committing.
3. **No Secret Leaks:** Never commit `.env` files. Only `VITE_*` public env vars belong in `.env.example`.
4. **Pre-Commit & Pre-Push:** Never bypass Husky hooks (`--no-verify`). Fix all lint/type errors before committing or pushing.

---

## 3. Available Skills

- `.agents/skills/code-quality-check/SKILL.md` — Run formatting, linting, and TypeScript checks before finishing any task.
