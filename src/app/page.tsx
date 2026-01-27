import { HookGeneratorContainer } from '@/features/hook-generator/components/HookGeneratorContainer'
import { SavedHooksList } from '@/features/favorites/components/SavedHooksList'
import { Sparkles } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* ── Hero Section ─────────────────────────────────── */}
      <section className="hero-glow border-b border-border/40">
        <div className="mx-auto max-w-3xl px-6 pb-10 pt-16 sm:pt-20">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <span className="text-sm font-semibold tracking-widest uppercase text-primary">
              Hook Generator
            </span>
          </div>

          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl sm:leading-[1.15]">
            Win More Projects with{' '}
            <span className="font-display italic text-primary">
              Hooks That Get Clients Reading
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Paste a job description and get attention-grabbing opening lines
            crafted to make your proposal stand out from 50+ applicants.
          </p>
        </div>
      </section>

      {/* ── Workspace Section ────────────────────────────── */}
      <section className="relative z-10 mx-auto max-w-3xl px-6 py-10">
        <HookGeneratorContainer />
        <SavedHooksList />
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-border/40">
        <div className="mx-auto max-w-3xl px-6 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Built for freelancers who write proposals that win.
          </p>
        </div>
      </footer>
    </main>
  )
}
