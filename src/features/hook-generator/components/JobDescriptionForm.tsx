import type { UseFormRegister } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Zap, AlertCircle } from 'lucide-react'

interface JobDescriptionFormProps {
  register: UseFormRegister<{ jobDescription: string }>
  onSubmit: (e: React.FormEvent) => void
  isLoading: boolean
  validationError: string | null
  apiError: string | null
  charCount: number
}

export function JobDescriptionForm({
  register,
  onSubmit,
  isLoading,
  validationError,
  apiError,
  charCount,
}: JobDescriptionFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Job Description */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="jobDescription"
            className="text-sm font-semibold tracking-wide uppercase text-muted-foreground"
          >
            Job Description
          </label>
          <span className="text-xs text-muted-foreground">
            {charCount} characters
          </span>
        </div>
        <Textarea
          id="jobDescription"
          {...register('jobDescription')}
          placeholder="Paste the Upwork job description here..."
          className="min-h-[180px] resize-y rounded-xl border-border/60 bg-card shadow-sm transition-shadow focus:shadow-md"
          disabled={isLoading}
        />
      </div>

      {/* Error Display */}
      {(validationError || apiError) && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="space-y-1 text-sm text-destructive">
            {validationError && <p>{validationError}</p>}
            {apiError && <p>{apiError}</p>}
          </div>
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        size="lg"
        className="btn-generate w-full gap-2.5 rounded-xl text-base font-semibold"
      >
        <Zap className="h-4 w-4" />
        {isLoading ? 'Generating Hooks...' : 'Generate Hooks'}
      </Button>
    </form>
  )
}
