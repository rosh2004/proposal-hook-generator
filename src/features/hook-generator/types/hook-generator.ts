import { z } from 'zod'

// -- Constants --

export const HOOK_STYLES = ['statement', 'question', 'insight'] as const
export type HookStyle = (typeof HOOK_STYLES)[number]

export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'expert'] as const
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Beginner (no direct experience)',
  intermediate: 'Intermediate (some related experience)',
  expert: 'Expert (deep experience in this area)',
}

export const HOOK_STYLE_LABELS: Record<HookStyle, string> = {
  statement: 'Statement Hook',
  question: 'Question Hook',
  insight: 'Insight Hook',
}

// -- Request Schemas --

export const generateHooksRequestSchema = z.object({
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  contextStatements: z
    .array(z.string().max(100, 'Each context statement must be under 100 characters'))
    .max(5, 'Maximum 5 context statements')
    .default([]),
})

export type GenerateHooksRequest = z.infer<typeof generateHooksRequestSchema>

// -- Response Schemas --

export const hookSchema = z.object({
  style: z.enum(HOOK_STYLES),
  label: z.string(),
  content: z.string(),
})

export type Hook = z.infer<typeof hookSchema>

export const generateHooksResponseSchema = z.object({
  data: z.object({
    jobSummary: z.string(),
    hooksWithoutContext: z.array(hookSchema),
    hooksWithContext: z.array(hookSchema),
  }),
})

export type GenerateHooksResponse = z.infer<typeof generateHooksResponseSchema>

// -- API Error Schema --

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
})

export type ApiError = z.infer<typeof apiErrorSchema>
