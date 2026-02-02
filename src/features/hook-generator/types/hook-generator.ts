import { z } from 'zod'

// -- Constants --

export const AI_MODELS = [
  'claude-opus-4-5-20251101',
  'claude-sonnet-4-20250514',
  'claude-3-5-haiku-20241022',
] as const
export type AIModel = (typeof AI_MODELS)[number]

export const AI_MODEL_LABELS: Record<AIModel, string> = {
  'claude-opus-4-5-20251101': 'Opus 4.5',
  'claude-sonnet-4-20250514': 'Sonnet 4 (Recommended)',
  'claude-3-5-haiku-20241022': 'Haiku 3.5',
}

export const AI_MODEL_PRICES: Record<AIModel, { input: string; output: string }> = {
  'claude-opus-4-5-20251101': { input: '$15/MTok', output: '$75/MTok' },
  'claude-sonnet-4-20250514': { input: '$3/MTok', output: '$15/MTok' },
  'claude-3-5-haiku-20241022': { input: '$0.80/MTok', output: '$4/MTok' },
}

export const HOOK_CATEGORIES = [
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
export type HookCategory = (typeof HOOK_CATEGORIES)[number]

export const HOOK_CATEGORY_LABELS: Record<HookCategory, string> = {
  'problem-focused': 'Problem-Focused',
  'approach-focused': 'Approach-Focused',
  'result-focused': 'Result-Focused',
  'question-based': 'Question-Based',
  'observation': 'Observation',
  'direct': 'Direct',
  'credibility': 'Credibility',
  'empathy': 'Empathy',
  'urgency': 'Urgency',
  'curiosity': 'Curiosity',
}

export const HOOK_CATEGORY_DESCRIPTIONS: Record<HookCategory, string> = {
  'problem-focused': "Addresses the client's pain point directly",
  'approach-focused': "Shows how you'd tackle the work",
  'result-focused': 'Hints at the outcome or benefit',
  'question-based': 'Asks a smart question showing understanding',
  'observation': 'Makes an insightful observation about their project',
  'direct': 'Straight to the point, no frills',
  'credibility': 'Leads with relevant experience or credentials',
  'empathy': "Shows understanding of client's situation",
  'urgency': 'Acknowledges time-sensitivity or deadline pressure',
  'curiosity': 'Expresses genuine interest in project details',
}

// -- Request Schemas --

export const generateHooksRequestSchema = z.object({
  jobTitle: z
    .string()
    .min(5, 'Job title must be at least 5 characters')
    .max(200, 'Job title must be under 200 characters'),
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
  model: z.enum(AI_MODELS),
})

export type GenerateHooksRequest = z.infer<typeof generateHooksRequestSchema>

export const keptHookSchema = z.object({
  category: z.enum(HOOK_CATEGORIES),
  content: z.string(),
})

export type KeptHook = z.infer<typeof keptHookSchema>

export const refineHooksRequestSchema = z.object({
  jobTitle: z
    .string()
    .min(5, 'Job title must be at least 5 characters')
    .max(200, 'Job title must be under 200 characters'),
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
  model: z.enum(AI_MODELS),
  keptHook: keptHookSchema,
  history: z.array(keptHookSchema).optional().default([]),
})

export type RefineHooksRequest = z.infer<typeof refineHooksRequestSchema>

// -- Response Schemas --

export const hookSchema = z.object({
  category: z.enum(HOOK_CATEGORIES),
  label: z.string(),
  content: z.string(),
})

export type Hook = z.infer<typeof hookSchema>

export const generateHooksResponseSchema = z.object({
  data: z.object({
    jobSummary: z.string(),
    hooks: z.array(hookSchema),
  }),
})

export type GenerateHooksResponse = z.infer<typeof generateHooksResponseSchema>

export const refineHooksResponseSchema = z.object({
  data: z.object({
    variations: z.array(hookSchema),
  }),
})

export type RefineHooksResponse = z.infer<typeof refineHooksResponseSchema>

// -- API Error Schema --

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
})

export type ApiError = z.infer<typeof apiErrorSchema>
