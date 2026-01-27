import { useState, useEffect, useCallback } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import {
  generateHooksRequestSchema,
  type HookCategory,
  type ContextMode,
  type Hook,
} from '@/features/hook-generator/types/hook-generator'
import { useGenerateHooks } from '@/features/hook-generator/api/use-generate-hooks'
import { useRefineHooks } from '@/features/hook-generator/api/use-refine-hooks'

const MAX_REFINEMENTS = 3

interface FormValues {
  jobDescription: string
  experienceLevel: 'beginner' | 'intermediate' | 'expert'
  contextStatements: { value: string }[]
  categories: HookCategory[]
  contextMode: ContextMode
}

export function useHookGenerator() {
  const [validationError, setValidationError] = useState<string | null>(null)
  const [refinementRound, setRefinementRound] = useState(0)
  const [selectedHookIndex, setSelectedHookIndex] = useState<number | null>(null)
  const [currentHooks, setCurrentHooks] = useState<Hook[] | null>(null)
  const [jobSummary, setJobSummary] = useState<string>('')

  const form = useForm<FormValues>({
    defaultValues: {
      jobDescription: '',
      experienceLevel: 'intermediate',
      contextStatements: [],
      categories: ['problem-focused', 'question-based', 'direct'],
      contextMode: 'without',
    },
  })

  const contextFields = useFieldArray({
    control: form.control,
    name: 'contextStatements',
  })

  const mutation = useGenerateHooks()
  const refineMutation = useRefineHooks()

  // Sync initial generation results into local state
  useEffect(() => {
    if (mutation.data?.data) {
      setCurrentHooks(mutation.data.data.hooks)
      setJobSummary(mutation.data.data.jobSummary)
      setRefinementRound(0)
      setSelectedHookIndex(null)
    }
  }, [mutation.data])

  const onSubmit = form.handleSubmit((data) => {
    setValidationError(null)

    const contextStrings = data.contextStatements
      .map((field) => field.value)
      .filter((s) => s.trim().length > 0)

    const request = {
      jobDescription: data.jobDescription,
      experienceLevel: data.experienceLevel,
      contextStatements: contextStrings,
      categories: data.categories,
      contextMode: data.contextMode,
    }

    const result = generateHooksRequestSchema.safeParse(request)
    if (!result.success) {
      const firstIssue = result.error.issues[0]
      setValidationError(firstIssue?.message ?? 'Validation failed')
      return
    }

    // Reset refinement state on new generation
    setCurrentHooks(null)
    setRefinementRound(0)
    setSelectedHookIndex(null)
    refineMutation.reset()

    mutation.mutate(result.data)
  })

  const handleSelectHook = useCallback(
    (index: number) => {
      if (refinementRound >= MAX_REFINEMENTS) return
      if (refineMutation.isPending) return
      if (!currentHooks) return

      const selectedHook = currentHooks[index]
      setSelectedHookIndex(index)

      // Only regenerate hooks in the same context group
      const sameGroupIndices = currentHooks
        .map((h, i) => ({ hook: h, index: i }))
        .filter(
          ({ hook, index: i }) =>
            i !== index && hook.hasContext === selectedHook.hasContext
        )
        .map(({ hook, index: i }) => ({ category: hook.category, index: i }))

      const variationCategories = sameGroupIndices.map((g) => g.category)
      const variationCount = variationCategories.length

      if (variationCount === 0) return

      const contextStrings = form
        .getValues('contextStatements')
        .map((f) => f.value)
        .filter((s) => s.trim().length > 0)

      refineMutation.mutate(
        {
          jobDescription: form.getValues('jobDescription'),
          experienceLevel: form.getValues('experienceLevel'),
          contextStatements: contextStrings,
          seedHook: {
            category: selectedHook.category,
            content: selectedHook.content,
            hasContext: selectedHook.hasContext,
          },
          variationCategories,
          variationCount,
        },
        {
          onSuccess: (data) => {
            setCurrentHooks((prev) => {
              if (!prev) return prev
              const next = [...prev]
              const newVariations = data.data.variations
              let varIdx = 0
              for (const { index: targetIdx } of sameGroupIndices) {
                if (varIdx < newVariations.length) {
                  next[targetIdx] = newVariations[varIdx] as Hook
                  varIdx++
                }
              }
              return next
            })
            setRefinementRound((r) => r + 1)
            setSelectedHookIndex(null)
          },
        }
      )
    },
    [currentHooks, refinementRound, refineMutation, form]
  )

  const addContextField = () => {
    if (contextFields.fields.length < 5) {
      contextFields.append({ value: '' })
    }
  }

  const removeContextField = (index: number) => {
    contextFields.remove(index)
  }

  const contextMode = form.watch('contextMode')
  const categories = form.watch('categories')

  const toggleCategory = useCallback(
    (category: HookCategory) => {
      const current = form.getValues('categories')
      if (current.includes(category)) {
        // Only allow deselect if we have more than 1 (user must re-select to get to 3)
        if (current.length > 1) {
          form.setValue(
            'categories',
            current.filter((c) => c !== category)
          )
        }
      } else {
        if (current.length < 3) {
          form.setValue('categories', [...current, category])
        }
      }
    },
    [form]
  )

  const contextWarning = (() => {
    if (contextMode === 'without') return null
    const hasContext = form
      .getValues('contextStatements')
      .some((f) => f.value.trim().length > 0)
    if (!hasContext) {
      return 'Add context statements to use "With Context" or "Both" mode'
    }
    return null
  })()

  const reset = () => {
    mutation.reset()
    refineMutation.reset()
    setValidationError(null)
    setCurrentHooks(null)
    setJobSummary('')
    setRefinementRound(0)
    setSelectedHookIndex(null)
  }

  return {
    form,
    contextFields: contextFields.fields,
    addContextField,
    removeContextField,
    onSubmit,
    hooks:
      currentHooks && jobSummary
        ? { jobSummary, hooks: currentHooks }
        : null,
    isLoading: mutation.isPending,
    error: mutation.error?.message ?? null,
    validationError,
    reset,
    // Category & context mode
    categories,
    contextMode,
    contextWarning,
    toggleCategory,
    // Refinement
    refinementRound,
    maxRefinements: MAX_REFINEMENTS,
    selectedHookIndex,
    isRefining: refineMutation.isPending,
    canRefine: refinementRound < MAX_REFINEMENTS && !refineMutation.isPending,
    refineError: refineMutation.error?.message ?? null,
    onSelectHook: handleSelectHook,
  }
}
