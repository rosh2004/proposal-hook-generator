# Upwork Proposal Hook

A tool that generates opening hooks for Upwork proposals. Users paste a job description and get AI-generated hook sentences optimized for Upwork's visible preview (~220 characters).

## Tech Stack

<tech-stack>
  <framework>Next.js 15 (App Router)</framework>
  <language>TypeScript 5 (strict)</language>
  <ui>React 19</ui>
  <styling>Tailwind CSS 4</styling>
  <components>shadcn/ui</components>
  <data-fetching>TanStack Query v5</data-fetching>
  <forms>React Hook Form + Zod</forms>
  <testing>Vitest</testing>
  <package-manager>pnpm</package-manager>
  <ai>Anthropic Claude API</ai>
</tech-stack>

## Architecture

Bulletproof React adapted for Next.js App Router.

```
src/
├── app/                        # Next.js App Router
│   ├── api/                    # API routes (server-side, call Claude)
│   │   ├── generate-hooks/     # Hook generation endpoint
│   │   └── refine-hooks/       # Hook refinement endpoint
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page — composes features
│   ├── providers.tsx           # TanStack Query provider
│   └── globals.css             # Global styles + hook accent classes
├── features/                   # Feature modules — self-contained
│   ├── hook-generator/         # Core: generate & refine hooks
│   └── favorites/              # Save & view favorite hooks
├── components/ui/              # shadcn/ui primitives
├── hooks/                      # Shared hooks (clipboard)
└── lib/                        # Query client, utilities
```

### Key Rules
1. **Feature isolation** — no cross-feature imports. Shared logic → `src/hooks/`, `src/lib/`, `src/components/`.
2. **Unidirectional flow** — `shared → features → app`.
3. **Logic/UI separation** — components are presentational. All state/effects/fetching live in hooks.
4. **No barrel files** — direct imports only.
5. **Collocated tests** — `Component.tsx` → `Component.test.tsx`.
6. **Thin route pages** — pages compose features, no business logic.

## Codebase Overview

### hook-generator
The core feature. User enters a job description and gets 3 AI-generated hooks. After generation, user enters a binary comparison flow: pick one hook to keep, then compare it against alternatives one at a time. User can swap, regenerate, or finish.

### favorites
Save hooks to localStorage and view them in a collapsible list. Backwards-compatible with older localStorage entries that used `style` field instead of `category`.

### API Routes
- **POST /api/generate-hooks** — takes job description, calls Claude, returns `{ data: { jobSummary, hooks[] } }` (3 hooks).
- **POST /api/refine-hooks** — takes job description and kept hook, returns `{ data: { variations: Hook[] } }` (1 variation).

## Work Rules

1. Delegate coding to the appropriate agent (frontend, backend).
2. Run code-reviewer after changes, verifier before finishing.
3. Update `progress/changelog.md` after completed changes.

## Agents

<agents>
  <agent name="frontend-developer" file=".claude/agents/frontend-developer.md">
    UI components, hooks, frontend code.
  </agent>
  <agent name="backend-developer" file=".claude/agents/backend-developer.md">
    API routes, server logic, backend code.
  </agent>
  <agent name="code-reviewer" file=".claude/agents/code-reviewer.md">
    Quality and security review.
  </agent>
  <agent name="verifier" file=".claude/agents/verifier.md">
    Final check — typecheck, lint, test, build.
  </agent>
</agents>

## Features

Only read a feature's detail file when the current task is about that feature.

<features>
  <feature name="hook-generator" status="active" details="progress/features/hook-generator.md">
    Generates Upwork proposal opening hooks with iterative refinement.
  </feature>
  <feature name="favorites" status="active" details="progress/features/favorites.md">
    Save, view, and delete favorite hooks (localStorage).
  </feature>
</features>

