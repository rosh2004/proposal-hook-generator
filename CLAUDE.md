# Upwork Proposal Hook

A tool that generates opening hooks for Upwork proposals. Users paste a job description and get AI-generated hook sentences optimized for Upwork's visible preview (~220 characters).

## Tech Stack

Next.js 15 (App Router) · TypeScript 5 (strict) · React 19 · Tailwind CSS 4 · shadcn/ui (New York style)
TanStack Query v5 · React Hook Form + Zod · Vitest · Playwright · pnpm
Anthropic Claude API (claude-sonnet-4-20250514) for hook generation

## Architecture

Follows [Bulletproof React](https://github.com/alan2207/bulletproof-react) adapted for Next.js App Router.

```
src/
├── app/                        # Next.js App Router
│   ├── api/                    # API routes (server-side, call Claude)
│   │   ├── generate-hooks/     # Hook generation endpoint
│   │   └── refine-hooks/       # Hook refinement endpoint
│   ├── layout.tsx              # Root layout with metadata
│   ├── page.tsx                # Home page — composes features
│   ├── providers.tsx           # TanStack Query provider
│   └── globals.css             # Global styles + hook accent classes
│
├── features/                   # Feature modules — self-contained
│   ├── hook-generator/         # Core feature: generate & refine hooks
│   │   ├── api/                # TanStack Query mutation hooks
│   │   ├── components/         # Presentational UI components
│   │   ├── hooks/              # Business logic hooks
│   │   └── types/              # Zod schemas & TypeScript types
│   │
│   └── favorites/              # Save & view favorite hooks
│       ├── hooks/              # localStorage persistence logic
│       ├── components/         # Saved hooks display
│       └── types/              # SavedHook type
│
├── components/                 # Shared components
│   └── ui/                     # shadcn/ui primitives (button, card, badge, etc.)
│
├── hooks/                      # Shared custom hooks (clipboard)
├── lib/                        # Query client setup, utilities
└── test/                       # Test setup (vitest + jsdom + Testing Library)
```

### Key Rules

1. **Feature isolation** — each feature is self-contained. No cross-feature imports. Shared logic goes to `src/hooks/`, `src/lib/`, or `src/components/`.
2. **Unidirectional flow** — `shared → features → app`. Features never import from other features or from app.
3. **Logic/UI separation** — components are presentational (props in, JSX out). All state, effects, and data fetching live in hooks.
4. **No barrel files** — import directly: `import { Button } from '@/components/ui/button'`, not from an index.
5. **Collocated tests** — tests live next to source: `Component.tsx` → `Component.test.tsx`.
6. **Thin route pages** — pages compose features, no business logic in page files.

## Codebase Overview

### hook-generator

The core feature. The user fills a form with a job description, experience level, 3 chosen hook categories (from 6 options), and a context mode. On submit, the app calls Claude via the generation API and displays hooks as cards. Users can click any card to keep it and regenerate the others as variations — up to 3 refinement rounds.

The generation API has two separate system prompts: one for hooks without freelancer context, one for hooks that weave in context statements. In "both" mode, two parallel API calls produce both types.

The business logic hook (useHookGenerator) orchestrates form state, API mutations, category selection, context mode, and refinement tracking. Components are purely presentational — the container wires everything together.

### favorites

Lets users save hooks to localStorage and view them in a collapsible list below the generator. The useFavorites hook handles persistence, hydration, save/remove/check operations. Backwards-compatible with older localStorage entries that used a `style` field instead of `category`.

### API Routes

- **POST /api/generate-hooks** — validates the request, builds a system prompt based on context mode, calls Claude, returns `{ data: { jobSummary, hooks[] } }`. In "both" mode, runs two parallel calls.
- **POST /api/refine-hooks** — takes a seed hook and generates variations inspired by it. Returns `{ data: { variations: Hook[] } }`.

### Shared

- **components/ui/** — shadcn/ui primitives: button, card, badge, input, select, textarea, skeleton
- **hooks/use-clipboard.ts** — copy-to-clipboard with "Copied!" feedback
- **lib/query-client.ts** — TanStack Query client factory
- **lib/utils.ts** — cn() utility for className merging

## Coding Rules

### TypeScript
- Strict mode enabled, never use `any` — use `unknown` and narrow
- Prefer `interface` for object shapes, `type` for unions/intersections
- Use `as const` for literal types
- Export types from feature `types/` folder
- Use Zod `.infer<typeof schema>` for derived types

### Components
- Purely presentational: props in, JSX out
- No `useEffect`, `useState`, or data fetching inside components
- Props interface named `{ComponentName}Props`
- Named exports for components, default export only for pages

### Hooks
- Custom hooks for ALL logic (state, effects, computations)
- File naming: `use-{name}.ts` (kebab-case), function: `useName` (camelCase)
- Return objects with named values, not arrays
- One concern per hook

### API Hooks
- One file per operation: `use-generate-hooks.ts`, `use-refine-hooks.ts`
- TanStack Query mutations with Zod response validation
- Query keys as const arrays

### Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Component files | PascalCase | `HookResultCard.tsx` |
| Hook files | kebab-case | `use-hook-generator.ts` |
| Util files | kebab-case | `format-date.ts` |
| Components | PascalCase | `HookResultCard` |
| Hooks | camelCase with `use` | `useHookGenerator` |
| Types/Interfaces | PascalCase | `HookResultCardProps` |
| Constants | SCREAMING_SNAKE | `MAX_REFINEMENTS` |
| Variables/functions | camelCase | `toggleCategory` |

### Imports
- Path alias: `@/` maps to `src/`
- Order: React → external libs → `@/` internal → relative → types
- Direct imports only, no barrel files, no circular imports

### Error Handling
- Error boundaries at feature level
- API errors: catch in TanStack Query, display in UI
- Form errors: Zod validation with inline messages
- Never silently swallow errors

### Testing
- Test behavior, not implementation
- Use Testing Library queries: `getByRole`, `getByText` (not `getByTestId`)
- Tests collocated with source files
- Structure: `describe('ComponentName')`, `it('should do something')`

## Work Rules

1. **Every coding agent MUST read and follow the Coding Rules section before writing any code.**
2. **Use specialized coding agents** (frontend-developer, backend-developer) for each task type — do not use a generic agent when a specialized one exists.
3. **Break each feature into smaller, reviewable tasks.** After each task completes, verify with `pnpm typecheck && pnpm lint && pnpm test -- --run && pnpm build`.
4. **Update `progress/changelog.md`** after every completed change.

## Features

> **Rule: Only read a feature's detail file when the current task is about that feature. Do not load feature files into context unless needed.**

| Feature | Status | Purpose | Details |
|---------|--------|---------|---------|
| hook-generator | Active | Generates Upwork proposal opening hooks using Claude AI, with iterative refinement | `progress/features/hook-generator.md` |
| favorites | Active | Save, view, and delete favorite hooks (localStorage) | `progress/features/favorites.md` |

See `progress/features.md` for the full feature list. See `progress/changelog.md` for chronological history.

## Git Rules

- Use Conventional Commits: `<type>(<scope>): <description>`
- Types: feat, fix, chore, refactor, test, docs, style, ci
- Scopes: setup, hook-generator, api, ui, docker, favorites
- Branch from `develop`, merge back to `develop`
- One commit per task — squash if needed before merge
- Never commit .env.local, secrets, or API keys
- Never force push to main or develop
- Always run `pnpm typecheck && pnpm lint` before committing
- Commit message body should explain WHY, not WHAT

## Common Commands

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm test         # Run Vitest
pnpm test:e2e     # Run Playwright
pnpm lint         # ESLint
pnpm typecheck    # TypeScript check
```
