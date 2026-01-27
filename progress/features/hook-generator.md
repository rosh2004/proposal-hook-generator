# Feature: Hook Generator

## Purpose

Generates opening hooks for Upwork proposals. The user pastes a job description, selects options, and gets 3-4 AI-generated hook sentences they can use as the opening line of their proposal. Hooks target ~220 characters (Upwork's visible preview cutoff) and adapt tone to the job.

## Key Files

- `src/features/hook-generator/` — feature root
- `src/app/api/generate-hooks/route.ts` — generation API (calls Claude)
- `src/app/api/refine-hooks/route.ts` — refinement API (generates variations)

## How It Works

**Generation flow**: User fills in a job description, picks an experience level, selects 3 hook categories from 6 options, and chooses a context mode (without/with/both). On submit, the API sends the job to Claude with a tailored system prompt. Claude returns hooks as structured JSON. The frontend displays them as cards.

**Refinement flow**: After generation, the user can click any hook card to "keep" it. The other cards regenerate as variations inspired by the selected hook. This can be done up to 3 times. In "both" mode, clicking only affects hooks in the same context group.

**Context modes**: "Without" generates hooks that stand alone. "With" generates hooks that weave in the user's context statements. "Both" makes two parallel API calls and shows both groups.

## Tasks Completed

| # | Task | Description |
|---|------|-------------|
| 1 | Types & Zod schemas | Defined Hook, HookCategory (6 types), ContextMode, request/response schemas, refinement schemas |
| 2 | Generation API | POST /api/generate-hooks with Claude integration, separate without/with context prompts, "both" mode via Promise.all |
| 3 | Refinement API | POST /api/refine-hooks, generates variations inspired by a seed hook |
| 4 | API mutation hooks | useGenerateHooks and useRefineHooks (TanStack Query mutations) |
| 5 | Form logic hook | useHookGenerator — orchestrates form state, mutations, category toggling, context mode, refinement tracking |
| 6 | Form UI | JobDescriptionForm with category picker (2x3 grid), context mode radio, dynamic context fields |
| 7 | Card UI | HookResultCard with category badges, clickable for refinement, selected state, copy/save buttons |
| 8 | Results list | HookResultsList groups hooks by context, shows refinement counter and instructions |
| 9 | Container | HookGeneratorContainer wires hook logic to form and results components |
| 10 | Skeleton | HookResultsSkeleton for loading state with category accent colors |
| 11 | CSS | 6 hook accent classes + selected card style in globals.css |
| 12 | Tests | Schema validation tests (19), component tests (17), all passing |

## Current State

Fully functional. 6 hook categories, 3 context modes, iterative refinement (max 3 rounds). 44 tests passing. Production build succeeds.

## Decisions Made

- **6 categories** (problem-focused, approach-focused, result-focused, question-based, observation, direct) — user picks exactly 3 per generation
- **~220 char target** for hooks — matches Upwork's visible preview before "read more"
- **Tone adapts to job** — casual for startups, polished for corporate, detected from job description
- **No filler phrases** — no "I'd love to help", no greetings, no forced experience mentions
- **Separate system prompts** for with-context vs without-context — avoids confusion in Claude's output
- **Max 3 refinement rounds** — prevents excessive API calls while giving enough iteration
- **Same-context-group refinement** — in "both" mode, clicking only regenerates hooks with the same hasContext value
