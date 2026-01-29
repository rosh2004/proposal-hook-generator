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
    onSubmit,
    phase,
    jobSummary,
    initialHooks,
    keptHook,
    alternativeHook,
    history,
    onSelectInitial,
    onSwap,
    onRegenerate,
    onRemoveFromHistory,
    onStartOver,
    isGenerating,
    isRefining,
    generateError,
    validationError,
  } = useHookGenerator()

  const { saveHook, removeHook, isHookSaved: isContentSaved, savedHooks } = useFavorites()

  const charCount = form.watch('jobDescription')?.length ?? 0
  const model = form.watch('model')

  const handleSaveHook = (hook: Hook) => {
    if (phase === 'form') return

    const isSaved = isContentSaved(hook.content)
    if (isSaved) {
      const savedHook = savedHooks.find((h) => h.content === hook.content)
      if (savedHook) {
        removeHook(savedHook.id)
      }
    } else {
      saveHook(hook, jobSummary)
    }
  }

  const isHookSaved = (hook: Hook): boolean => isContentSaved(hook.content)

  // Stub for onDone - TODO: implement later
  const handleDone = () => {
    // Placeholder - will be implemented when we add "done" functionality
    console.log('Done with hook selection')
  }

  return (
    <div className="space-y-6">
      {/* Form Section */}
      {phase === 'form' && (
        <div className="animate-fade-in-up">
          <JobDescriptionForm
            register={form.register}
            onSubmit={onSubmit}
            isLoading={isGenerating}
            validationError={validationError}
            apiError={generateError}
            charCount={charCount}
            model={model}
            onModelChange={(newModel) => form.setValue('model', newModel)}
          />
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <>
          <div className="section-divider" />
          <HookResultsSkeleton />
        </>
      )}

      {/* Results Section */}
      {(phase === 'initial' || phase === 'comparing') && (
        <>
          <div className="section-divider" />
          <HookResultsList
            phase={phase}
            jobSummary={jobSummary}
            initialHooks={initialHooks}
            onSelectInitial={onSelectInitial}
            keptHook={keptHook}
            alternativeHook={alternativeHook}
            onSwap={onSwap}
            onRegenerate={onRegenerate}
            onDone={handleDone}
            isRegenerating={isRefining}
            history={history}
            onRemoveFromHistory={onRemoveFromHistory}
            onSaveHook={handleSaveHook}
            isHookSaved={isHookSaved}
            onStartOver={onStartOver}
          />
        </>
      )}
    </div>
  )
}
