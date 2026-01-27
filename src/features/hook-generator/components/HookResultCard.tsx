'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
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

const HOOK_CATEGORY_COLORS: Record<HookCategory, string> = {
  'problem-focused': 'bg-rose-50 text-rose-700 border-rose-200',
  'approach-focused': 'bg-blue-50 text-blue-700 border-blue-200',
  'result-focused': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'question-based': 'bg-violet-50 text-violet-700 border-violet-200',
  'observation': 'bg-amber-50 text-amber-700 border-amber-200',
  'direct': 'bg-slate-50 text-slate-700 border-slate-200',
}

const HOOK_ACCENT_CLASS: Record<HookCategory, string> = {
  'problem-focused': 'hook-accent-problem',
  'approach-focused': 'hook-accent-approach',
  'result-focused': 'hook-accent-result',
  'question-based': 'hook-accent-question',
  'observation': 'hook-accent-observation',
  'direct': 'hook-accent-direct',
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
        `card-hover quote-mark ${HOOK_ACCENT_CLASS[hook.category]} overflow-hidden`,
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
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Badge className={HOOK_CATEGORY_COLORS[hook.category]} variant="outline">
            {hook.label}
          </Badge>
          {isSelected && (
            <Badge variant="default" className="text-xs">
              Selected
            </Badge>
          )}
          {hook.hasContext && (
            <Badge variant="outline" className="text-xs border-primary/30 text-primary/70">
              With Context
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        {showSkeleton ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : (
          <p className="text-sm leading-relaxed">{hook.content}</p>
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
