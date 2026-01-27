import { Button } from '@/components/ui/button'
import { HookResultCard } from '@/features/hook-generator/components/HookResultCard'
import { RefreshCw } from 'lucide-react'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

interface HookResultsListProps {
  jobSummary: string
  hooks: Hook[]
  onGenerateAgain: () => void
  onSaveHook?: (hook: Hook) => void
  isHookSaved?: (content: string) => boolean
  onSelectHook?: (index: number) => void
  selectedHookIndex?: number | null
  refinementRound?: number
  maxRefinements?: number
  isRefining?: boolean
}

export function HookResultsList({
  jobSummary,
  hooks,
  onGenerateAgain,
  onSaveHook,
  isHookSaved,
  onSelectHook,
  selectedHookIndex = null,
  refinementRound = 0,
  maxRefinements = 3,
  isRefining = false,
}: HookResultsListProps) {
  const canRefine = refinementRound < maxRefinements && !isRefining

  const withoutContext = hooks.filter((h) => !h.hasContext)
  const withContext = hooks.filter((h) => h.hasContext)
  const hasBothGroups = withoutContext.length > 0 && withContext.length > 0

  // Map filtered arrays back to flat-array indices for onSelectHook
  const getGlobalIndex = (hook: Hook): number => hooks.indexOf(hook)

  return (
    <div className="animate-fade-in space-y-8">
      {/* Job Summary */}
      <div className="animate-fade-in-up rounded-xl border border-border/40 bg-card/50 px-5 py-4">
        <p className="text-xs font-semibold tracking-wide uppercase text-muted-foreground/70">
          Analyzed Job
        </p>
        <p className="mt-1 text-sm italic leading-relaxed text-muted-foreground">
          {jobSummary}
        </p>
      </div>

      {/* Refinement Info */}
      {onSelectHook && refinementRound === 0 && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-center">
          <p className="text-xs text-primary">
            Click a hook to keep it and regenerate the others (up to {maxRefinements} times)
          </p>
        </div>
      )}

      {refinementRound > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-border/40 bg-card/50 px-4 py-2.5">
          <p className="text-xs text-muted-foreground">
            Refinement {refinementRound}/{maxRefinements}
          </p>
          {canRefine ? (
            <p className="text-xs text-primary">
              Click a hook to refine &mdash; {maxRefinements - refinementRound} left
            </p>
          ) : refinementRound >= maxRefinements ? (
            <p className="text-xs text-muted-foreground">
              Max refinements reached. Copy or save your favorite.
            </p>
          ) : null}
        </div>
      )}

      {/* Hooks Without Context */}
      {withoutContext.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-medium tracking-tight">
              {hasBothGroups ? 'Without Context' : 'Your Hooks'}
            </h2>
            <div className="section-divider flex-1" />
          </div>
          <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
            {withoutContext.map((hook, index) => {
              const globalIdx = getGlobalIndex(hook)
              return (
                <div
                  key={`${hook.category}-${index}-${refinementRound}`}
                  className={`animate-fade-in-up stagger-${index + 1}`}
                >
                  <HookResultCard
                    hook={hook}
                    onSave={onSaveHook ? () => onSaveHook(hook) : undefined}
                    isSaved={isHookSaved ? isHookSaved(hook.content) : false}
                    onClick={onSelectHook ? () => onSelectHook(globalIdx) : undefined}
                    isSelected={selectedHookIndex === globalIdx}
                    isRefining={isRefining}
                    isClickable={canRefine && !isRefining}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Hooks With Context */}
      {withContext.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl font-medium tracking-tight">
              {hasBothGroups ? 'With Your Context' : 'Your Hooks'}
            </h2>
            <div className="section-divider flex-1" />
          </div>
          <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
            {withContext.map((hook, index) => {
              const globalIdx = getGlobalIndex(hook)
              return (
                <div
                  key={`context-${hook.category}-${index}-${refinementRound}`}
                  className={`animate-fade-in-up stagger-${index + (hasBothGroups ? withoutContext.length + 1 : 1)}`}
                >
                  <HookResultCard
                    hook={hook}
                    onSave={onSaveHook ? () => onSaveHook(hook) : undefined}
                    isSaved={isHookSaved ? isHookSaved(hook.content) : false}
                    onClick={onSelectHook ? () => onSelectHook(globalIdx) : undefined}
                    isSelected={selectedHookIndex === globalIdx}
                    isRefining={isRefining}
                    isClickable={canRefine && !isRefining}
                  />
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Generate Again */}
      <div className="flex justify-center pt-2">
        <Button
          variant="outline"
          onClick={onGenerateAgain}
          className="gap-2 rounded-xl border-border/60 px-6"
        >
          <RefreshCw className="h-4 w-4" />
          Generate Again
        </Button>
      </div>
    </div>
  )
}
