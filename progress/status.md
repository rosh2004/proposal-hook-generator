# Project Status

> **READ THIS FILE FIRST ON EVERY SESSION.**
> This is the single source of truth for where the project stands.

## Current Phase
ACTIVE — Post v1.0.0, iterating on features.

## What's Done
- **Sprint 1 (MVP) — v0.1.0**: Project init, shadcn/ui, types/schemas, API route with Claude integration, frontend hooks, UI components, home page
- **Sprint 2 (Polish + Deploy) — v0.2.0**: Copy-to-clipboard, loading skeleton, error display, favorites feature (localStorage), Docker setup
- **Sprint 3 (Quality) — v1.0.0**: 33 tests passing (schemas, components, hooks), full pipeline green (typecheck, lint, test, build)
- **Hook Quality Upgrade**: Replaced 3 hook styles with 6 selectable categories, added context mode radio (without/with/both), rewrote system prompts for ~220 char hooks, added iterative refinement (click-to-refine, max 3 rounds), new /api/refine-hooks endpoint, 44 tests passing
- **CLAUDE.md Rewrite**: Removed orchestrator/agent delegation content, added codebase architecture docs, inlined coding rules, added work rules, created feature tracking system (progress/features.md + per-feature files)
- **Workflow Hardening**: Fixed 5 orphaned context docs (added 3 to routing table, deleted 2 legacy files: coding-rules.md, workflow.md). Moved feedback loops and context reset protocol into CLAUDE.md work rules. Added self-improvement system (.claude/docs/self-improvement.md) and /evolve skill. Agents (architect, product-planner) now self-load architecture.md and tech-stack.md.

## Git State
- Branch: `main`
- Tags: v0.1.0 (MVP), v0.2.0 (Polish+Deploy), v1.0.0 (Quality)

## Quality Pipeline
- `pnpm typecheck` — PASS
- `pnpm lint` — PASS
- `pnpm test -- --run` — PASS (44 tests, 3 files)
- `pnpm build` — PASS

## How to Run
1. Create `.env.local` with `ANTHROPIC_API_KEY=sk-ant-...`
2. `pnpm dev` → http://localhost:3000
3. Or: `docker compose up` (pass API key via env)

## Active Task
None.

## What's Next (if extending)
- Manual QA testing with real Upwork job descriptions
- E2E tests with Playwright
- Rate limiting on the API route
- Remote deployment to VPS

## Blockers
None.
