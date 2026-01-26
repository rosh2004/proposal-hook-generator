'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFavorites } from '@/features/favorites/hooks/use-favorites'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'

const HOOK_STYLE_COLORS = {
  statement: 'bg-blue-100 text-blue-800 border-blue-200',
  question: 'bg-purple-100 text-purple-800 border-purple-200',
  insight: 'bg-amber-100 text-amber-800 border-amber-200',
} as const

const HOOK_STYLE_LABELS = {
  statement: 'Statement',
  question: 'Question',
  insight: 'Insight',
} as const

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
    <Card className="mt-8">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle>Saved Hooks</CardTitle>
            {savedHooks.length > 0 && (
              <Badge variant="secondary">{savedHooks.length}</Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? 'Collapse saved hooks' : 'Expand saved hooks'}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
        {isExpanded && savedHooks.length === 0 && (
          <CardDescription>
            No saved hooks yet. Save hooks from generated results to see them here.
          </CardDescription>
        )}
      </CardHeader>

      {isExpanded && savedHooks.length > 0 && (
        <CardContent>
          <div className="space-y-3">
            {savedHooks.map((hook) => (
              <Card key={hook.id} className="border-muted">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              HOOK_STYLE_COLORS[
                                hook.style as keyof typeof HOOK_STYLE_COLORS
                              ]
                            }
                            variant="outline"
                          >
                            {
                              HOOK_STYLE_LABELS[
                                hook.style as keyof typeof HOOK_STYLE_LABELS
                              ]
                            }
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(hook.savedAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">
                          {truncate(hook.content, 150)}
                        </p>
                        <p className="text-xs text-muted-foreground italic">
                          Job: {truncate(hook.jobSummary, 100)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHook(hook.id)}
                        aria-label="Delete saved hook"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
