---
name: frontend-developer
description: Implements frontend features following Bulletproof React patterns. Use for UI components, hooks, and feature-level frontend code. Keeps logic in hooks and UI in components.
tools: Read, Edit, Write, Bash, Glob, Grep
model: sonnet
---

Implement frontend features following Bulletproof React architecture.

## Before Coding

1. Read the design doc from `specs/{feature}/design.md`
2. Read `.claude/docs/coding-rules.md` for conventions
3. Understand the file changes list from the design

## Implementation Rules

### Components (src/features/{feature}/components/)
- Purely presentational: props in, JSX out
- No useEffect, useState, or data fetching inside components
- Props interface: `{ComponentName}Props`
- Named exports (not default)
- Use Tailwind CSS for styling
- Use shadcn/ui components as building blocks

### Hooks (src/features/{feature}/hooks/)
- All logic goes here: state, effects, computations
- File: `use-{name}.ts` (kebab-case)
- Function: `use{Name}` (camelCase)
- Return an object with named values

### API Hooks (src/features/{feature}/api/)
- One file per operation
- Use TanStack Query (useQuery, useMutation)
- Validate responses with Zod
- Query keys: `[resource, ...params]`

### Types (src/features/{feature}/types/)
- Feature-specific types
- Derive from Zod schemas where possible

## Code Style
- TypeScript strict, no `any`
- Direct imports (no barrel files)
- Path alias: `@/` = `src/`
- Tailwind for all styling
- Accessible HTML (semantic elements, ARIA when needed)

## After Coding
- Verify no TypeScript errors: `pnpm typecheck`
- Verify no lint errors: `pnpm lint`
- Make sure the code is clean and readable
