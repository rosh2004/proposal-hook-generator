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
  const mockStatementHook: Hook = {
    style: 'statement',
    label: 'Statement Hook',
    content: 'This is a statement hook content',
  }

  const mockQuestionHook: Hook = {
    style: 'question',
    label: 'Question Hook',
    content: 'This is a question hook content?',
  }

  const mockInsightHook: Hook = {
    style: 'insight',
    label: 'Insight Hook',
    content: 'This is an insight hook content',
  }

  it('should render hook content text', () => {
    render(<HookResultCard hook={mockStatementHook} />)

    expect(screen.getByText('This is a statement hook content')).toBeInTheDocument()
  })

  it('should render the correct style badge for statement', () => {
    render(<HookResultCard hook={mockStatementHook} />)

    expect(screen.getByText('Statement Hook')).toBeInTheDocument()
  })

  it('should render the correct style badge for question', () => {
    render(<HookResultCard hook={mockQuestionHook} />)

    expect(screen.getByText('Question Hook')).toBeInTheDocument()
  })

  it('should render the correct style badge for insight', () => {
    render(<HookResultCard hook={mockInsightHook} />)

    expect(screen.getByText('Insight Hook')).toBeInTheDocument()
  })

  it('should have a copy button', () => {
    render(<HookResultCard hook={mockStatementHook} />)

    const copyButton = screen.getByRole('button', { name: /copy/i })
    expect(copyButton).toBeInTheDocument()
  })

  it('should have a save button when onSave is provided', () => {
    const onSave = vi.fn()
    render(<HookResultCard hook={mockStatementHook} onSave={onSave} />)

    const saveButton = screen.getByRole('button', { name: 'Save hook' })
    expect(saveButton).toBeInTheDocument()
  })

  it('should not have a save button when onSave is not provided', () => {
    render(<HookResultCard hook={mockStatementHook} />)

    const saveButton = screen.queryByRole('button', { name: 'Save hook' })
    expect(saveButton).not.toBeInTheDocument()
  })

  it('should call onSave when save button is clicked', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<HookResultCard hook={mockStatementHook} onSave={onSave} />)

    const saveButton = screen.getByRole('button', { name: 'Save hook' })
    await user.click(saveButton)

    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('should show unsave button when hook is saved', () => {
    const onSave = vi.fn()
    render(<HookResultCard hook={mockStatementHook} onSave={onSave} isSaved={true} />)

    const unsaveButton = screen.getByRole('button', { name: 'Unsave hook' })
    expect(unsaveButton).toBeInTheDocument()
  })

  it('should show correct badge color for statement style', () => {
    const { container } = render(<HookResultCard hook={mockStatementHook} />)

    const badge = container.querySelector('.bg-blue-100')
    expect(badge).toBeInTheDocument()
  })

  it('should show correct badge color for question style', () => {
    const { container } = render(<HookResultCard hook={mockQuestionHook} />)

    const badge = container.querySelector('.bg-purple-100')
    expect(badge).toBeInTheDocument()
  })

  it('should show correct badge color for insight style', () => {
    const { container } = render(<HookResultCard hook={mockInsightHook} />)

    const badge = container.querySelector('.bg-amber-100')
    expect(badge).toBeInTheDocument()
  })
})
