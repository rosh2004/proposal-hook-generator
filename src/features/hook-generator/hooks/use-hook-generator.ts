import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { generateHooksRequestSchema } from '@/features/hook-generator/types/hook-generator'
import { useGenerateHooks } from '@/features/hook-generator/api/use-generate-hooks'

interface FormValues {
  jobDescription: string
  experienceLevel: 'beginner' | 'intermediate' | 'expert'
  contextStatements: { value: string }[]
}

export function useHookGenerator() {
  const [validationError, setValidationError] = useState<string | null>(null)

  const form = useForm<FormValues>({
    defaultValues: {
      jobDescription: '',
      experienceLevel: 'intermediate',
      contextStatements: [],
    },
  })

  const contextFields = useFieldArray({
    control: form.control,
    name: 'contextStatements',
  })

  const mutation = useGenerateHooks()

  const onSubmit = form.handleSubmit((data) => {
    setValidationError(null)

    const contextStrings = data.contextStatements
      .map((field) => field.value)
      .filter((s) => s.trim().length > 0)

    const request = {
      jobDescription: data.jobDescription,
      experienceLevel: data.experienceLevel,
      contextStatements: contextStrings,
    }

    const result = generateHooksRequestSchema.safeParse(request)
    if (!result.success) {
      const firstIssue = result.error.issues[0]
      setValidationError(firstIssue?.message ?? 'Validation failed')
      return
    }

    mutation.mutate(result.data)
  })

  const addContextField = () => {
    if (contextFields.fields.length < 5) {
      contextFields.append({ value: '' })
    }
  }

  const removeContextField = (index: number) => {
    contextFields.remove(index)
  }

  return {
    form,
    contextFields: contextFields.fields,
    addContextField,
    removeContextField,
    onSubmit,
    hooks: mutation.data?.data ?? null,
    isLoading: mutation.isPending,
    error: mutation.error?.message ?? null,
    validationError,
    reset: () => {
      mutation.reset()
      setValidationError(null)
    },
  }
}
