import type { UseFormRegister } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Zap, AlertCircle } from 'lucide-react'
import {
  AI_MODELS,
  AI_MODEL_LABELS,
  AI_MODEL_PRICES,
  type AIModel,
} from '@/features/hook-generator/types/hook-generator'

interface JobDescriptionFormProps {
  register: UseFormRegister<{
    jobTitle: string
    jobDescription: string
    model: AIModel
  }>
  onSubmit: (e: React.FormEvent) => void
  isLoading: boolean
  validationError: string | null
  apiError: string | null
  charCount: number
  model: AIModel
  onModelChange: (model: AIModel) => void
}

export function JobDescriptionForm({
  register,
  onSubmit,
  isLoading,
  validationError,
  apiError,
  charCount,
  model,
  onModelChange,
}: JobDescriptionFormProps) {
  const tokenEstimate = Math.ceil(charCount / 4)
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Job Title */}
      <div className="space-y-2.5">
        <label
          htmlFor="jobTitle"
          className="text-sm font-semibold tracking-wide uppercase text-muted-foreground"
        >
          Job Title
        </label>
        <Input
          id="jobTitle"
          {...register('jobTitle')}
          placeholder="e.g. Senior React Developer for SaaS Platform"
          className="rounded-xl border-border/60 bg-card shadow-sm transition-shadow focus:shadow-md"
          disabled={isLoading}
        />
      </div>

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
          className="min-h-[140px] resize-y rounded-xl border-border/60 bg-card shadow-sm transition-shadow focus:shadow-md"
          disabled={isLoading}
        />
      </div>

      {/* Model Selection and Token Estimate */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2.5">
          <label
            htmlFor="model"
            className="text-sm font-semibold tracking-wide uppercase text-muted-foreground"
          >
            AI Model
          </label>
          <Select value={model} onValueChange={onModelChange} disabled={isLoading}>
            <SelectTrigger className="rounded-xl border-border/60 bg-card shadow-sm transition-shadow focus:shadow-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AI_MODELS.map((modelOption) => (
                <SelectItem key={modelOption} value={modelOption}>
                  <div className="flex items-center justify-between gap-3">
                    <span>{AI_MODEL_LABELS[modelOption]}</span>
                    <span className="text-xs text-muted-foreground">
                      {AI_MODEL_PRICES[modelOption].input}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2.5">
          <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
            Token Estimate
          </label>
          <div className="flex h-9 items-center rounded-xl border border-border/60 bg-card px-3 py-2 text-sm shadow-sm">
            ~{tokenEstimate} tokens
          </div>
        </div>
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
