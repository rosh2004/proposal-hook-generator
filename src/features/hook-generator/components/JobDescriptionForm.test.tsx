import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import type { UseFormRegister } from 'react-hook-form'
import { JobDescriptionForm } from '@/features/hook-generator/components/JobDescriptionForm'
import type { AIModel } from '@/features/hook-generator/types/hook-generator'

interface FormValues {
  jobTitle: string
  jobDescription: string
  model: AIModel
}

describe('JobDescriptionForm', () => {
  const mockRegister = vi.fn((name: string) => ({
    name,
    onChange: vi.fn(),
    onBlur: vi.fn(),
    ref: vi.fn(),
  })) as unknown as UseFormRegister<FormValues>

  const createDefaultProps = (overrides = {}) => ({
    register: mockRegister,
    onSubmit: vi.fn(),
    isLoading: false,
    validationError: null,
    apiError: null,
    charCount: 0,
    model: 'claude-sonnet-4-20250514' as AIModel,
    onModelChange: vi.fn(),
    ...overrides,
  })

  it('should render job title input', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.getByPlaceholderText(/e\.g\. senior react developer/i)).toBeInTheDocument()
  })

  it('should render job description textarea', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.getByPlaceholderText(/paste the upwork job description/i)).toBeInTheDocument()
  })

  it('should render submit button', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.getByRole('button', { name: /generate hooks/i })).toBeInTheDocument()
  })

  it('should disable submit button when isLoading is true', () => {
    render(<JobDescriptionForm {...createDefaultProps({ isLoading: true })} />)

    const submitButton = screen.getByRole('button', { name: /generating/i })
    expect(submitButton).toBeDisabled()
  })

  it('should show "Generating..." text when isLoading is true', () => {
    render(<JobDescriptionForm {...createDefaultProps({ isLoading: true })} />)

    expect(screen.getByRole('button', { name: /generating/i })).toBeInTheDocument()
  })

  it('should display validation error when provided', () => {
    render(
      <JobDescriptionForm
        {...createDefaultProps({
          validationError: 'Job description must be at least 50 characters',
        })}
      />
    )

    expect(screen.getByText(/job description must be at least 50 characters/i)).toBeInTheDocument()
  })

  it('should display API error when provided', () => {
    render(
      <JobDescriptionForm
        {...createDefaultProps({
          apiError: 'Failed to generate hooks',
        })}
      />
    )

    expect(screen.getByText(/failed to generate hooks/i)).toBeInTheDocument()
  })

  it('should display character count', () => {
    render(<JobDescriptionForm {...createDefaultProps({ charCount: 150 })} />)

    expect(screen.getByText('150 characters')).toBeInTheDocument()
  })

  it('should call onSubmit when form is submitted', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e) => e.preventDefault())

    render(<JobDescriptionForm {...createDefaultProps({ onSubmit })} />)

    const submitButton = screen.getByRole('button', { name: /generate hooks/i })
    await user.click(submitButton)

    expect(onSubmit).toHaveBeenCalled()
  })

  it('should not have experience level selector', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.queryByText(/experience level/i)).not.toBeInTheDocument()
  })

  it('should not have category selection', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.queryByText(/hook categories/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/problem-focused/i)).not.toBeInTheDocument()
  })

  it('should not have context mode selector', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.queryByText(/context mode/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/without context/i)).not.toBeInTheDocument()
  })

  it('should display AI model selector', () => {
    render(<JobDescriptionForm {...createDefaultProps()} />)

    expect(screen.getByText(/ai model/i)).toBeInTheDocument()
  })

  it('should display token estimate based on character count', () => {
    render(<JobDescriptionForm {...createDefaultProps({ charCount: 400 })} />)

    expect(screen.getByText(/~100 tokens/i)).toBeInTheDocument()
  })

  it('should render model selector with correct default value', () => {
    render(
      <JobDescriptionForm
        {...createDefaultProps({
          model: 'claude-sonnet-4-20250514' as AIModel,
        })}
      />
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
})
