import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import {
  generateHooksRequestSchema,
  HOOK_CATEGORIES,
  HOOK_CATEGORY_LABELS,
  type AIModel,
  type GenerateHooksRequest,
  type Hook,
  type HookCategory,
} from '@/features/hook-generator/types/hook-generator'

/**
 * Randomly selects 3 unique categories from all available categories
 */
function selectRandomCategories(): HookCategory[] {
  const shuffled = [...HOOK_CATEGORIES].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

/**
 * Builds the system prompt for Claude with the selected categories
 */
function buildSystemPrompt(categories: HookCategory[]): string {
  const categoryList = categories
    .map((cat, i) => {
      const descriptions: Record<HookCategory, string> = {
        'problem-focused':
          "Problem-Focused — Name the client's specific pain point. Open with the challenge they described.",
        'approach-focused':
          "Approach-Focused — Show how you'd tackle the work. Mention a method or strategy without fabricating experience.",
        'result-focused':
          'Result-Focused — Hint at the concrete outcome. What will the client get? Be specific, not vague.',
        'question-based':
          'Question-Based — Ask a sharp, specific question that shows you deeply understand their problem.',
        observation:
          'Observation — Make an insightful observation about their project or situation that proves careful thought.',
        direct:
          'Direct — Get straight to the point. No preamble, no fluff. Say what matters in as few words as possible.',
        credibility:
          'Credibility — Lead with relevant experience or credentials that directly relate to their needs.',
        empathy:
          "Empathy — Show understanding of the client's situation, frustrations, or goals before offering solutions.",
        urgency:
          'Urgency — Acknowledge time-sensitivity or deadline pressure. Show you understand their timeline matters.',
        curiosity:
          'Curiosity — Express genuine interest in specific project details. Ask or wonder about something concrete.',
      }
      return `${i + 1}. ${descriptions[cat]}`
    })
    .join('\n')

  return `You write Upwork proposal opening hooks — the first 1-2 sentences a client sees before "read more".

TONE: Match the job. Corporate = polished. Startup = energetic. Creative = personality. Technical = precise. Read the posting and adapt.

TASK: Generate exactly 3 hooks. Do NOT claim personal experience. No "I have X years" or "I've built Y". Focus on the problem, the approach, or an observation.

Categories to use:
${categoryList}

RULES:
- Each hook MUST be 200-240 characters. This is the Upwork preview cutoff. Fill the space — don't write 100 chars, don't exceed 250.
- Each hook MUST reference SPECIFIC details from the job posting
- Be precise about THEIR problem — not generic enough to fit any job
- Not overconfident. No "I'm the perfect fit" energy. Grounded and real.
- Can be casual. Like a smart colleague, not a salesperson.
- To the point — every word earns its place
- Sound like a real person, not a template
- NEVER use: "I'd love to help", "I'm excited", "I noticed your posting", "Dear", "Hi there"
- NEVER use em dashes (—). Use commas, periods, or rewrite instead.
- NEVER include greetings, pleasantries, sign-offs, or calls-to-action
- First person, conversational tone
- 1-2 sentences max

CRITICAL: You MUST return ONLY valid JSON, nothing else. No explanations, no apologies, no preamble.
{
  "jobSummary": "One sentence summarizing what the job is about",
  "hooks": [
${categories.map((cat) => `    { "category": "${cat}", "label": "${HOOK_CATEGORY_LABELS[cat]}", "content": "..." }`).join(',\n')}
  ]
}

If the job description is unclear or unusual, still generate your best attempt. Never refuse — always return valid JSON.`
}

/**
 * Builds the user message with the job title and description
 */
function buildUserMessage(jobTitle: string, jobDescription: string): string {
  return `Here is the Upwork job posting:
---
Job Title: ${jobTitle}

${jobDescription}
---`
}

interface ClaudeHooksResponse {
  jobSummary: string
  hooks: Array<{
    category: string
    label: string
    content: string
  }>
}

/**
 * Calls Claude API to generate hooks
 */
async function callClaude(
  anthropic: Anthropic,
  systemPrompt: string,
  userMessage: string,
  model: AIModel
): Promise<ClaudeHooksResponse> {
  const claudeResponse = await anthropic.messages.create({
    model,
    max_tokens: 2048,
    temperature: 0.8,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  const textContent = claudeResponse.content.find((block) => block.type === 'text')
  if (!textContent || textContent.type !== 'text') {
    throw new Error('Invalid response format from AI service')
  }

  let jsonText = textContent.text.trim()
  const jsonMatch = jsonText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim()
  }

  // Check if response looks like JSON before parsing
  if (!jsonText.startsWith('{')) {
    console.error('Claude returned non-JSON response:', jsonText.slice(0, 200))
    throw new Error(
      `AI did not return valid JSON. Response started with: "${jsonText.slice(0, 50)}..."`
    )
  }

  let parsed: ClaudeHooksResponse
  try {
    parsed = JSON.parse(jsonText) as ClaudeHooksResponse
  } catch (parseError) {
    console.error('JSON parse error. Raw response:', jsonText.slice(0, 500))
    throw new Error('AI response was not valid JSON')
  }

  if (!parsed.jobSummary || !Array.isArray(parsed.hooks)) {
    throw new Error('Invalid AI response structure')
  }

  return parsed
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
    let validatedRequest: GenerateHooksRequest

    try {
      validatedRequest = generateHooksRequestSchema.parse(body)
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

    // Auto-select 3 random categories for variety
    const selectedCategories = selectRandomCategories()
    const systemPrompt = buildSystemPrompt(selectedCategories)
    const userMessage = buildUserMessage(validatedRequest.jobTitle, validatedRequest.jobDescription)

    let result: ClaudeHooksResponse

    try {
      result = await callClaude(anthropic, systemPrompt, userMessage, validatedRequest.model)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      console.error('Anthropic API error:', errorMessage)
      return NextResponse.json(
        {
          error: {
            code: 'EXTERNAL_SERVICE_ERROR',
            message:
              errorMessage.includes('AI did not return') || errorMessage.includes('not valid JSON')
                ? 'The AI returned an unexpected response. Try rephrasing or simplifying the job description.'
                : 'Failed to generate hooks. Please try again.',
          },
        },
        { status: 502 }
      )
    }

    // Map response to Hook type (no hasContext field)
    const hooks: Hook[] = result.hooks.slice(0, 3).map((h) => ({
      category: h.category as HookCategory,
      label: h.label,
      content: h.content,
    }))

    return NextResponse.json({
      data: {
        jobSummary: result.jobSummary,
        hooks,
      },
    })
  } catch (error) {
    console.error('Unexpected error in generate-hooks API:', error)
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
