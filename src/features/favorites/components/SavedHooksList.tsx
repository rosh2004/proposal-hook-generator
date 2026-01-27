'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFavorites } from '@/features/favorites/hooks/use-favorites'
import { ChevronDown, ChevronUp, Trash2, Bookmark } from 'lucide-react'

const HOOK_CATEGORY_COLORS: Record<string, string> = {
  'problem-focused': 'bg-rose-50 text-rose-700 border-rose-200',
  'approach-focused': 'bg-blue-50 text-blue-700 border-blue-200',
  'result-focused': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'question-based': 'bg-violet-50 text-violet-700 border-violet-200',
  'observation': 'bg-amber-50 text-amber-700 border-amber-200',
  'direct': 'bg-slate-50 text-slate-700 border-slate-200',
  // Legacy style values
  'statement': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'question': 'bg-violet-50 text-violet-700 border-violet-200',
  'insight': 'bg-amber-50 text-amber-700 border-amber-200',
}

const HOOK_CATEGORY_DISPLAY: Record<string, string> = {
  'problem-focused': 'Problem-Focused',
  'approach-focused': 'Approach-Focused',
  'result-focused': 'Result-Focused',
  'question-based': 'Question-Based',
  'observation': 'Observation',
  'direct': 'Direct',
  // Legacy
  'statement': 'Statement',
  'question': 'Question',
  'insight': 'Insight',
}

const HOOK_ACCENT_CLASS: Record<string, string> = {
  'problem-focused': 'hook-accent-problem',
  'approach-focused': 'hook-accent-approach',
  'result-focused': 'hook-accent-result',
  'question-based': 'hook-accent-question',
  'observation': 'hook-accent-observation',
  'direct': 'hook-accent-direct',
  // Legacy
  'statement': 'hook-accent-result',
  'question': 'hook-accent-question',
  'insight': 'hook-accent-observation',
}

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return `${Math.floor(diffDays / 365)} years ago`
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

export function SavedHooksList() {
  const { savedHooks, removeHook } = useFavorites()
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="mt-10">
      <Card className="overflow-hidden border-border/50 shadow-sm">
        <CardHeader className="bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/8">
                <Bookmark className="h-4 w-4 text-primary" />
              </div>
              <CardTitle className="font-display text-lg font-medium tracking-tight">
                Saved Hooks
              </CardTitle>
              {savedHooks.length > 0 && (
                <Badge
                  variant="secondary"
                  className="rounded-full px-2.5 text-xs font-semibold"
                >
                  {savedHooks.length}
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              aria-label={isExpanded ? 'Collapse saved hooks' : 'Expand saved hooks'}
              className="text-muted-foreground"
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardHeader>

        {isExpanded && savedHooks.length === 0 && (
          <CardContent className="pb-6">
            <div className="rounded-xl border border-dashed border-border/50 bg-muted/30 px-6 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No saved hooks yet. Save hooks from generated results to build your collection.
              </p>
            </div>
          </CardContent>
        )}

        {isExpanded && savedHooks.length > 0 && (
          <CardContent className="pb-4">
            <div className="space-y-3">
              {savedHooks.map((hook) => {
                // Support both new `category` field and legacy `style` field
                const key = hook.category || hook.style || 'direct'
                return (
                  <div
                    key={hook.id}
                    className={`group rounded-lg border border-border/40 bg-card p-4 transition-colors hover:bg-muted/30 ${
                      HOOK_ACCENT_CLASS[key] || ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-center gap-2.5">
                          <Badge
                            className={HOOK_CATEGORY_COLORS[key] || ''}
                            variant="outline"
                          >
                            {HOOK_CATEGORY_DISPLAY[key] || key}
                          </Badge>
                          <span className="text-xs text-muted-foreground/70">
                            {formatRelativeTime(hook.savedAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">
                          {truncate(hook.content, 200)}
                        </p>
                        <p className="text-xs text-muted-foreground/60 italic">
                          {truncate(hook.jobSummary, 120)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHook(hook.id)}
                        aria-label="Delete saved hook"
                        className="shrink-0 text-muted-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
