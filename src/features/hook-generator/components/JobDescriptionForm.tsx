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
} from '@/features/hook-generator/types/hook-generator'

interface FormValues {
  jobDescription: string
  experienceLevel: 'beginner' | 'intermediate' | 'expert'
  contextStatements: { value: string }[]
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
}: JobDescriptionFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="jobDescription" className="text-sm font-medium">
          Job Description
        </label>
        <Textarea
          id="jobDescription"
          {...register('jobDescription')}
          placeholder="Paste the Upwork job description here..."
          className="min-h-[150px]"
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="experienceLevel" className="text-sm font-medium">
          Your Experience Level
        </label>
        <Select
          value={experienceLevel}
          onValueChange={onExperienceLevelChange}
          disabled={isLoading}
        >
          <SelectTrigger id="experienceLevel">
            <SelectValue placeholder="Select experience level" />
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

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">
            Context Statements (Optional)
          </label>
          {contextFields.length === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddContext}
              disabled={isLoading}
            >
              Add Context
            </Button>
          )}
        </div>

        {contextFields.length > 0 && (
          <div className="space-y-2">
            {contextFields.map((field, index) => (
              <div key={field.id} className="flex gap-2">
                <Input
                  {...register(`contextStatements.${index}.value`)}
                  placeholder="e.g., 5 years React/Next.js"
                  maxLength={100}
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => onRemoveContext(index)}
                  disabled={isLoading}
                  aria-label="Remove context"
                >
                  &times;
                </Button>
              </div>
            ))}
            {contextFields.length < 5 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onAddContext}
                disabled={isLoading}
              >
                Add Another
              </Button>
            )}
          </div>
        )}
      </div>

      {(validationError || apiError) && (
        <div className="text-sm text-red-600 space-y-1">
          {validationError && <p>{validationError}</p>}
          {apiError && <p>{apiError}</p>}
        </div>
      )}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Generating...' : 'Generate Hooks'}
      </Button>
    </form>
  )
}
