'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { useClipboard } from '@/hooks/use-clipboard'
import { Heart } from 'lucide-react'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

interface HookResultCardProps {
  hook: Hook
  onSave?: () => void
  isSaved?: boolean
}

const HOOK_STYLE_COLORS = {
  statement: 'bg-blue-100 text-blue-800 border-blue-200',
  question: 'bg-purple-100 text-purple-800 border-purple-200',
  insight: 'bg-amber-100 text-amber-800 border-amber-200',
} as const

export function HookResultCard({ hook, onSave, isSaved = false }: HookResultCardProps) {
  const { copied, copy } = useClipboard()

  return (
    <Card>
      <CardHeader>
        <Badge className={HOOK_STYLE_COLORS[hook.style]} variant="outline">
          {hook.label}
        </Badge>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed">{hook.content}</p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {onSave && (
          <Button
            variant={isSaved ? 'default' : 'outline'}
            size="sm"
            onClick={onSave}
            aria-label={isSaved ? 'Unsave hook' : 'Save hook'}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => copy(hook.content)}>
          {copied ? 'Copied!' : 'Copy'}
        </Button>
      </CardFooter>
    </Card>
  )
}
