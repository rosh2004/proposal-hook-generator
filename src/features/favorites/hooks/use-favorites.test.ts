import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useFavorites } from '@/features/favorites/hooks/use-favorites'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

// Mock crypto.randomUUID()
const mockUUID = vi.fn()
mockUUID.mockReturnValue('test-uuid-123')

beforeEach(() => {
  localStorageMock.clear()
  Object.defineProperty(global, 'localStorage', {
    value: localStorageMock,
    writable: true,
  })
  Object.defineProperty(global.crypto, 'randomUUID', {
    value: mockUUID,
    writable: true,
  })
  mockUUID.mockClear()
})

describe('useFavorites', () => {
  const mockHook: Hook = {
    category: 'problem-focused',
    label: 'Problem-Focused',
    content: 'This is a test hook',
    hasContext: false,
  }

  const mockJobSummary = 'Frontend Developer Position'

  it('should return empty array initially', () => {
    const { result } = renderHook(() => useFavorites())

    expect(result.current.savedHooks).toEqual([])
  })

  it('should save a hook to localStorage', async () => {
    const { result } = renderHook(() => useFavorites())

    act(() => {
      result.current.saveHook(mockHook, mockJobSummary)
    })

    // Wait for the effect to update localStorage
    await waitFor(() => {
      const stored = localStorageMock.getItem('upwork-hook-favorites')
      expect(stored).toBeTruthy()
    })

    const stored = localStorageMock.getItem('upwork-hook-favorites')
    expect(stored).toBeTruthy()
    const parsed = JSON.parse(stored!)
    expect(parsed).toHaveLength(1)
    expect(parsed[0]).toMatchObject({
      content: 'This is a test hook',
      category: 'problem-focused',
      jobSummary: 'Frontend Developer Position',
    })
    expect(parsed[0].id).toBe('test-uuid-123')
    expect(parsed[0].savedAt).toBeTruthy()
  })

  it('should remove a hook by id', async () => {
    const { result } = renderHook(() => useFavorites())

    // Save a hook first
    act(() => {
      result.current.saveHook(mockHook, mockJobSummary)
    })

    await waitFor(() => {
      expect(result.current.savedHooks).toHaveLength(1)
    })

    // Remove the hook
    act(() => {
      result.current.removeHook('test-uuid-123')
    })

    await waitFor(() => {
      expect(result.current.savedHooks).toHaveLength(0)
    })

    expect(result.current.savedHooks).toEqual([])
  })

  it('should return true for saved hook content via isHookSaved', async () => {
    const { result } = renderHook(() => useFavorites())

    act(() => {
      result.current.saveHook(mockHook, mockJobSummary)
    })

    await waitFor(() => {
      expect(result.current.savedHooks).toHaveLength(1)
    })

    expect(result.current.isHookSaved('This is a test hook')).toBe(true)
  })

  it('should return false for unsaved hook content via isHookSaved', () => {
    const { result } = renderHook(() => useFavorites())

    expect(result.current.isHookSaved('This hook does not exist')).toBe(false)
  })

  it('should persist across hook re-renders', async () => {
    // First render: save a hook
    const { result: result1, unmount } = renderHook(() => useFavorites())

    act(() => {
      result1.current.saveHook(mockHook, mockJobSummary)
    })

    await waitFor(() => {
      expect(result1.current.savedHooks).toHaveLength(1)
    })

    // Unmount and re-render
    unmount()

    const { result: result2 } = renderHook(() => useFavorites())

    // Wait for hydration
    await waitFor(() => {
      expect(result2.current.savedHooks).toHaveLength(1)
    })

    expect(result2.current.savedHooks).toHaveLength(1)
    expect(result2.current.savedHooks[0].content).toBe('This is a test hook')
  })

  it('should add new hooks at the beginning of the array', async () => {
    const { result } = renderHook(() => useFavorites())

    const hook1: Hook = {
      category: 'problem-focused',
      label: 'Problem-Focused',
      content: 'First hook',
      hasContext: false,
    }
    const hook2: Hook = {
      category: 'question-based',
      label: 'Question-Based',
      content: 'Second hook',
      hasContext: false,
    }

    mockUUID.mockReturnValueOnce('uuid-1')
    act(() => {
      result.current.saveHook(hook1, 'Job 1')
    })

    await waitFor(() => {
      expect(result.current.savedHooks).toHaveLength(1)
    })

    mockUUID.mockReturnValueOnce('uuid-2')
    act(() => {
      result.current.saveHook(hook2, 'Job 2')
    })

    await waitFor(() => {
      expect(result.current.savedHooks).toHaveLength(2)
    })

    expect(result.current.savedHooks[0].content).toBe('Second hook')
    expect(result.current.savedHooks[1].content).toBe('First hook')
  })

  it('should handle localStorage errors gracefully', () => {
    // Mock localStorage to throw an error
    const originalGetItem = localStorageMock.getItem
    localStorageMock.getItem = () => {
      throw new Error('Storage error')
    }

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { result } = renderHook(() => useFavorites())

    expect(result.current.savedHooks).toEqual([])
    expect(consoleErrorSpy).toHaveBeenCalled()

    // Restore
    localStorageMock.getItem = originalGetItem
    consoleErrorSpy.mockRestore()
  })
})
