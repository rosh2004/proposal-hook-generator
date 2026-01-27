import { Skeleton } from '@/components/ui/skeleton'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'

const SKELETON_ACCENTS = [
  'hook-accent-problem',
  'hook-accent-approach',
  'hook-accent-result',
]

export function HookResultsSkeleton() {
  return (
    <div className="animate-fade-in space-y-8">
      {/* Job Summary Skeleton */}
      <div className="rounded-xl border border-border/40 bg-card/50 px-5 py-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-2.5 h-4 w-3/4" />
      </div>

      {/* Section Header Skeleton */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-32" />
          <div className="section-divider flex-1" />
        </div>

        {/* Card Grid Skeleton */}
        <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
          {SKELETON_ACCENTS.map((accent, index) => (
            <Card
              key={index}
              className={`overflow-hidden border-l-3 ${accent}`}
            >
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-24 rounded-md" />
              </CardHeader>
              <CardContent className="space-y-2.5 pb-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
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
