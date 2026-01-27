# Changelog

> Append-only log of every completed action. Never delete entries.
> Format: `[YYYY-MM-DD] PHASE — What was done`

---

[2026-01-26] SETUP — Project scaffolding created: CLAUDE.md, .claude/ folder with agents, skills, docs, settings. Bulletproof React src/ structure. Spec templates.

[2026-01-26] SETUP — Added progress tracking system (status.md, changelog.md, tasks.md) for context-reset resilience.

[2026-01-27] SETUP — Git initialized. Initial commit with scaffolding. Added git rules (Conventional Commits, branch strategy) to CLAUDE.md. Created develop branch.

[2026-01-27] SETUP — Initialized Next.js 15 project: package.json, deps (React 19, Anthropic SDK, Tailwind CSS 4, Zod, React Hook Form, TanStack Query), tsconfig.json (strict), next.config.ts (standalone output), postcss.config.mjs.

[2026-01-27] SETUP — Set up shadcn/ui (New York style, neutral theme) with button, textarea, card, select, badge, input components. Created root layout, providers (QueryClientProvider), query-client factory, globals.css.

[2026-01-27] FEATURE — Defined types and Zod schemas: GenerateHooksRequest (jobDescription, experienceLevel, contextStatements), Hook (style, label, content), GenerateHooksResponse, ApiError. Constants for hook styles and experience levels.

[2026-01-27] FEATURE — Built API route POST /api/generate-hooks: Claude Sonnet 4 integration with system prompt for 6 hooks (3 without context, 3 with context). Zod validation, structured JSON output, comprehensive error handling (400/500/502).

[2026-01-27] FEATURE — Built frontend hooks: useGenerateHooks (TanStack Query mutation), useHookGenerator (React Hook Form + useFieldArray + manual Zod validation on submit).

[2026-01-27] FEATURE — Built UI components: JobDescriptionForm (textarea, experience dropdown, dynamic context fields), HookResultCard (style badge, content, copy button), HookResultsList (two-section results), HookGeneratorContainer (client container). MVP COMPLETE — tagged v0.1.0.

[2026-01-27] POLISH — Added UX polish: useClipboard shared hook with "Copied!" feedback, HookResultCard copy-to-clipboard, HookResultsSkeleton loading state, shadcn Skeleton component.

[2026-01-27] FEATURE — Implemented favorites feature: SavedHook type, useFavorites hook (localStorage persistence, save/remove/check), SavedHooksList component (collapsible, count badge, delete). Heart toggle on HookResultCard. Features wired in container and page.

[2026-01-27] DEPLOY — Docker setup: multi-stage Dockerfile (deps -> build -> standalone runner), docker-compose.yml (ANTHROPIC_API_KEY from env), .dockerignore. Tagged v0.2.0.

[2026-01-27] TESTING — 33 tests across 3 files: Zod schema validation (13), HookResultCard component (12), useFavorites hook (8). Vitest + jsdom + Testing Library setup. All passing.

[2026-01-27] QUALITY — Full verification pipeline passed: pnpm typecheck, lint, test, build. Tagged v1.0.0. Project complete.

[2026-01-28] FEATURE — Hook quality upgrade: replaced 3 hook styles with 6 selectable categories, added context mode radio (without/with/both), rewrote system prompts for ~220 char hooks with adaptive tone, separate prompts per context type. Added iterative refinement: click a hook to keep it, others regenerate as variations, max 3 rounds. New /api/refine-hooks endpoint. Updated all tests (44 passing). Full pipeline green.

[2026-01-28] DOCS — Rewrote CLAUDE.md: removed orchestrator/agent delegation content, added precise codebase architecture and purpose-level feature docs, inlined coding rules, added work rules (check coding rules, use specialized agents, break into tasks). Created feature tracking system: progress/features.md (feature list) + progress/features/ (per-feature detail files with task history and decisions).
