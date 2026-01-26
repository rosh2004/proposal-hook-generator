import { HookGeneratorContainer } from '@/features/hook-generator/components/HookGeneratorContainer'
import { SavedHooksList } from '@/features/favorites/components/SavedHooksList'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Upwork Proposal Hook Generator
          </h1>
          <p className="mt-2 text-muted-foreground">
            Paste a job description, get attention-grabbing opening hooks for
            your proposal.
          </p>
        </header>

        <HookGeneratorContainer />

        <SavedHooksList />
      </div>
    </main>
  )
}
