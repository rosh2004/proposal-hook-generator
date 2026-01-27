import { describe, it, expect } from 'vitest'
import {
  generateHooksRequestSchema,
  hookSchema,
  generateHooksResponseSchema,
  refineHooksRequestSchema,
} from '@/features/hook-generator/types/hook-generator'

describe('generateHooksRequestSchema', () => {
  const validBase = {
    jobDescription: 'A'.repeat(50),
    experienceLevel: 'beginner' as const,
    contextStatements: ['context 1', 'context 2'],
    categories: ['problem-focused', 'question-based', 'direct'] as const,
    contextMode: 'without' as const,
  }

  it('should accept valid input', () => {
    const result = generateHooksRequestSchema.safeParse(validBase)
    expect(result.success).toBe(true)
  })

  it('should reject empty jobDescription', () => {
    const input = { ...validBase, jobDescription: '' }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject jobDescription under 50 chars', () => {
    const input = { ...validBase, jobDescription: 'Too short' }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 50 characters')
    }
  })

  it('should reject jobDescription over 10000 chars', () => {
    const input = { ...validBase, jobDescription: 'A'.repeat(10001) }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('under 10,000 characters')
    }
  })

  it('should reject invalid experienceLevel', () => {
    const input = { ...validBase, experienceLevel: 'invalid' }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should reject context statements over 100 chars', () => {
    const input = { ...validBase, contextStatements: ['A'.repeat(101)] }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('under 100 characters')
    }
  })

  it('should reject more than 5 context statements', () => {
    const input = {
      ...validBase,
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
      categories: ['problem-focused', 'question-based', 'direct'] as const,
      contextMode: 'without' as const,
    }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.contextStatements).toEqual([])
    }
  })

  it('should require exactly 3 categories', () => {
    const twoCategories = {
      ...validBase,
      categories: ['problem-focused', 'direct'],
    }
    expect(generateHooksRequestSchema.safeParse(twoCategories).success).toBe(false)

    const fourCategories = {
      ...validBase,
      categories: ['problem-focused', 'direct', 'observation', 'result-focused'],
    }
    expect(generateHooksRequestSchema.safeParse(fourCategories).success).toBe(false)
  })

  it('should reject invalid category values', () => {
    const input = {
      ...validBase,
      categories: ['problem-focused', 'invalid', 'direct'],
    }
    const result = generateHooksRequestSchema.safeParse(input)
    expect(result.success).toBe(false)
  })

  it('should accept all valid context modes', () => {
    for (const mode of ['without', 'with', 'both'] as const) {
      const input = { ...validBase, contextMode: mode }
      expect(generateHooksRequestSchema.safeParse(input).success).toBe(true)
    }
  })
})

describe('hookSchema', () => {
  it('should accept valid hook object', () => {
    const validHook = {
      category: 'problem-focused' as const,
      label: 'Problem-Focused',
      content: 'This is a hook content',
      hasContext: false,
    }
    const result = hookSchema.safeParse(validHook)
    expect(result.success).toBe(true)
  })

  it('should reject missing category', () => {
    const invalidHook = {
      label: 'Problem-Focused',
      content: 'This is a hook content',
      hasContext: false,
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject invalid category value', () => {
    const invalidHook = {
      category: 'invalid',
      label: 'Hook',
      content: 'This is a hook content',
      hasContext: false,
    }
    const result = hookSchema.safeParse(invalidHook)
    expect(result.success).toBe(false)
  })

  it('should reject missing hasContext', () => {
    const invalidHook = {
      category: 'direct' as const,
      label: 'Direct',
      content: 'Hook content',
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
        hooks: [
          {
            category: 'problem-focused' as const,
            label: 'Problem-Focused',
            content: 'Hook content',
            hasContext: false,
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
      hooks: [],
    }
    const result = generateHooksResponseSchema.safeParse(invalidResponse)
    expect(result.success).toBe(false)
  })
})

describe('refineHooksRequestSchema', () => {
  it('should accept valid refinement request', () => {
    const valid = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'intermediate' as const,
      contextStatements: [],
      seedHook: {
        category: 'problem-focused' as const,
        content: 'Selected hook content',
        hasContext: false,
      },
      variationCategories: ['direct', 'observation'] as const,
      variationCount: 2,
    }
    const result = refineHooksRequestSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it('should reject variationCount over 3', () => {
    const invalid = {
      jobDescription: 'A'.repeat(50),
      experienceLevel: 'intermediate' as const,
      seedHook: {
        category: 'direct' as const,
        content: 'Hook',
        hasContext: false,
      },
      variationCategories: ['direct'],
      variationCount: 4,
    }
    const result = refineHooksRequestSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })
})
