import { Skeleton } from '@/components/ui/skeleton'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'

export function HookResultsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="text-sm">
        <Skeleton className="h-4 w-3/4" />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Hooks</h2>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
              <CardFooter className="justify-end">
                <Skeleton className="h-9 w-16" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
