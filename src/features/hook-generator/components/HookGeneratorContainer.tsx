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
    categories,
    contextMode,
    contextWarning,
    toggleCategory,
    refinementRound,
    maxRefinements,
    selectedHookIndex,
    isRefining,
    refineError,
    onSelectHook,
  } = useHookGenerator()

  const { saveHook, removeHook, isHookSaved, savedHooks } = useFavorites()

  const experienceLevel = form.watch('experienceLevel')

  const handleSaveHook = (hook: Hook) => {
    if (!hooks) return

    const isSaved = isHookSaved(hook.content)
    if (isSaved) {
      const savedHook = savedHooks.find((h) => h.content === hook.content)
      if (savedHook) {
        removeHook(savedHook.id)
      }
    } else {
      saveHook(hook, hooks.jobSummary)
    }
  }

  return (
    <div className="space-y-10">
      {/* Form Section */}
      <div className="animate-fade-in-up">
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
          apiError={error || refineError}
          selectedCategories={categories}
          onToggleCategory={toggleCategory}
          contextMode={contextMode}
          onContextModeChange={(value) => form.setValue('contextMode', value)}
          contextWarning={contextWarning}
        />
      </div>

      {/* Results Section */}
      {isLoading && (
        <div className="section-divider" />
      )}

      {isLoading && <HookResultsSkeleton />}

      {!isLoading && hooks && (
        <>
          <div className="section-divider" />
          <HookResultsList
            jobSummary={hooks.jobSummary}
            hooks={hooks.hooks}
            onGenerateAgain={reset}
            onSaveHook={handleSaveHook}
            isHookSaved={isHookSaved}
            onSelectHook={onSelectHook}
            selectedHookIndex={selectedHookIndex}
            refinementRound={refinementRound}
            maxRefinements={maxRefinements}
            isRefining={isRefining}
          />
        </>
      )}
    </div>
  )
}
