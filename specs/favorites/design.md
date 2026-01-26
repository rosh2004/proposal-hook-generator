# Favorites Feature - Design Document

## Overview
Allow users to save/favorite individual hooks and view them later. All stored in localStorage.

## Architecture

### Feature Structure
```
src/features/favorites/
├── types/
│   └── favorites.ts          # SavedHook type
├── hooks/
│   └── use-favorites.ts      # localStorage management
└── components/
    └── SavedHooksList.tsx    # Display saved hooks
```

### Data Flow
1. User clicks save button on a hook in HookResultCard
2. Container (HookGeneratorContainer) receives the save event
3. Container calls `useFavorites().saveHook()` with hook content, style, and jobSummary
4. Hook is stored in localStorage with unique ID and timestamp
5. SavedHooksList displays all saved hooks
6. User can delete hooks from SavedHooksList

## Type Definitions

### SavedHook
```typescript
export interface SavedHook {
  id: string          // crypto.randomUUID()
  content: string     // the hook text
  style: string       // 'statement' | 'question' | 'insight'
  jobSummary: string  // what job it was generated for
  savedAt: string     // ISO date string
}
```

## Component Details

### HookResultCard (Updated)
**New Props:**
- `onSave: () => void` - callback when save button clicked
- `isSaved: boolean` - whether this hook is already saved

**Behavior:**
- Show save/unsave button (heart/bookmark icon) next to copy button
- When saved: filled/active state
- When not saved: outlined state
- Click toggles saved state via onSave callback

### HookResultsList (Updated)
**New Props:**
- `onSaveHook: (hook: Hook) => void` - callback to save a hook
- `isHookSaved: (content: string) => boolean` - check if hook is saved

**Behavior:**
- Pass save handlers and saved state to each HookResultCard

### HookGeneratorContainer (Updated)
**Changes:**
- Import and use `useFavorites` hook
- Implement save/unsave logic:
  - When saving: create SavedHook with current jobSummary from results
  - When unsaving: find and remove by content
- Pass handlers to HookResultsList

### SavedHooksList (New)
**Features:**
- Collapsible section titled "Saved Hooks" with count badge
- Each saved hook shows:
  - Content (truncated to 150 chars)
  - Style badge (same styling as HookResultCard)
  - Job summary (truncated to 100 chars)
  - Saved date (relative time: "2 days ago")
  - Delete button
- Empty state: "No saved hooks yet. Save hooks from generated results to see them here."
- Sort by savedAt (newest first)

## Hook Details

### useFavorites
```typescript
interface UseFavoritesReturn {
  savedHooks: SavedHook[]
  saveHook: (hook: Hook, jobSummary: string) => void
  removeHook: (id: string) => void
  isHookSaved: (content: string) => boolean
}
```

**Implementation:**
- Use localStorage key: `'upwork-hook-favorites'`
- Use `useState` with `useEffect` for hydration-safe localStorage access
- On mount: read from localStorage and parse JSON
- On save/remove: update state and write to localStorage
- Handle JSON parse errors gracefully (return empty array)

## Page Integration

### page.tsx (Updated)
```tsx
<main>
  <header>...</header>
  <HookGeneratorContainer />
  <SavedHooksList />  <!-- Add below container -->
</main>
```

## File Changes List

1. **Create** `src/features/favorites/types/favorites.ts`
2. **Create** `src/features/favorites/hooks/use-favorites.ts`
3. **Create** `src/features/favorites/components/SavedHooksList.tsx`
4. **Update** `src/features/hook-generator/components/HookResultCard.tsx`
5. **Update** `src/features/hook-generator/components/HookResultsList.tsx`
6. **Update** `src/features/hook-generator/components/HookGeneratorContainer.tsx`
7. **Update** `src/app/page.tsx`

## Implementation Notes

- TypeScript strict mode, no `any`
- All components marked `'use client'` where needed
- Use Tailwind CSS for styling
- Use shadcn/ui components (Button, Badge, Card, etc.)
- Icons from lucide-react (Heart or Bookmark icon)
- No barrel files - direct imports only
- Feature isolation: favorites feature doesn't import from hook-generator
- Container/page wires features together

## Validation
- Run `pnpm typecheck` after implementation
- Verify no TypeScript errors
- Test in browser:
  - Save a hook
  - Refresh page (verify persistence)
  - Delete a hook
  - Save multiple hooks
  - Check empty state
