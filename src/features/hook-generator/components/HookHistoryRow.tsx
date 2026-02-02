'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Hook, HookCategory } from '@/features/hook-generator/types/hook-generator'
import { cn } from '@/lib/utils'

interface HookHistoryRowProps {
  history: Hook[]
  onRemove: (index: number) => void
}

const HOOK_ACCENT_CLASS: Record<HookCategory, string> = {
  'problem-focused': 'hook-accent-problem',
  'approach-focused': 'hook-accent-approach',
  'result-focused': 'hook-accent-result',
  'question-based': 'hook-accent-question',
  'observation': 'hook-accent-observation',
  'direct': 'hook-accent-direct',
  'credibility': 'hook-accent-credibility',
  'empathy': 'hook-accent-empathy',
  'urgency': 'hook-accent-urgency',
  'curiosity': 'hook-accent-curiosity',
}

const MAX_CONTENT_LENGTH = 80

function truncateContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) return content
  return content.slice(0, maxLength).trim() + '...'
}

export function HookHistoryRow({ history, onRemove }: HookHistoryRowProps) {
  if (history.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {history.map((hook, index) => (
        <div
          key={index}
          className={cn(
            'group relative flex items-start gap-2 rounded-md border border-border/50 bg-card/40 px-3 py-2 text-xs transition-all hover:border-border',
            HOOK_ACCENT_CLASS[hook.category]
          )}
        >
          <p className="flex-1 leading-relaxed text-muted-foreground">
            {truncateContent(hook.content, MAX_CONTENT_LENGTH)}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(index)}
            aria-label="Remove from history"
            className="h-4 w-4 shrink-0 p-0 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  )
}
