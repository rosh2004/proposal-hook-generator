'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { useFavorites } from '@/features/favorites/hooks/use-favorites'
import { useClipboard } from '@/hooks/use-clipboard'
import { Bookmark, Trash2, Copy, Check } from 'lucide-react'

const HOOK_CATEGORY_DISPLAY: Record<string, string> = {
  'problem-focused': 'Problem',
  'approach-focused': 'Approach',
  'result-focused': 'Result',
  'question-based': 'Question',
  'observation': 'Observation',
  'direct': 'Direct',
  'credibility': 'Credibility',
  'empathy': 'Empathy',
  'urgency': 'Urgency',
  'curiosity': 'Curiosity',
  // Legacy
  'statement': 'Statement',
  'question': 'Question',
  'insight': 'Insight',
}

export function SavedHooksPopover() {
  const { savedHooks, removeHook } = useFavorites()
  const { copied, copy } = useClipboard()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Bookmark className="h-4 w-4" />
          {savedHooks.length > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {savedHooks.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-hidden p-0">
        <DialogHeader className="border-b border-border/40 px-6 py-4">
          <DialogTitle className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-primary" />
            Saved Hooks
            {savedHooks.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {savedHooks.length}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto">
          {savedHooks.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-muted-foreground/30" />
              <p className="mt-3 text-sm text-muted-foreground">
                No saved hooks yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                Save hooks from generated results to build your collection
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {savedHooks.map((hook) => {
                const key = hook.category || hook.style || 'direct'
                return (
                  <div key={hook.id} className="group px-6 py-4">
                    <p className="text-sm leading-relaxed">{hook.content}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {HOOK_CATEGORY_DISPLAY[key] || key}
                      </Badge>
                      <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 gap-1.5 px-2 text-xs"
                          onClick={() => copy(hook.content)}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 text-primary" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copy
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 gap-1.5 px-2 text-xs hover:text-destructive"
                          onClick={() => removeHook(hook.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
