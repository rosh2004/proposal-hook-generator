import { z } from 'zod'

// -- Constants --

export const HOOK_CATEGORIES = [
  'problem-focused',
  'approach-focused',
  'result-focused',
  'question-based',
  'observation',
  'direct',
] as const
export type HookCategory = (typeof HOOK_CATEGORIES)[number]

export const HOOK_CATEGORY_LABELS: Record<HookCategory, string> = {
  'problem-focused': 'Problem-Focused',
  'approach-focused': 'Approach-Focused',
  'result-focused': 'Result-Focused',
  'question-based': 'Question-Based',
  'observation': 'Observation',
  'direct': 'Direct',
}

export const HOOK_CATEGORY_DESCRIPTIONS: Record<HookCategory, string> = {
  'problem-focused': "Addresses the client's pain point directly",
  'approach-focused': "Shows how you'd tackle the work",
  'result-focused': 'Hints at the outcome or benefit',
  'question-based': 'Asks a smart question showing understanding',
  'observation': 'Makes an insightful observation about their project',
  'direct': 'Straight to the point, no frills',
}

export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'expert'] as const
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Beginner (no direct experience)',
  intermediate: 'Intermediate (some related experience)',
  expert: 'Expert (deep experience in this area)',
}

export const CONTEXT_MODES = ['without', 'with', 'both'] as const
export type ContextMode = (typeof CONTEXT_MODES)[number]

export const CONTEXT_MODE_LABELS: Record<ContextMode, string> = {
  without: 'Without Context',
  with: 'With Context',
  both: 'Both',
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
  categories: z
    .array(z.enum(HOOK_CATEGORIES))
    .length(3, 'You must select exactly 3 categories'),
  contextMode: z.enum(CONTEXT_MODES),
})

export type GenerateHooksRequest = z.infer<typeof generateHooksRequestSchema>

export const refineHooksRequestSchema = z.object({
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(10000, 'Job description must be under 10,000 characters'),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  contextStatements: z
    .array(z.string().max(100))
    .max(5)
    .default([]),
  seedHook: z.object({
    category: z.enum(HOOK_CATEGORIES),
    content: z.string(),
    hasContext: z.boolean(),
  }),
  variationCategories: z
    .array(z.enum(HOOK_CATEGORIES))
    .min(1)
    .max(3),
  variationCount: z.number().int().min(1).max(3),
})

export type RefineHooksRequest = z.infer<typeof refineHooksRequestSchema>

// -- Response Schemas --

export const hookSchema = z.object({
  category: z.enum(HOOK_CATEGORIES),
  label: z.string(),
  content: z.string(),
  hasContext: z.boolean(),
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
