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
  }

  const mockQuestionHook: Hook = {
    category: 'question-based',
    label: 'Question-Based',
    content: 'This is a question-based hook content?',
  }

  const mockDirectHook: Hook = {
    category: 'direct',
    label: 'Direct',
    content: 'This is a direct hook content',
  }

  it('should render hook content text', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    expect(screen.getByText('This is a problem-focused hook content')).toBeInTheDocument()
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

  it('should have correct accent border class for problem-focused category', () => {
    const { container } = render(<HookResultCard hook={mockProblemHook} />)

    // Check for hook accent class on the card (uses shortened name)
    const card = container.querySelector('.hook-accent-problem')
    expect(card).toBeInTheDocument()
  })

  it('should have correct accent border class for question-based category', () => {
    const { container } = render(<HookResultCard hook={mockQuestionHook} />)

    const card = container.querySelector('.hook-accent-question')
    expect(card).toBeInTheDocument()
  })

  it('should have correct accent border class for direct category', () => {
    const { container } = render(<HookResultCard hook={mockDirectHook} />)

    const card = container.querySelector('.hook-accent-direct')
    expect(card).toBeInTheDocument()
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

  it('should not show category badges (badges were removed)', () => {
    render(<HookResultCard hook={mockProblemHook} />)

    // Category badges were removed - verify they don't appear
    expect(screen.queryByText('Problem-Focused')).not.toBeInTheDocument()
  })
})
