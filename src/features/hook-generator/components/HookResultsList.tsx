import { Button } from '@/components/ui/button'
import { HookResultCard } from '@/features/hook-generator/components/HookResultCard'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

interface HookResultsListProps {
  jobSummary: string
  hooksWithoutContext: Hook[]
  hooksWithContext: Hook[]
  onGenerateAgain: () => void
  onSaveHook?: (hook: Hook) => void
  isHookSaved?: (content: string) => boolean
}

export function HookResultsList({
  jobSummary,
  hooksWithoutContext,
  hooksWithContext,
  onGenerateAgain,
  onSaveHook,
  isHookSaved,
}: HookResultsListProps) {
  return (
    <div className="space-y-6">
      <div className="text-sm text-muted-foreground">
        <p className="italic">{jobSummary}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Hooks</h2>
        <div className="space-y-3">
          {hooksWithoutContext.map((hook, index) => (
            <HookResultCard
              key={`${hook.style}-${index}`}
              hook={hook}
              onSave={onSaveHook ? () => onSaveHook(hook) : undefined}
              isSaved={isHookSaved ? isHookSaved(hook.content) : false}
            />
          ))}
        </div>
      </div>

      {hooksWithContext.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Hooks with Your Context</h2>
          <div className="space-y-3">
            {hooksWithContext.map((hook, index) => (
              <HookResultCard
                key={`context-${hook.style}-${index}`}
                hook={hook}
                onSave={onSaveHook ? () => onSaveHook(hook) : undefined}
                isSaved={isHookSaved ? isHookSaved(hook.content) : false}
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-center pt-4">
        <Button variant="outline" onClick={onGenerateAgain}>
          Generate Again
        </Button>
      </div>
    </div>
  )
}
