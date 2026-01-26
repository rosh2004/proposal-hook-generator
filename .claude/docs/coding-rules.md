# Coding Rules

## TypeScript

- Strict mode enabled (`"strict": true` in tsconfig)
- Never use `any` — use `unknown` and narrow, or define proper types
- Prefer `interface` for object shapes, `type` for unions/intersections
- Use `as const` for literal types
- Export types from feature `types/` folder
- Use Zod `.infer<typeof schema>` for derived types where possible

## Components

- Purely presentational: props in, JSX out
- No `useEffect`, `useState`, or data fetching inside components
- Use hooks for all logic
- Props interface named `{ComponentName}Props`
- Default export for page components, named export for everything else
- Destructure props in function signature

```tsx
// GOOD
interface ProposalCardProps {
  title: string
  status: 'draft' | 'sent' | 'accepted'
  onEdit: () => void
}

export function ProposalCard({ title, status, onEdit }: ProposalCardProps) {
  return (...)
}
```

## Hooks

- Custom hooks for ALL logic (state, effects, computations)
- Name: `use-{descriptive-name}.ts` (kebab-case file, camelCase function)
- Return object with named values, not array
- Keep hooks focused — one concern per hook

```tsx
// GOOD
export function useProposalFilters() {
  const [status, setStatus] = useState<Status>('all')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => ..., [status, search])

  return { status, setStatus, search, setSearch, filtered }
}
```

## API Hooks (TanStack Query)

- One file per resource operation: `use-proposals.ts`, `use-create-proposal.ts`
- Query keys as const arrays: `['proposals', filters]`
- Always define return types with Zod validation
- Use `queryOptions()` helper for reusable query configs

## Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Files (components) | PascalCase | `ProposalCard.tsx` |
| Files (hooks) | kebab-case | `use-proposal-filters.ts` |
| Files (utils) | kebab-case | `format-date.ts` |
| Components | PascalCase | `ProposalCard` |
| Hooks | camelCase with `use` prefix | `useProposalFilters` |
| Types/Interfaces | PascalCase | `ProposalCardProps` |
| Constants | SCREAMING_SNAKE | `MAX_PROPOSALS` |
| Variables/functions | camelCase | `formatDate` |
| CSS classes | Tailwind utilities | `className="flex items-center"` |

## Imports

- Use path aliases: `@/` maps to `src/`
- Order: React → external libs → @/ internal → relative → types
- Direct imports only (no barrel/index files)
- No circular imports

## Error Handling

- Error boundaries at feature level
- API errors: catch in TanStack Query `onError`, show toast
- Form errors: Zod validation, inline error messages
- Never silently swallow errors

## Testing

- Test behavior, not implementation
- Use Testing Library queries: `getByRole`, `getByText` (not `getByTestId`)
- Tests collocated with source files
- Naming: `describe('ComponentName')`, `it('should do something')`
- Mock API calls with MSW, not manual mocks
