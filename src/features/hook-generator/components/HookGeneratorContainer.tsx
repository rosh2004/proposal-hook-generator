'use client'

import { useHookGenerator } from '@/features/hook-generator/hooks/use-hook-generator'
import { JobDescriptionForm } from '@/features/hook-generator/components/JobDescriptionForm'
import { HookResultsList } from '@/features/hook-generator/components/HookResultsList'
import { HookResultsSkeleton } from '@/features/hook-generator/components/HookResultsSkeleton'

export function HookGeneratorContainer() {
  const {
    form,
    contextFields,
    addContextField,
    removeContextField,
    onSubmit,
    hooks,
    isLoading,
    error,
    validationError,
    reset,
  } = useHookGenerator()

  const experienceLevel = form.watch('experienceLevel')

  return (
    <div className="space-y-8">
      <JobDescriptionForm
        register={form.register}
        onSubmit={onSubmit}
        isLoading={isLoading}
        contextFields={contextFields}
        onAddContext={addContextField}
        onRemoveContext={removeContextField}
        experienceLevel={experienceLevel}
        onExperienceLevelChange={(value) =>
          form.setValue('experienceLevel', value as 'beginner' | 'intermediate' | 'expert')
        }
        validationError={validationError}
        apiError={error}
      />

      {isLoading && <HookResultsSkeleton />}

      {!isLoading && hooks && (
        <HookResultsList
          jobSummary={hooks.jobSummary}
          hooksWithoutContext={hooks.hooksWithoutContext}
          hooksWithContext={hooks.hooksWithContext}
          onGenerateAgain={reset}
        />
      )}
    </div>
  )
}
