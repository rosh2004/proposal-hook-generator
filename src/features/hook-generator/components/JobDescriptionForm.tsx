import type { UseFormRegister, FieldArrayWithId } from 'react-hook-form'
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
import {
  EXPERIENCE_LEVELS,
  EXPERIENCE_LEVEL_LABELS,
  HOOK_CATEGORIES,
  HOOK_CATEGORY_LABELS,
  HOOK_CATEGORY_DESCRIPTIONS,
  CONTEXT_MODES,
  CONTEXT_MODE_LABELS,
  type HookCategory,
  type ContextMode,
} from '@/features/hook-generator/types/hook-generator'
import { Plus, X, Zap, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FormValues {
  jobDescription: string
  experienceLevel: 'beginner' | 'intermediate' | 'expert'
  contextStatements: { value: string }[]
  categories: HookCategory[]
  contextMode: ContextMode
}

interface JobDescriptionFormProps {
  register: UseFormRegister<FormValues>
  onSubmit: (e: React.FormEvent) => void
  isLoading: boolean
  contextFields: FieldArrayWithId<FormValues, 'contextStatements', 'id'>[]
  onAddContext: () => void
  onRemoveContext: (index: number) => void
  experienceLevel: string
  onExperienceLevelChange: (value: string) => void
  validationError: string | null
  apiError: string | null
  selectedCategories: HookCategory[]
  onToggleCategory: (category: HookCategory) => void
  contextMode: ContextMode
  onContextModeChange: (value: ContextMode) => void
  contextWarning: string | null
}

export function JobDescriptionForm({
  register,
  onSubmit,
  isLoading,
  contextFields,
  onAddContext,
  onRemoveContext,
  experienceLevel,
  onExperienceLevelChange,
  validationError,
  apiError,
  selectedCategories,
  onToggleCategory,
  contextMode,
  onContextModeChange,
  contextWarning,
}: JobDescriptionFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Job Description */}
      <div className="space-y-2.5">
        <label
          htmlFor="jobDescription"
          className="text-sm font-semibold tracking-wide uppercase text-muted-foreground"
        >
          Job Description
        </label>
        <Textarea
          id="jobDescription"
          {...register('jobDescription')}
          placeholder="Paste the Upwork job description here..."
          className="min-h-[180px] resize-y rounded-xl border-border/60 bg-card shadow-sm transition-shadow focus:shadow-md"
          disabled={isLoading}
        />
      </div>

      {/* Experience Level */}
      <div className="space-y-2.5">
        <label
          htmlFor="experienceLevel"
          className="text-sm font-semibold tracking-wide uppercase text-muted-foreground"
        >
          Experience Level
        </label>
        <Select
          value={experienceLevel}
          onValueChange={onExperienceLevelChange}
          disabled={isLoading}
        >
          <SelectTrigger
            id="experienceLevel"
            className="rounded-xl border-border/60 bg-card shadow-sm"
          >
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            {EXPERIENCE_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {EXPERIENCE_LEVEL_LABELS[level]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Hook Categories */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
          Hook Categories
          <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground/70">
            (pick exactly 3)
          </span>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {HOOK_CATEGORIES.map((cat) => {
            const isSelected = selectedCategories.includes(cat)
            const isDisabled = !isSelected && selectedCategories.length >= 3
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onToggleCategory(cat)}
                disabled={isLoading || isDisabled}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-left text-xs transition-all',
                  isSelected
                    ? 'border-primary/50 bg-primary/10 text-primary'
                    : isDisabled
                      ? 'cursor-not-allowed border-border/30 bg-muted/20 text-muted-foreground/40'
                      : 'border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-primary/80'
                )}
              >
                <span className="font-semibold">{HOOK_CATEGORY_LABELS[cat]}</span>
                <span className="mt-0.5 block text-[10px] opacity-70">
                  {HOOK_CATEGORY_DESCRIPTIONS[cat]}
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-muted-foreground/70">
          {selectedCategories.length}/3 selected
        </p>
      </div>

      {/* Context Mode */}
      <div className="space-y-2.5">
        <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
          Context Mode
        </label>
        <div className="flex gap-2">
          {CONTEXT_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onContextModeChange(mode)}
              disabled={isLoading}
              className={cn(
                'rounded-xl border px-4 py-2 text-sm font-medium transition-all',
                contextMode === mode
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : 'border-border/60 bg-card text-muted-foreground hover:border-primary/30'
              )}
            >
              {CONTEXT_MODE_LABELS[mode]}
            </button>
          ))}
        </div>
        {contextWarning && (
          <p className="flex items-center gap-1.5 text-xs text-amber-500">
            <AlertCircle className="h-3 w-3" />
            {contextWarning}
          </p>
        )}
      </div>

      {/* Context Quick Add */}
      {(contextMode === 'with' || contextMode === 'both') && (
        <div className="space-y-2.5">
          <label className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
            Context
            <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground/70">
              (optional)
            </span>
          </label>
          {contextFields.length === 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={onAddContext}
              disabled={isLoading}
              className="w-full justify-start gap-2 rounded-xl border-dashed border-border/60 text-muted-foreground hover:border-primary/40 hover:text-primary"
            >
              <Plus className="h-4 w-4" />
              Add your experience context
            </Button>
          ) : (
            <div className="space-y-2.5 rounded-xl border border-border/40 bg-card/50 p-4">
              <div className="space-y-2">
                {contextFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2">
                    <Input
                      {...register(`contextStatements.${index}.value`)}
                      placeholder="e.g., 5 years React/Next.js experience"
                      maxLength={100}
                      disabled={isLoading}
                      className="rounded-lg border-border/60 bg-card shadow-sm"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveContext(index)}
                      disabled={isLoading}
                      aria-label="Remove context"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              {contextFields.length < 5 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onAddContext}
                  disabled={isLoading}
                  className="gap-1.5 text-muted-foreground hover:text-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add another
                </Button>
              )}
            </div>
          )}
        </div>
      )}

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
