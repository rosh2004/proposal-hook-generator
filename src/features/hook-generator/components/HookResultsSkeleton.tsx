import { Skeleton } from '@/components/ui/skeleton'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

const SKELETON_ACCENTS = [
  'hook-accent-problem',
  'hook-accent-approach',
  'hook-accent-result',
]

export function HookResultsSkeleton() {
  return (
    <div className="animate-fade-in space-y-5">
      {/* Job Summary Skeleton */}
      <div className="rounded-xl border border-border/40 bg-card/50 px-5 py-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-2.5 h-4 w-3/4" />
      </div>

      {/* Section Header Skeleton */}
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Generating hooks...</span>
          </div>
        </div>

        {/* Card Grid Skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKELETON_ACCENTS.map((accent, index) => (
            <Card
              key={index}
              className={`overflow-hidden border-l-3 ${accent} min-h-[180px] flex flex-col`}
            >
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-24 rounded-md" />
              </CardHeader>
              <CardContent className="flex-1 space-y-2.5 pb-4">
                <div className="relative">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-5/6" />
                  <Skeleton className="mt-2 h-4 w-4/5" />
                  {/* Shimmer overlay */}
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                </div>
              </CardContent>
              <CardFooter className="justify-end gap-1.5 border-t border-border/30 bg-muted/30 px-4 py-2.5">
                <Skeleton className="h-7 w-16 rounded-md" />
                <Skeleton className="h-7 w-16 rounded-md" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
