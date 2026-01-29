'use client'

import { Button } from '@/components/ui/button'
import { HookResultCard } from '@/features/hook-generator/components/HookResultCard'
import { HookHistoryRow } from '@/features/hook-generator/components/HookHistoryRow'
import { RefreshCw, ArrowRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

interface HookResultsListProps {
  phase: 'initial' | 'comparing'
  jobSummary: string
  // Initial phase
  initialHooks: Hook[] | null
  onSelectInitial: (index: number) => void
  // Comparing phase
  keptHook: Hook | null
  alternativeHook: Hook | null
  onSwap: () => void
  onRegenerate: () => void
  onDone: () => void
  isRegenerating: boolean
  // History
  history: Hook[]
  onRemoveFromHistory: (index: number) => void
  // Common
  onSaveHook: (hook: Hook) => void
  isHookSaved: (hook: Hook) => boolean
  onStartOver: () => void
}

export function HookResultsList({
  phase,
  jobSummary,
  initialHooks,
  onSelectInitial,
  keptHook,
  alternativeHook,
  onSwap,
  onRegenerate,
  onDone,
  isRegenerating,
  history,
  onRemoveFromHistory,
  onSaveHook,
  isHookSaved,
  onStartOver,
}: HookResultsListProps) {
  return (
    <div className="animate-fade-in space-y-5">
      {/* Job Summary */}
      <div className="animate-fade-in-up rounded-xl border border-border/40 bg-card/50 px-5 py-4">
        <p className="text-xs font-semibold tracking-wide uppercase text-muted-foreground/70">
          Analyzed Job
        </p>
        <p className="mt-1 text-sm italic leading-relaxed text-muted-foreground">
          {jobSummary}
        </p>
      </div>

      {/* Initial Phase: Choose Your Hook */}
      {phase === 'initial' && initialHooks && (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-2">
            <h2 className="font-display text-2xl font-medium tracking-tight">
              Choose Your Hook
            </h2>
            <p className="text-sm text-muted-foreground">
              Click a hook to keep it
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {initialHooks.map((hook, index) => (
              <div
                key={`initial-${hook.category}-${index}`}
                className={`animate-fade-in-up stagger-${Math.min(index + 1, 3)}`}
              >
                <HookResultCard
                  hook={hook}
                  onSave={() => onSaveHook(hook)}
                  isSaved={isHookSaved(hook)}
                  onClick={() => onSelectInitial(index)}
                  isSelected={false}
                  isRefining={false}
                  isClickable={true}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comparing Phase: Your Choice vs Alternative */}
      {phase === 'comparing' && keptHook && (
        <div className="space-y-4">
          {/* History Row */}
          {history.length > 0 && (
            <HookHistoryRow history={history} onRemove={onRemoveFromHistory} />
          )}

          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* LEFT: Your Choice */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-lg font-medium tracking-tight">
                  Your Choice
                </h2>
                <div className="section-divider flex-1" />
              </div>
              <div className="animate-fade-in-up">
                <HookResultCard
                  hook={keptHook}
                  onSave={() => onSaveHook(keptHook)}
                  isSaved={isHookSaved(keptHook)}
                  isSelected={true}
                  isRefining={false}
                  isClickable={false}
                />
              </div>
            </div>

            {/* RIGHT: Alternative */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-lg font-medium tracking-tight">
                  Alternative
                </h2>
                <div className="section-divider flex-1" />
              </div>
              {isRegenerating ? (
                <div className="animate-fade-in-up">
                  <div className="rounded-xl border border-border/40 bg-card p-6 space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                </div>
              ) : alternativeHook ? (
                <div className="animate-fade-in-up">
                  <HookResultCard
                    hook={alternativeHook}
                    onSave={() => onSaveHook(alternativeHook)}
                    isSaved={isHookSaved(alternativeHook)}
                    onClick={onSwap}
                    isSelected={false}
                    isRefining={false}
                    isClickable={true}
                  />
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    Click to swap with your choice
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button
              variant="default"
              onClick={onDone}
              className="gap-2 rounded-xl px-8 w-full sm:w-auto"
            >
              Use This Hook
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="gap-2 rounded-xl border-border/60 px-8 w-full sm:w-auto"
            >
              <RefreshCw className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`} />
              Try Another
            </Button>
          </div>
        </div>
      )}

      {/* Start Over Button */}
      <div className="flex justify-center pt-2">
        <Button
          variant="ghost"
          onClick={onStartOver}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" />
          Start Fresh
        </Button>
      </div>
    </div>
  )
}
