# Feature: Favorites

## Purpose

Lets users save hooks they like and view them later. Hooks are persisted in localStorage so they survive page refreshes. Users can save from generated results and delete from the saved list.

## Key Files

- `src/features/favorites/` — feature root
- `src/features/favorites/hooks/use-favorites.ts` — save/remove/check logic + localStorage persistence
- `src/features/favorites/components/SavedHooksList.tsx` — collapsible list of saved hooks

## How It Works

When the user clicks the save button on a hook card, the hook content, category, and job summary are stored as a SavedHook with a UUID and timestamp. The useFavorites hook manages an array in React state that syncs to localStorage on every change. On mount, it hydrates from localStorage.

The SavedHooksList component sits below the generator and shows all saved hooks in a collapsible card. Each saved hook shows its category badge, relative time, truncated content, job summary, and a delete button.

The hook-generator feature calls into favorites via useFavorites — it checks isHookSaved() to show the correct save/unsave button on each card.

## Tasks Completed

| # | Task | Description |
|---|------|-------------|
| 1 | SavedHook type | Defined SavedHook interface with id, content, category, jobSummary, savedAt |
| 2 | useFavorites hook | localStorage persistence with hydration, save/remove/isHookSaved |
| 3 | SavedHooksList UI | Collapsible card with count badge, category colors, relative time, delete |
| 4 | Card integration | Save/unsave toggle on HookResultCard, wired through container |
| 5 | Backwards compat | SavedHooksList handles old localStorage entries with `style` field (pre-category migration) |
| 6 | Tests | useFavorites hook tests (8 tests) — save, remove, check, persist, error handling |

## Current State

Fully functional. Saves to localStorage, backwards-compatible with old `style` field entries. 8 tests passing.

## Decisions Made

- **localStorage** for persistence — no backend needed, works offline
- **UUID via crypto.randomUUID()** for hook IDs
- **Content-based duplicate check** — isHookSaved compares by content string
- **Newest first** — new saves prepend to the array
- **Backwards compat** — reads `hook.category || hook.style` for old saved hooks
