export interface SavedHook {
  id: string // crypto.randomUUID()
  content: string // the hook text
  style: string // 'statement' | 'question' | 'insight'
  jobSummary: string // what job it was generated for
  savedAt: string // ISO date string
}
