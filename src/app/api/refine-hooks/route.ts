import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import {
  refineHooksRequestSchema,
  HOOK_CATEGORY_LABELS,
  type RefineHooksRequest,
  type HookCategory,
} from '@/features/hook-generator/types/hook-generator'

function buildRefinementPrompt(
  seedHook: RefineHooksRequest['seedHook'],
  variationCategories: HookCategory[],
  variationCount: number
): string {
  const categoryInstructions = variationCategories
    .slice(0, variationCount)
    .map((cat, i) => `${i + 1}. ${HOOK_CATEGORY_LABELS[cat]}`)
    .join('\n')

  const contextInstruction = seedHook.hasContext
    ? 'These hooks CAN reference freelancer experience (context was provided).'
    : 'These hooks must NOT reference personal experience (no context mode).'

  return `You refine Upwork proposal opening hooks. The user selected a hook they like and wants similar-but-different variations.

Selected hook:
---
"${seedHook.content}"
---

Generate exactly ${variationCount} NEW variations inspired by that hook. The variations should:
- Keep a similar tone, energy, and angle
- Be genuinely different — not just rephrased versions of the same words
- Target the same job posting
- ${contextInstruction}

Categories for variations:
${categoryInstructions}

RULES:
- Each hook MUST be 200-240 characters. Upwork preview cutoff. Fill the space.
- Reference SPECIFIC details from the job posting
- Not overconfident. Grounded and human-friendly.
- To the point. No filler, no greetings, no sign-offs.
- Sound like a real person.
- 1-2 sentences max.

Return ONLY valid JSON:
{
  "variations": [
${variationCategories.slice(0, variationCount).map((cat) => `    { "category": "${cat}", "label": "${HOOK_CATEGORY_LABELS[cat]}", "content": "...", "hasContext": ${seedHook.hasContext} }`).join(',\n')}
  ]
}`
}

function buildUserMessage(request: RefineHooksRequest): string {
  const { jobDescription, experienceLevel, contextStatements } = request
  const validContextStatements = contextStatements.filter((s) => s.trim().length > 0)

  let message = `Here is the Upwork job posting:\n---\n${jobDescription}\n---\n\nFreelancer experience level: ${experienceLevel}\n`

  if (validContextStatements.length > 0) {
    message += `\nFreelancer context:\n${validContextStatements.map((s) => `- ${s}`).join('\n')}`
  }

  return message
}

interface ClaudeRefineResponse {
  variations: Array<{
    category: string
    label: string
    content: string
    hasContext: boolean
  }>
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Anthropic API key is not configured',
          },
        },
        { status: 500 }
      )
    }

    const body = await request.json()
    let validatedRequest: RefineHooksRequest

    try {
      validatedRequest = refineHooksRequestSchema.parse(body)
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid request data',
              details: error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
              })),
            },
          },
          { status: 400 }
        )
      }
      throw error
    }

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const { seedHook, variationCategories, variationCount } = validatedRequest

    const systemPrompt = buildRefinementPrompt(seedHook, variationCategories, variationCount)
    const userMessage = buildUserMessage(validatedRequest)

    let parsedResponse: ClaudeRefineResponse
    try {
      const claudeResponse = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        temperature: 0.8,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      })

      const textContent = claudeResponse.content.find((block) => block.type === 'text')
      if (!textContent || textContent.type !== 'text') {
        return NextResponse.json(
          {
            error: {
              code: 'EXTERNAL_SERVICE_ERROR',
              message: 'Invalid response format from AI service',
            },
          },
          { status: 502 }
        )
      }

      let jsonText = textContent.text
      const jsonMatch = jsonText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        jsonText = jsonMatch[1]
      }

      parsedResponse = JSON.parse(jsonText) as ClaudeRefineResponse
    } catch (error) {
      console.error('Anthropic API / parse error:', error)
      return NextResponse.json(
        {
          error: {
            code: 'EXTERNAL_SERVICE_ERROR',
            message: 'Failed to refine hooks. Please try again.',
          },
        },
        { status: 502 }
      )
    }

    if (!Array.isArray(parsedResponse.variations)) {
      return NextResponse.json(
        {
          error: {
            code: 'EXTERNAL_SERVICE_ERROR',
            message: 'Invalid AI response structure',
          },
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      data: {
        variations: parsedResponse.variations.slice(0, variationCount),
      },
    })
  } catch (error) {
    console.error('Unexpected error in refine-hooks API:', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred. Please try again.',
        },
      },
      { status: 500 }
    )
  }
}
