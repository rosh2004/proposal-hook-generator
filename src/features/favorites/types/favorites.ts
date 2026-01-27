export interface SavedHook {
  id: string // crypto.randomUUID()
  content: string // the hook text
  category: string // HookCategory value
  style?: string // legacy field for backwards compat
  jobSummary: string // what job it was generated for
  savedAt: string // ISO date string
}
