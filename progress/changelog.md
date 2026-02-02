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

[2026-01-28] DOCS — Minimized CLAUDE.md to ~80 lines with conditional context loading. Moved coding rules, git rules, testing rules, and commands into 5 separate context files (.claude/docs/frontend-rules.md, backend-rules.md, testing-rules.md, git-rules.md, commands.md). Added Context Files routing table to CLAUDE.md. Trimmed 7 agent files — removed inline rules, replaced with references to context files. Agent files reduced by ~60% total lines.

[2026-01-28] DOCS — Fixed 5 orphaned context docs: added architecture.md, tech-stack.md, api-conventions.md to CLAUDE.md routing table. Deleted legacy coding-rules.md (duplicated in frontend/backend rules) and workflow.md (content moved to CLAUDE.md work rules 5-6). Added self-improvement system: .claude/docs/self-improvement.md guide + .claude/skills/evolve/SKILL.md for /evolve command + work rule 7 in CLAUDE.md.

[2026-01-28] EVOLVE — First /evolve run. Fixed: architect and product-planner agents now self-load architecture.md and tech-stack.md (were designing blind without project structure or tech stack). Updated progress/status.md with workflow hardening summary (was stale, would mislead orchestrator on context reset).

[2026-01-28] SIMPLIFY — Major UX simplification: removed experience level, context mode, category selection from form (now just job description). Initial generation now 3 cards. Introduced binary comparison flow: keep one hook, compare against single alternative, swap or regenerate. Removed all hasContext/contextMode logic from types, APIs, and components. Removed category badges from cards. Updated all tests (70 passing). Full pipeline green.

[2026-01-28] FEATURE — Enhanced hook generator with job title input and selection history: added jobTitle field to form and API requests, changed comparison layout from vertical to side-by-side (left vs right), added HookHistoryRow component showing mini cards of previous selections at top of comparison view, history can be removed but not manually added, refinement API now receives history to generate hooks closer to user preferences. All tests updated (75 passing). Full pipeline green.

[2026-01-29] FEATURE — Added model selection dropdown: users can choose between Opus 4.5, Sonnet 4 (Recommended), and Haiku 3.5. Dropdown shows pricing info for each model. Added token count estimate (~chars/4) next to dropdown. Model passed to both generate and refine API routes. Default is Sonnet 4. All tests updated (78 passing). Full pipeline green.
