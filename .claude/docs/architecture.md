# Architecture

## Bulletproof React — Feature-Based Architecture

This project follows [Bulletproof React](https://github.com/alan2207/bulletproof-react)
with adaptations for Next.js App Router.

## Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home page
│   ├── providers.tsx           # All providers (QueryClient, Theme, etc.)
│   └── (routes)/               # Route groups
│       └── {route}/
│           ├── page.tsx        # Route page
│           └── layout.tsx      # Route layout (if needed)
│
├── components/                 # Shared components (used across features)
│   ├── ui/                     # Primitive UI (Button, Input, Card, Dialog)
│   └── layouts/                # Layout components (Header, Sidebar, Footer)
│
├── features/                   # Feature modules (core of the architecture)
│   └── {feature-name}/
│       ├── api/                # API calls + TanStack Query hooks
│       │   ├── use-{resource}.ts
│       │   └── use-create-{resource}.ts
│       ├── components/         # Feature-scoped UI components
│       │   ├── {Component}.tsx
│       │   └── {Component}.test.tsx
│       ├── hooks/              # Feature-scoped logic hooks
│       │   └── use-{logic}.ts
│       ├── types/              # Feature TypeScript types
│       │   └── index.ts
│       └── utils/              # Feature utility functions
│           └── {util}.ts
│
├── hooks/                      # Shared hooks (useDebounce, useLocalStorage)
├── lib/                        # Preconfigured libraries
│   ├── api-client.ts           # Axios/fetch wrapper
│   ├── query-client.ts         # TanStack Query config
│   └── validations.ts          # Shared Zod schemas
├── types/                      # Shared TypeScript types
├── utils/                      # Shared utility functions
└── config/                     # Environment config, constants
```

## Key Architectural Rules

### 1. Feature Isolation
Each feature is self-contained. Everything a feature needs lives in its folder.
**No cross-feature imports.** If two features need shared logic, extract to `src/hooks/`, `src/utils/`, or `src/lib/`.

### 2. Unidirectional Flow
```
shared (components/, hooks/, lib/, utils/, types/)
  ↓
features/{name}/
  ↓
app/ (routes compose features)
```

A feature can import from shared. The app can import from features and shared.
A feature CANNOT import from another feature or from app.

### 3. Logic / UI Separation
- **Components** = presentational. Props in, JSX out. No data fetching, no side effects.
- **Hooks** = logic. Data fetching, state management, computations, side effects.
- **API hooks** = server state. TanStack Query wrappers around API calls.

### 4. No Barrel Files
Import directly: `import { Button } from '@/components/ui/Button'`
NOT: `import { Button } from '@/components/ui'`
Barrel files break Vite tree-shaking and slow down builds.

### 5. Collocated Tests
Tests live next to the code they test:
- `Button.tsx` → `Button.test.tsx`
- `use-proposals.ts` → `use-proposals.test.ts`

### 6. Route Pages Are Thin
Route pages (`app/(routes)/*/page.tsx`) are thin wrappers that compose features:
```tsx
export default function ProposalsPage() {
  return <ProposalList />
}
```
No business logic in route pages.
