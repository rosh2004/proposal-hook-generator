# Technology Stack

## Core Framework

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 15 (App Router) | Full-stack React framework with SSR, RSC, file-based routing |
| TypeScript | 5 (strict mode) | Static typing, better DX, catch bugs at compile time |
| React | 19 | UI library with Server Components support |

## Styling & UI

| Technology | Version | Purpose |
|-----------|---------|---------|
| Tailwind CSS | 4 | Utility-first CSS, fast iteration, small bundle |
| shadcn/ui | latest | Copy-paste components, fully customizable, accessible |
| Lucide Icons | latest | Consistent icon set |

## State Management

| Technology | Purpose |
|-----------|---------|
| TanStack Query v5 | Server state (caching, mutations, optimistic updates) |
| Zustand | Client state (UI state, not persisted to server) |

**Rule:** Server state = TanStack Query. Client-only state = Zustand. Never duplicate.

## Forms & Validation

| Technology | Purpose |
|-----------|---------|
| React Hook Form | Performant forms with minimal re-renders |
| Zod | Schema validation, type inference, used everywhere |

**Rule:** Every form uses React Hook Form + Zod resolver. Every API response is validated with Zod.

## Testing

| Technology | Purpose |
|-----------|---------|
| Vitest | Unit & integration tests (Jest-compatible, fast) |
| React Testing Library | Component testing (user-centric queries) |
| Playwright | E2E testing (cross-browser) |
| MSW (Mock Service Worker) | API mocking in tests |

## Code Quality

| Technology | Purpose |
|-----------|---------|
| ESLint 9 | Linting with flat config |
| Prettier | Code formatting |
| lint-staged + husky | Pre-commit hooks |

## Package Manager

pnpm — fast, disk-efficient, strict dependency resolution.

