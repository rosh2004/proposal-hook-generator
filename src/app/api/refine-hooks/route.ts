import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import {
  refineHooksRequestSchema,
  HOOK_CATEGORY_LABELS,
  type RefineHooksRequest,
} from '@/features/hook-generator/types/hook-generator'

function buildRefinementPrompt(
  keptHook: RefineHooksRequest['keptHook'],
  history: RefineHooksRequest['history']
): string {
  let historySection = ''
  if (history && history.length > 0) {
    const historyList = history
      .map((h, i) => `${i + 1}. [${HOOK_CATEGORY_LABELS[h.category]}] "${h.content}"`)
      .join('\n')

    historySection = `
The user has previously selected these hooks (in order of selection):
${historyList}

This history shows their preferences. Generate a hook that aligns with the patterns they've been choosing - similar tone, specificity level, and approach style. Do NOT repeat these hooks.
`
  }

  return `You generate Upwork proposal opening hooks. The user has kept a hook they like and wants ONE similar alternative.

Hook the user kept:
"${keptHook.content}"
Category: ${HOOK_CATEGORY_LABELS[keptHook.category]}
${historySection}
Generate exactly 1 NEW hook that is SIMILAR in tone, energy, and approach to the kept hook above, but with fresh wording and slight variation.

The new hook should:
- Match the style and feel of the kept hook
- Be genuinely different — not just a rephrased version
- Use the same category: ${HOOK_CATEGORY_LABELS[keptHook.category]}
- Target the same job posting

RULES:
- The hook MUST be 200-240 characters. Upwork preview cutoff. Fill the space.
- Reference SPECIFIC details from the job posting
- Not overconfident. Grounded and human-friendly.
- To the point. No filler, no greetings, no sign-offs.
- Sound like a real person.
- NEVER use em dashes (—). Use commas, periods, or rewrite instead.
- 1-2 sentences max.

Return ONLY valid JSON:
{
  "variations": [
    { "category": "${keptHook.category}", "label": "${HOOK_CATEGORY_LABELS[keptHook.category]}", "content": "..." }
  ]
}`
}

function buildUserMessage(jobTitle: string, jobDescription: string): string {
  return `Here is the Upwork job posting:
---
Job Title: ${jobTitle}

${jobDescription}
---`
}

interface ClaudeRefineResponse {
  variations: Array<{
    category: string
    label: string
    content: string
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
    const { jobTitle, jobDescription, model, keptHook, history } = validatedRequest

    const systemPrompt = buildRefinementPrompt(keptHook, history)
    const userMessage = buildUserMessage(jobTitle, jobDescription)

    let parsedResponse: ClaudeRefineResponse
    try {
      const claudeResponse = await anthropic.messages.create({
        model,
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

    if (!Array.isArray(parsedResponse.variations) || parsedResponse.variations.length === 0) {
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
        variations: parsedResponse.variations.slice(0, 1),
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
