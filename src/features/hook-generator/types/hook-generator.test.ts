import { describe, it, expect } from 'vitest'
import {
  generateHooksRequestSchema,
  hookSchema,
  generateHooksResponseSchema,
  refineHooksRequestSchema,
} from '@/features/hook-generator/types/hook-generator'

describe('generateHooksRequestSchema', () => {
  const validJobTitle = 'Valid Job Title'

  it('should accept valid input with jobTitle and jobDescription', () => {
    const input = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      model: 'claude-sonnet-4-20250514' as const,
    }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(true)
  })

  it('should reject empty jobDescription', () => {
    const input = { jobTitle: validJobTitle, jobDescription: '' }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject jobDescription under 50 chars', () => {
    const input = { jobTitle: validJobTitle, jobDescription: 'Too short' }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 50 characters')
    }
  })

  it('should reject jobDescription over 10000 chars', () => {
    const input = { jobTitle: validJobTitle, jobDescription: 'A'.repeat(10001) }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('under 10,000 characters')
    }
  })

  it('should accept jobDescription at exactly 50 chars', () => {
    const input = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      model: 'claude-sonnet-4-20250514' as const,
    }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(true)
  })

  it('should accept jobDescription at exactly 10000 chars', () => {
    const input = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(10000),
      model: 'claude-sonnet-4-20250514' as const,
    }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(true)
  })

  it('should reject missing jobTitle', () => {
    const input = { jobDescription: 'A'.repeat(50) }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject jobTitle under 5 chars', () => {
    const input = { jobTitle: 'Ab', jobDescription: 'A'.repeat(50) }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })
})

describe('hookSchema', () => {
  it('should accept valid hook object', () => {
    const validHook = {
      category: 'problem-focused' as const,
      label: 'Problem-Focused',
      content: 'This is a hook content',
    }
    const result = hookSchema.safeParse(validHook)
    expect(result.success).toBe(true)
  })

  it('should reject missing category', () => {
    const invalidHook = {
      label: 'Problem-Focused',
      content: 'This is a hook content',
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject invalid category value', () => {
    const invalidHook = {
      category: 'invalid',
      label: 'Hook',
      content: 'This is a hook content',
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject missing label', () => {
    const invalidHook = {
      category: 'direct' as const,
      content: 'Hook content',
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject missing content', () => {
    const invalidHook = {
      category: 'direct' as const,
      label: 'Direct',
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should accept all valid categories', () => {
    const categories = [
      'problem-focused',
      'approach-focused',
      'result-focused',
      'question-based',
      'observation',
      'direct',
      'credibility',
      'empathy',
      'urgency',
      'curiosity',
    ] as const

    for (const category of categories) {
      const hook = { category, label: 'Label', content: 'Content' }
      expect(hookSchema.safeParse(hook).success).toBe(true)
    }
  })
})

describe('generateHooksResponseSchema', () => {
  it('should accept valid response with hooks', () => {
    const validResponse = {
      data: {
        jobSummary: 'Summary of the job',
        hooks: [
          {
            category: 'problem-focused' as const,
            label: 'Problem-Focused',
            content: 'Hook content',
          },
        ],
      },
    }
    const result = generateHooksResponseSchema.safeParse(validResponse)
    expect(result.success).toBe(true)
  })

  it('should accept response with multiple hooks', () => {
    const validResponse = {
      data: {
        jobSummary: 'Summary',
        hooks: [
          { category: 'problem-focused' as const, label: 'Label 1', content: 'Content 1' },
          { category: 'direct' as const, label: 'Label 2', content: 'Content 2' },
          { category: 'observation' as const, label: 'Label 3', content: 'Content 3' },
        ],
      },
    }
    const result = generateHooksResponseSchema.safeParse(validResponse)
    expect(result.success).toBe(true)
  })

  it('should reject missing data field', () => {
    const invalidResponse = {
      jobSummary: 'Summary of the job',
      hooks: [],
    }
    const result = generateHooksResponseSchema.safeParse(invalidResponse)
    expect(result.success).toBe(false)
  })

  it('should reject missing jobSummary', () => {
    const invalidResponse = {
      data: {
        hooks: [],
      },
    }
    const result = generateHooksResponseSchema.safeParse(invalidResponse)
    expect(result.success).toBe(false)
  })
})

describe('refineHooksRequestSchema', () => {
  const validJobTitle = 'Valid Job Title'

  it('should accept valid refinement request', () => {
    const valid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      model: 'claude-sonnet-4-20250514' as const,
      keptHook: {
        category: 'problem-focused' as const,
        content: 'Selected hook content',
      },
    }
    const result = refineHooksRequestSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it('should accept refinement request with history', () => {
    const valid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      model: 'claude-sonnet-4-20250514' as const,
      keptHook: {
        category: 'problem-focused' as const,
        content: 'Selected hook content',
      },
      history: [
        { category: 'direct' as const, content: 'Previous hook 1' },
        { category: 'empathy' as const, content: 'Previous hook 2' },
      ],
    }
    const result = refineHooksRequestSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it('should default history to empty array if not provided', () => {
    const valid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      model: 'claude-sonnet-4-20250514' as const,
      keptHook: {
        category: 'problem-focused' as const,
        content: 'Selected hook content',
      },
    }
    const result = refineHooksRequestSchema.safeParse(valid)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.history).toEqual([])
    }
  })

  it('should reject missing keptHook', () => {
    const invalid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject invalid keptHook category', () => {
    const invalid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      keptHook: {
        category: 'invalid-category',
        content: 'Content',
      },
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject missing keptHook content', () => {
    const invalid = {
      jobTitle: validJobTitle,
      jobDescription: 'A'.repeat(50),
      keptHook: {
        category: 'problem-focused' as const,
      },
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject jobDescription under 50 chars', () => {
    const invalid = {
      jobTitle: validJobTitle,
      jobDescription: 'Too short',
      keptHook: {
        category: 'direct' as const,
        content: 'Hook content',
      },
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject missing jobTitle', () => {
    const invalid = {
      jobDescription: 'A'.repeat(50),
      keptHook: {
        category: 'direct' as const,
        content: 'Hook content',
      },
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })
})
