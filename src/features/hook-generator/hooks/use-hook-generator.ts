import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import {
  generateHooksRequestSchema,
  type Hook,
} from '@/features/hook-generator/types/hook-generator'
import { useGenerateHooks } from '@/features/hook-generator/api/use-generate-hooks'
import { useRefineHooks } from '@/features/hook-generator/api/use-refine-hooks'

type FlowPhase = 'form' | 'initial' | 'comparing'

interface FormValues {
  jobDescription: string
}

export function useHookGenerator() {
  const [validationError, setValidationError] = useState<string | null>(null)
  const [phase, setPhase] = useState<FlowPhase>('form')
  const [jobSummary, setJobSummary] = useState<string>('')
  const [initialHooks, setInitialHooks] = useState<Hook[] | null>(null)
  const [keptHook, setKeptHook] = useState<Hook | null>(null)
  const [alternativeHook, setAlternativeHook] = useState<Hook | null>(null)

  const form = useForm<FormValues>({
    defaultValues: {
      jobDescription: '',
    },
  })

  const generateMutation = useGenerateHooks()
  const refineMutation = useRefineHooks()

  // Sync initial generation results into local state
  useEffect(() => {
    if (generateMutation.data?.data) {
      setInitialHooks(generateMutation.data.data.hooks)
      setJobSummary(generateMutation.data.data.jobSummary)
      setPhase('initial')
    }
  }, [generateMutation.data])

  // Handle initial form submission
  const onSubmit = form.handleSubmit((data) => {
    setValidationError(null)

    const result = generateHooksRequestSchema.safeParse({
      jobDescription: data.jobDescription,
    })

    if (!result.success) {
      const firstIssue = result.error.issues[0]
      setValidationError(firstIssue?.message ?? 'Validation failed')
      return
    }

    // Reset all state for new generation
    setPhase('form')
    setInitialHooks(null)
    setKeptHook(null)
    setAlternativeHook(null)
    setJobSummary('')
    refineMutation.reset()

    generateMutation.mutate(result.data)
  })

  // User selects one of the 3 initial hooks
  const handleSelectInitial = useCallback(
    (index: number) => {
      if (!initialHooks || refineMutation.isPending) return

      const selected = initialHooks[index]
      if (!selected) return

      setKeptHook(selected)
      setPhase('comparing')

      // Immediately trigger refinement to get first alternative
      const jobDesc = form.getValues('jobDescription')
      refineMutation.mutate(
        {
          jobDescription: jobDesc,
          keptHook: {
            category: selected.category,
            content: selected.content,
          },
        },
        {
          onSuccess: (data) => {
            const variations = data.data.variations
            if (variations.length > 0) {
              setAlternativeHook(variations[0] ?? null)
            }
          },
        }
      )
    },
    [initialHooks, refineMutation, form]
  )

  // User clicks the alternative to swap it with kept hook
  const handleSwap = useCallback(() => {
    if (!alternativeHook || !keptHook || refineMutation.isPending) return

    // Alternative becomes the new kept hook
    setKeptHook(alternativeHook)

    // Generate new alternative based on the newly kept hook
    const jobDesc = form.getValues('jobDescription')
    refineMutation.mutate(
      {
        jobDescription: jobDesc,
        keptHook: {
          category: alternativeHook.category,
          content: alternativeHook.content,
        },
      },
      {
        onSuccess: (data) => {
          const variations = data.data.variations
          if (variations.length > 0) {
            setAlternativeHook(variations[0] ?? null)
          }
        },
      }
    )
  }, [alternativeHook, keptHook, refineMutation, form])

  // User regenerates a new alternative without swapping
  const handleRegenerate = useCallback(() => {
    if (!keptHook || refineMutation.isPending) return

    const jobDesc = form.getValues('jobDescription')
    refineMutation.mutate(
      {
        jobDescription: jobDesc,
        keptHook: {
          category: keptHook.category,
          content: keptHook.content,
        },
      },
      {
        onSuccess: (data) => {
          const variations = data.data.variations
          if (variations.length > 0) {
            setAlternativeHook(variations[0] ?? null)
          }
        },
      }
    )
  }, [keptHook, refineMutation, form])

  // Reset everything and go back to form
  const handleStartOver = useCallback(() => {
    setPhase('form')
    setInitialHooks(null)
    setKeptHook(null)
    setAlternativeHook(null)
    setJobSummary('')
    setValidationError(null)
    generateMutation.reset()
    refineMutation.reset()
    form.reset()
  }, [generateMutation, refineMutation, form])

  return {
    // Form
    form,
    onSubmit,
    validationError,

    // Phase and state
    phase,
    jobSummary,
    initialHooks,
    keptHook,
    alternativeHook,

    // Loading and error states
    isGenerating: generateMutation.isPending,
    isRefining: refineMutation.isPending,
    generateError: generateMutation.error?.message ?? null,
    refineError: refineMutation.error?.message ?? null,

    // Handlers
    onSelectInitial: handleSelectInitial,
    onSwap: handleSwap,
    onRegenerate: handleRegenerate,
    onStartOver: handleStartOver,
  }
}
