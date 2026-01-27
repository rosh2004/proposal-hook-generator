import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { HookResultCard } from '@/features/hook-generator/components/HookResultCard'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

// Mock the useClipboard hook
vi.mock('@/hooks/use-clipboard', () => ({
  useClipboard: () => ({
    copied: false,
    copy: vi.fn(),
  }),
}))

describe('HookResultCard', () => {
  const mockProblemHook: Hook = {
    category: 'problem-focused',
    label: 'Problem-Focused',
    content: 'This is a problem-focused hook content',
    hasContext: false,
  }

  const mockQuestionHook: Hook = {
    category: 'question-based',
    label: 'Question-Based',
    content: 'This is a question-based hook content?',
    hasContext: false,
  }

  const mockDirectHook: Hook = {
    category: 'direct',
    label: 'Direct',
    content: 'This is a direct hook content',
    hasContext: false,
  }

  const mockContextHook: Hook = {
    category: 'approach-focused',
    label: 'Approach-Focused',
    content: 'A hook with context',
    hasContext: true,
  }

  it('should render hook content text', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    expect(screen.getByText('This is a problem-focused hook content')).toBeInTheDocument()
  })

  it('should render the correct category badge for problem-focused', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    expect(screen.getByText('Problem-Focused')).toBeInTheDocument()
  })

  it('should render the correct category badge for question-based', () => {
    render(<HookResultCard hook={mockQuestionHook} />)

    expect(screen.getByText('Question-Based')).toBeInTheDocument()
  })

  it('should render the correct category badge for direct', () => {
    render(<HookResultCard hook={mockDirectHook} />)

    expect(screen.getByText('Direct')).toBeInTheDocument()
  })

  it('should show "With Context" badge when hasContext is true', () => {
    render(<HookResultCard hook={mockContextHook} />)

    expect(screen.getByText('With Context')).toBeInTheDocument()
  })

  it('should not show "With Context" badge when hasContext is false', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    expect(screen.queryByText('With Context')).not.toBeInTheDocument()
  })

  it('should have a copy button', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    const copyButton = screen.getByRole('button', { name: /copy/i })
    expect(copyButton).toBeInTheDocument()
  })

  it('should have a save button when onSave is provided', () => {
    const onSave = vi.fn()
    render(<HookResultCard hook={mockProblemHook} onSave={onSave} />)

    const saveButton = screen.getByRole('button', { name: 'Save hook' })
    expect(saveButton).toBeInTheDocument()
  })

  it('should not have a save button when onSave is not provided', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    const saveButton = screen.queryByRole('button', { name: 'Save hook' })
    expect(saveButton).not.toBeInTheDocument()
  })

  it('should call onSave when save button is clicked', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<HookResultCard hook={mockProblemHook} onSave={onSave} />)

    const saveButton = screen.getByRole('button', { name: 'Save hook' })
    await user.click(saveButton)

    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('should show unsave button when hook is saved', () => {
    const onSave = vi.fn()
    render(<HookResultCard hook={mockProblemHook} onSave={onSave} isSaved={true} />)

    const unsaveButton = screen.getByRole('button', { name: 'Unsave hook' })
    expect(unsaveButton).toBeInTheDocument()
  })

  it('should show correct badge color for problem-focused category', () => {
    const { container } = render(<HookResultCard hook={mockProblemHook} />)

    const badge = container.querySelector('.bg-rose-50')
    expect(badge).toBeInTheDocument()
  })

  it('should show correct badge color for question-based category', () => {
    const { container } = render(<HookResultCard hook={mockQuestionHook} />)

    const badge = container.querySelector('.bg-violet-50')
    expect(badge).toBeInTheDocument()
  })

  it('should show correct badge color for direct category', () => {
    const { container } = render(<HookResultCard hook={mockDirectHook} />)

    const badge = container.querySelector('.bg-slate-50')
    expect(badge).toBeInTheDocument()
  })

  it('should call onClick when card is clickable and clicked', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { container } = render(
      <HookResultCard
        hook={mockProblemHook}
        onClick={onClick}
        isClickable={true}
      />
    )

    // The card div itself has role="button" and tabIndex=0
    const card = container.querySelector('[role="button"][tabindex="0"]')
    expect(card).toBeTruthy()
    await user.click(card!)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should not have role=button on card when not clickable', () => {
    const onClick = vi.fn()
    const { container } = render(
      <HookResultCard
        hook={mockProblemHook}
        onClick={onClick}
        isClickable={false}
      />
    )

    // Card should not have role="button" and tabindex when not clickable
    const card = container.querySelector('[role="button"][tabindex="0"]')
    expect(card).toBeNull()
  })

  it('should show "Selected" badge when isSelected is true', () => {
    render(
      <HookResultCard
        hook={mockProblemHook}
        isSelected={true}
        isClickable={true}
        onClick={() => {}}
      />
    )

    expect(screen.getByText('Selected')).toBeInTheDocument()
  })
})
