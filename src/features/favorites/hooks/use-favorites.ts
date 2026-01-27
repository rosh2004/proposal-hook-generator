'use client'

import { useState, useEffect } from 'react'
import type { SavedHook } from '@/features/favorites/types/favorites'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

const STORAGE_KEY = 'upwork-hook-favorites'

interface UseFavoritesReturn {
  savedHooks: SavedHook[]
  saveHook: (hook: Hook, jobSummary: string) => void
  removeHook: (id: string) => void
  isHookSaved: (content: string) => boolean
}

export function useFavorites(): UseFavoritesReturn {
  const [savedHooks, setSavedHooks] = useState<SavedHook[]>([])
  const [isHydrated, setIsHydrated] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as SavedHook[]
        setSavedHooks(parsed)
      }
    } catch (error) {
      console.error('Failed to load saved hooks:', error)
      setSavedHooks([])
    } finally {
      setIsHydrated(true)
    }
  }, [])

  // Save to localStorage whenever savedHooks changes (after hydration)
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedHooks))
      } catch (error) {
        console.error('Failed to save hooks:', error)
      }
    }
  }, [savedHooks, isHydrated])

  const saveHook = (hook: Hook, jobSummary: string) => {
    const newHook: SavedHook = {
      id: crypto.randomUUID(),
      content: hook.content,
      category: hook.category,
      jobSummary,
      savedAt: new Date().toISOString(),
    }

    setSavedHooks((prev) => [newHook, ...prev])
  }

  const removeHook = (id: string) => {
    setSavedHooks((prev) => prev.filter((hook) => hook.id !== id))
  }

  const isHookSaved = (content: string): boolean => {
    return savedHooks.some((hook) => hook.content === content)
  }

  return {
    savedHooks,
    saveHook,
    removeHook,
    isHookSaved,
  }
}
