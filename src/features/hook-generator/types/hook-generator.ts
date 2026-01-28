import { z } from 'zod'

// -- Constants --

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
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
})

export type GenerateHooksRequest = z.infer<typeof generateHooksRequestSchema>

export const refineHooksRequestSchema = z.object({
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
  keptHook: z.object({
    category: z.enum(HOOK_CATEGORIES),
    content: z.string(),
  }),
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
