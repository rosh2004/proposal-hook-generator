'use client'

import { useHookGenerator } from '@/features/hook-generator/hooks/use-hook-generator'
import { JobDescriptionForm } from '@/features/hook-generator/components/JobDescriptionForm'
import { HookResultsList } from '@/features/hook-generator/components/HookResultsList'
import { HookResultsSkeleton } from '@/features/hook-generator/components/HookResultsSkeleton'
import { useFavorites } from '@/features/favorites/hooks/use-favorites'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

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

  const { saveHook, removeHook, isHookSaved, savedHooks } = useFavorites()

  const experienceLevel = form.watch('experienceLevel')

  const handleSaveHook = (hook: Hook) => {
    if (!hooks) return

    const isSaved = isHookSaved(hook.content)
    if (isSaved) {
      // Find and remove the saved hook
      const savedHook = savedHooks.find((h) => h.content === hook.content)
      if (savedHook) {
        removeHook(savedHook.id)
      }
    } else {
      // Save the hook with current job summary
      saveHook(hook, hooks.jobSummary)
    }
  }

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
          onSaveHook={handleSaveHook}
          isHookSaved={isHookSaved}
        />
      )}
    </div>
  )
}
