import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { HookResultsList } from '@/features/hook-generator/components/HookResultsList'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

// Mock the useClipboard hook used by HookResultCard
vi.mock('@/hooks/use-clipboard', () => ({
  useClipboard: () => ({
    copied: false,
    copy: vi.fn(),
  }),
}))

describe('HookResultsList', () => {
  const createMockHook = (overrides: Partial<Hook> = {}): Hook => ({
    category: 'problem-focused',
    label: 'Problem-Focused',
    content: 'This is a test hook content that addresses the client pain point.',
    ...overrides,
  })

  const mockJobSummary = 'Client needs a React developer for an e-commerce project'

  const mockInitialHooks: Hook[] = [
    createMockHook({ content: 'First hook content' }),
    createMockHook({
      category: 'approach-focused',
      label: 'Approach-Focused',
      content: 'Second hook content',
    }),
    createMockHook({
      category: 'result-focused',
      label: 'Result-Focused',
      content: 'Third hook content',
    }),
  ]

  const mockKeptHook = createMockHook({
    category: 'question-based',
    label: 'Question-Based',
    content: 'Kept hook content',
  })

  const mockAlternativeHook = createMockHook({
    category: 'direct',
    label: 'Direct',
    content: 'Alternative hook content',
  })

  const createDefaultProps = (overrides = {}) => ({
    phase: 'initial' as const,
    jobSummary: mockJobSummary,
    initialHooks: mockInitialHooks,
    onSelectInitial: vi.fn(),
    keptHook: null,
    alternativeHook: null,
    onSwap: vi.fn(),
    onRegenerate: vi.fn(),
    onDone: vi.fn(),
    isRegenerating: false,
    onSaveHook: vi.fn(),
    isHookSaved: () => false,
    onStartOver: vi.fn(),
    ...overrides,
  })

  describe('Initial Phase', () => {
    it('should render all 3 initial hooks', () => {
      render(<HookResultsList {...createDefaultProps()} />)

      expect(screen.getByText('First hook content')).toBeInTheDocument()
      expect(screen.getByText('Second hook content')).toBeInTheDocument()
      expect(screen.getByText('Third hook content')).toBeInTheDocument()
    })

    it('should render job summary', () => {
      render(<HookResultsList {...createDefaultProps()} />)

      expect(screen.getByText(mockJobSummary)).toBeInTheDocument()
    })

    it('should show "Choose Your Hook" heading', () => {
      render(<HookResultsList {...createDefaultProps()} />)

      expect(screen.getByText('Choose Your Hook')).toBeInTheDocument()
    })

    it('should call onSelectInitial when a hook card is clicked', async () => {
      const user = userEvent.setup()
      const onSelectInitial = vi.fn()

      const { container } = render(
        <HookResultsList {...createDefaultProps({ onSelectInitial })} />
      )

      const clickableCards = container.querySelectorAll('[role="button"][tabindex="0"]')
      expect(clickableCards.length).toBeGreaterThan(0)

      await user.click(clickableCards[0])

      expect(onSelectInitial).toHaveBeenCalledWith(0)
    })

    it('should call onSaveHook when save button is clicked', async () => {
      const user = userEvent.setup()
      const onSaveHook = vi.fn()

      render(<HookResultsList {...createDefaultProps({ onSaveHook })} />)

      const saveButtons = screen.getAllByRole('button', { name: /save hook/i })
      await user.click(saveButtons[0])

      expect(onSaveHook).toHaveBeenCalledWith(mockInitialHooks[0])
    })

    it('should call onStartOver when Start Fresh button is clicked', async () => {
      const user = userEvent.setup()
      const onStartOver = vi.fn()

      render(<HookResultsList {...createDefaultProps({ onStartOver })} />)

      const startFreshButton = screen.getByRole('button', { name: /start fresh/i })
      await user.click(startFreshButton)

      expect(onStartOver).toHaveBeenCalledTimes(1)
    })
  })

  describe('Comparing Phase', () => {
    const comparingProps = {
      phase: 'comparing' as const,
      initialHooks: null,
      keptHook: mockKeptHook,
      alternativeHook: mockAlternativeHook,
    }

    it('should render kept hook', () => {
      render(<HookResultsList {...createDefaultProps(comparingProps)} />)

      expect(screen.getByText('Kept hook content')).toBeInTheDocument()
    })

    it('should render alternative hook', () => {
      render(<HookResultsList {...createDefaultProps(comparingProps)} />)

      expect(screen.getByText('Alternative hook content')).toBeInTheDocument()
    })

    it('should show "Your Choice" label', () => {
      render(<HookResultsList {...createDefaultProps(comparingProps)} />)

      expect(screen.getByText('Your Choice')).toBeInTheDocument()
    })

    it('should show "Alternative" label', () => {
      render(<HookResultsList {...createDefaultProps(comparingProps)} />)

      expect(screen.getByText('Alternative')).toBeInTheDocument()
    })

    it('should show "vs." divider', () => {
      render(<HookResultsList {...createDefaultProps(comparingProps)} />)

      expect(screen.getByText('vs.')).toBeInTheDocument()
    })

    it('should call onSwap when alternative card is clicked', async () => {
      const user = userEvent.setup()
      const onSwap = vi.fn()

      const { container } = render(
        <HookResultsList {...createDefaultProps({ ...comparingProps, onSwap })} />
      )

      // Find clickable card (alternative should be clickable)
      const clickableCards = container.querySelectorAll('[role="button"][tabindex="0"]')
      expect(clickableCards.length).toBeGreaterThan(0)

      await user.click(clickableCards[0])

      expect(onSwap).toHaveBeenCalled()
    })

    it('should call onRegenerate when Try Another button is clicked', async () => {
      const user = userEvent.setup()
      const onRegenerate = vi.fn()

      render(<HookResultsList {...createDefaultProps({ ...comparingProps, onRegenerate })} />)

      const regenerateButton = screen.getByRole('button', { name: /try another/i })
      await user.click(regenerateButton)

      expect(onRegenerate).toHaveBeenCalledTimes(1)
    })

    it('should call onDone when Use This Hook button is clicked', async () => {
      const user = userEvent.setup()
      const onDone = vi.fn()

      render(<HookResultsList {...createDefaultProps({ ...comparingProps, onDone })} />)

      const doneButton = screen.getByRole('button', { name: /use this hook/i })
      await user.click(doneButton)

      expect(onDone).toHaveBeenCalledTimes(1)
    })

    it('should show skeleton loader when isRegenerating is true', () => {
      render(
        <HookResultsList
          {...createDefaultProps({
            ...comparingProps,
            isRegenerating: true,
            alternativeHook: null,
          })}
        />
      )

      // The alternative card should show loading skeleton
      expect(screen.queryByText('Alternative hook content')).not.toBeInTheDocument()
    })

    it('should disable Try Another button when isRegenerating is true', () => {
      render(
        <HookResultsList
          {...createDefaultProps({
            ...comparingProps,
            isRegenerating: true,
          })}
        />
      )

      const regenerateButton = screen.getByRole('button', { name: /try another/i })
      expect(regenerateButton).toBeDisabled()
    })
  })

  describe('Favorites Integration', () => {
    it('should show saved state for hooks that are saved', () => {
      const isHookSaved = (hook: Hook) => hook.content === 'First hook content'

      render(<HookResultsList {...createDefaultProps({ isHookSaved })} />)

      expect(screen.getByRole('button', { name: 'Unsave hook' })).toBeInTheDocument()
    })
  })
})
