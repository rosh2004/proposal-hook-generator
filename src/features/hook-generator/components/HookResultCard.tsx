import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import type { Hook } from '@/features/hook-generator/types/hook-generator'

interface HookResultCardProps {
  hook: Hook
}

const HOOK_STYLE_COLORS = {
  statement: 'bg-blue-100 text-blue-800 border-blue-200',
  question: 'bg-purple-100 text-purple-800 border-purple-200',
  insight: 'bg-amber-100 text-amber-800 border-amber-200',
} as const

export function HookResultCard({ hook }: HookResultCardProps) {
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
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm">
          Copy
        </Button>
      </CardFooter>
    </Card>
  )
}
