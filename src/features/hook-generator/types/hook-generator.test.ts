import { describe, it, expect } from 'vitest'
import {
  generateHooksRequestSchema,
  hookSchema,
  generateHooksResponseSchema,
} from '@/features/hook-generator/types/hook-generator'

describe('generateHooksRequestSchema', () => {
  it('should accept valid input', () => {
    const validInput = {
      jobDescription: 'A'.repeat(50), // 50 characters minimum
      experienceLevel: 'beginner' as const,
      contextStatements: ['context 1', 'context 2'],
    }

    const result = generateHooksRequestSchema.safeParse(validInput)
    expect(result.success).toBe(true)
  })

  it('should reject empty jobDescription', () => {
    const input = {
      jobDescription: '',
      experienceLevel: 'beginner' as const,
      contextStatements: [],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject jobDescription under 50 chars', () => {
    const input = {
      jobDescription: 'Too short',
      experienceLevel: 'beginner' as const,
      contextStatements: [],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 50 characters')
    }
  })

  it('should reject jobDescription over 10000 chars', () => {
    const input = {
      jobDescription: 'A'.repeat(10001),
      experienceLevel: 'beginner' as const,
      contextStatements: [],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('under 10,000 characters')
    }
  })

  it('should reject invalid experienceLevel', () => {
    const input = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'invalid' as const,
      contextStatements: [],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject context statements over 100 chars', () => {
    const input = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'beginner' as const,
      contextStatements: ['A'.repeat(101)],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('under 100 characters')
    }
  })

  it('should reject more than 5 context statements', () => {
    const input = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'beginner' as const,
      contextStatements: ['1', '2', '3', '4', '5', '6'],
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('Maximum 5')
    }
  })

  it('should default contextStatements to empty array when not provided', () => {
    const input = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'beginner' as const,
    }

    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.contextStatements).toEqual([])
    }
  })
})

describe('hookSchema', () => {
  it('should accept valid hook object', () => {
    const validHook = {
      style: 'statement' as const,
      label: 'Statement Hook',
      content: 'This is a hook content',
    }

    const result = hookSchema.safeParse(validHook)
    expect(result.success).toBe(true)
  })

  it('should reject missing style', () => {
    const invalidHook = {
      label: 'Statement Hook',
      content: 'This is a hook content',
    }

    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject invalid style value', () => {
    const invalidHook = {
      style: 'invalid',
      label: 'Statement Hook',
      content: 'This is a hook content',
    }

    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })
})

describe('generateHooksResponseSchema', () => {
  it('should accept valid response with hooks', () => {
    const validResponse = {
      data: {
        jobSummary: 'Summary of the job',
        hooksWithoutContext: [
          {
            style: 'statement' as const,
            label: 'Statement Hook',
            content: 'Hook content',
          },
        ],
        hooksWithContext: [
          {
            style: 'question' as const,
            label: 'Question Hook',
            content: 'Hook content?',
          },
        ],
      },
    }

    const result = generateHooksResponseSchema.safeParse(validResponse)
    expect(result.success).toBe(true)
  })

  it('should reject missing data field', () => {
    const invalidResponse = {
      jobSummary: 'Summary of the job',
      hooksWithoutContext: [],
      hooksWithContext: [],
    }

    const result = generateHooksResponseSchema.safeParse(invalidResponse)
    expect(result.success).toBe(false)
  })
})
