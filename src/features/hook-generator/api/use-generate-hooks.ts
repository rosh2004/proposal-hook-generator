import { useMutation } from '@tanstack/react-query'
import { generateHooksResponseSchema } from '@/features/hook-generator/types/hook-generator'
import type {
  GenerateHooksRequest,
  GenerateHooksResponse,
} from '@/features/hook-generator/types/hook-generator'

async function generateHooks(
  data: GenerateHooksRequest,
): Promise<GenerateHooksResponse> {
  const response = await fetch('/api/generate-hooks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    const message =
      errorBody?.error?.message ?? 'Failed to generate hooks. Please try again.'
    throw new Error(message)
  }

  const json: unknown = await response.json()
  return generateHooksResponseSchema.parse(json)
}

export function useGenerateHooks() {
  return useMutation({
    mutationFn: generateHooks,
  })
}
