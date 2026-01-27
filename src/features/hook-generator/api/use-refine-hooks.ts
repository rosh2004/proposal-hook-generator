import { useMutation } from '@tanstack/react-query'
import { refineHooksResponseSchema } from '@/features/hook-generator/types/hook-generator'
import type {
  RefineHooksRequest,
  RefineHooksResponse,
} from '@/features/hook-generator/types/hook-generator'

async function refineHooks(
  data: RefineHooksRequest,
): Promise<RefineHooksResponse> {
  const response = await fetch('/api/refine-hooks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null)
    const message =
      errorBody?.error?.message ?? 'Failed to refine hooks. Please try again.'
    throw new Error(message)
  }

  const json: unknown = await response.json()
  return refineHooksResponseSchema.parse(json)
}

export function useRefineHooks() {
  return useMutation({
    mutationFn: refineHooks,
  })
}
