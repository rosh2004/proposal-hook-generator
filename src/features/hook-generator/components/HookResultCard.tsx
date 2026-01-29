'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useClipboard } from '@/hooks/use-clipboard'
import { Heart, Copy, Check } from 'lucide-react'
import type { Hook, HookCategory } from '@/features/hook-generator/types/hook-generator'
import { cn } from '@/lib/utils'

interface HookResultCardProps {
  hook: Hook
  onSave?: () => void
  isSaved?: boolean
  onClick?: () => void
  isSelected?: boolean
  isRefining?: boolean
  isClickable?: boolean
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

export function HookResultCard({
  hook,
  onSave,
  isSaved = false,
  onClick,
  isSelected = false,
  isRefining = false,
  isClickable = false,
}: HookResultCardProps) {
  const { copied, copy } = useClipboard()
  const showSkeleton = isRefining && !isSelected

  return (
    <Card
      className={cn(
        `card-hover quote-mark ${HOOK_ACCENT_CLASS[hook.category]} overflow-hidden min-h-[180px] flex flex-col`,
        isClickable && 'cursor-pointer',
        isSelected && 'card-selected',
        showSkeleton && 'opacity-50'
      )}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick?.()
              }
            }
          : undefined
      }
    >
      <CardContent className="flex-1 pt-6 pb-4">
        {showSkeleton ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : (
          <>
            {isSelected && (
              <Badge variant="default" className="text-xs mb-3">
                Selected
              </Badge>
            )}
            <p className="text-sm leading-relaxed">{hook.content}</p>
          </>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-1.5 border-t border-border/30 bg-muted/30 px-4 py-2.5">
        {onSave && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onSave()
            }}
            aria-label={isSaved ? 'Unsave hook' : 'Save hook'}
            className={`gap-1.5 text-xs ${
              isSaved
                ? 'text-pink-600 hover:text-pink-700'
                : 'text-muted-foreground hover:text-pink-600'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save'}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation()
            copy(hook.content)
          }}
          className={`gap-1.5 text-xs ${
            copied
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
