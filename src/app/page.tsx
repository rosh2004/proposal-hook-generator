import { HookGeneratorContainer } from '@/features/hook-generator/components/HookGeneratorContainer'
import { SavedHooksPopover } from '@/features/favorites/components/SavedHooksPopover'
import { Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* App Bar */}
      <header className="sticky top-0 z-50 h-14 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15">
              <Zap className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              Upwork Hook Generator
            </span>
          </div>
          <SavedHooksPopover />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-6">
          <HookGeneratorContainer />
        </div>
      </div>
    </main>
  )
}
