# Feature: Hook Generator

## Purpose

Generates opening hooks for Upwork proposals. The user pastes a job description and gets 3 AI-generated hook sentences they can use as the opening line of their proposal. Hooks target ~220 characters (Upwork's visible preview cutoff) and adapt tone to the job.

## Key Files

- `src/features/hook-generator/` — feature root
- `src/app/api/generate-hooks/route.ts` — generation API (calls Claude)
- `src/app/api/refine-hooks/route.ts` — refinement API (generates single variation)

## How It Works

**Generation flow**: User enters a job description. On submit, the API sends the job to Claude with a tailored system prompt. Claude returns 3 hooks as structured JSON. The frontend displays them as clickable cards.

**Binary comparison flow**: After initial generation, the user clicks a hook card to keep it. This enters "comparing" mode where the kept hook is displayed alongside a single alternative. The user can:
- Click the alternative to swap it with their kept hook
- Click "Try Another" to get a new alternative
- Click "Use This Hook" to finish

**No refinement limits**: Users can regenerate alternatives as many times as needed.

## Tasks Completed

| # | Task | Description |
|---|------|-------------|
| 1 | Types & Zod schemas | Defined Hook, HookCategory (10 types), request/response schemas |
| 2 | Generation API | POST /api/generate-hooks with Claude integration, random category selection |
| 3 | Refinement API | POST /api/refine-hooks, generates 1 variation similar to kept hook |
| 4 | API mutation hooks | useGenerateHooks and useRefineHooks (TanStack Query mutations) |
| 5 | Form logic hook | useHookGenerator — orchestrates form state, mutations, phase-based flow |
| 6 | Form UI | JobDescriptionForm with job description textarea only |
| 7 | Card UI | HookResultCard with colored accent border, copy/save buttons |
| 8 | Results list | HookResultsList with initial phase (3 cards) and comparing phase (binary comparison) |
| 9 | Container | HookGeneratorContainer wires hook logic to form and results components |
| 10 | Skeleton | HookResultsSkeleton for loading state with category accent colors |
| 11 | CSS | 10 hook accent classes + selected card style in globals.css |
| 12 | Tests | Schema validation tests, component tests, all passing |

## Current State

Fully functional. Simplified flow: job description only → 3 hooks → binary comparison. Production build succeeds.

## Decisions Made

- **10 categories** (problem-focused, approach-focused, result-focused, question-based, observation, direct, credibility, empathy, urgency, curiosity) — auto-selected by API for variety
- **~220 char target** for hooks — matches Upwork's visible preview before "read more"
- **Tone adapts to job** — casual for startups, polished for corporate, detected from job description
- **No filler phrases** — no "I'd love to help", no greetings, no forced experience mentions
- **Binary comparison flow** — simpler decision: keep or swap
- **No refinement limits** — users can iterate as long as needed
- **Simplified form** — only job description, no experience level, context mode, or category selection
