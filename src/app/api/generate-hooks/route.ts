import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import {
  generateHooksRequestSchema,
  HOOK_CATEGORY_LABELS,
  type GenerateHooksRequest,
  type Hook,
  type HookCategory,
} from '@/features/hook-generator/types/hook-generator'

function buildWithoutContextPrompt(categories: HookCategory[], count: number): string {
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
        'observation':
          'Observation — Make an insightful observation about their project or situation that proves careful thought.',
        'direct':
          'Direct — Get straight to the point. No preamble, no fluff. Say what matters in as few words as possible.',
      }
      return `${i + 1}. ${descriptions[cat]}`
    })
    .join('\n')

  return `You write Upwork proposal opening hooks — the first 1-2 sentences a client sees before "read more".

TONE: Match the job. Corporate = polished. Startup = energetic. Creative = personality. Technical = precise. Read the posting and adapt.

TASK: Generate exactly ${count} hooks WITHOUT freelancer context. Do NOT claim personal experience. No "I have X years" or "I've built Y". Focus on the problem, the approach, or an observation.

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
- NEVER include greetings, pleasantries, sign-offs, or calls-to-action
- First person, conversational tone
- 1-2 sentences max

Return ONLY valid JSON:
{
  "jobSummary": "One sentence summarizing what the job is about",
  "hooks": [
${categories.slice(0, count).map((cat) => `    { "category": "${cat}", "label": "${HOOK_CATEGORY_LABELS[cat]}", "content": "...", "hasContext": false }`).join(',\n')}
  ]
}`
}

function buildWithContextPrompt(categories: HookCategory[], count: number): string {
  const categoryList = categories
    .map((cat, i) => {
      const descriptions: Record<HookCategory, string> = {
        'problem-focused':
          "Problem-Focused — Name their pain point while weaving in your relevant experience naturally.",
        'approach-focused':
          "Approach-Focused — Show how you'd tackle it, grounded in what you've actually done.",
        'result-focused':
          'Result-Focused — Hint at the outcome, backed by your real track record.',
        'question-based':
          'Question-Based — Ask a sharp question that reveals domain expertise from your background.',
        'observation':
          'Observation — Make an insightful observation rooted in your real experience.',
        'direct':
          'Direct — Get to the point with confidence backed by your context.',
      }
      return `${i + 1}. ${descriptions[cat]}`
    })
    .join('\n')

  return `You write Upwork proposal opening hooks — the first 1-2 sentences a client sees before "read more".

TONE: Match the job. Corporate = polished. Startup = energetic. Creative = personality. Technical = precise.

TASK: Generate exactly ${count} hooks WITH freelancer context. You'll receive their experience level and context statements. Use them to make grounded, specific claims. "I" statements are fine when backed by the provided context.

Categories to use:
${categoryList}

RULES:
- Each hook MUST be 200-240 characters. This is the Upwork preview cutoff. Fill the space — don't write 100 chars, don't exceed 250.
- Each hook MUST reference SPECIFIC details from the job posting
- Incorporate context naturally — don't just staple credentials onto a generic hook
- Be precise about THEIR problem — not generic enough to fit any job
- Not overconfident. Confident but grounded. You've done the work, you don't need to oversell.
- To the point — every word earns its place
- Sound like a real person, not a template
- NEVER use: "I'd love to help", "I'm excited", "I noticed your posting", "Dear", "Hi there"
- NEVER include greetings, pleasantries, sign-offs, or calls-to-action
- First person, conversational tone
- 1-2 sentences max

Return ONLY valid JSON:
{
  "jobSummary": "One sentence summarizing what the job is about",
  "hooks": [
${categories.slice(0, count).map((cat) => `    { "category": "${cat}", "label": "${HOOK_CATEGORY_LABELS[cat]}", "content": "...", "hasContext": true }`).join(',\n')}
  ]
}`
}

function buildUserMessage(request: GenerateHooksRequest): string {
  const { jobDescription, experienceLevel, contextStatements } = request
  const validContextStatements = contextStatements.filter((s) => s.trim().length > 0)

  let message = `Here is the Upwork job posting:\n---\n${jobDescription}\n---\n\nFreelancer experience level: ${experienceLevel}\n`

  if (validContextStatements.length > 0) {
    message += `\nFreelancer context:\n${validContextStatements.map((s) => `- ${s}`).join('\n')}`
  }

  return message
}

interface ClaudeHooksResponse {
  jobSummary: string
  hooks: Array<{
    category: string
    label: string
    content: string
    hasContext: boolean
  }>
}

async function callClaude(
  anthropic: Anthropic,
  systemPrompt: string,
  userMessage: string
): Promise<ClaudeHooksResponse> {
  const claudeResponse = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    temperature: 0.8,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  const textContent = claudeResponse.content.find((block) => block.type === 'text')
  if (!textContent || textContent.type !== 'text') {
    throw new Error('Invalid response format from AI service')
  }

  let jsonText = textContent.text
  const jsonMatch = jsonText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
  if (jsonMatch) {
    jsonText = jsonMatch[1]
  }

  const parsed = JSON.parse(jsonText) as ClaudeHooksResponse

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
    const userMessage = buildUserMessage(validatedRequest)
    const { contextMode, categories } = validatedRequest

    let allHooks: Hook[] = []
    let jobSummary = ''

    try {
      if (contextMode === 'both') {
        // Two parallel calls: 2 without-context + 2 with-context
        const [withoutRes, withRes] = await Promise.all([
          callClaude(
            anthropic,
            buildWithoutContextPrompt(categories, 2),
            userMessage
          ),
          callClaude(
            anthropic,
            buildWithContextPrompt(categories, 2),
            userMessage
          ),
        ])

        jobSummary = withoutRes.jobSummary
        allHooks = [
          ...withoutRes.hooks.slice(0, 2).map((h) => ({ ...h, hasContext: false }) as Hook),
          ...withRes.hooks.slice(0, 2).map((h) => ({ ...h, hasContext: true }) as Hook),
        ]
      } else if (contextMode === 'with') {
        const res = await callClaude(
          anthropic,
          buildWithContextPrompt(categories, 3),
          userMessage
        )
        jobSummary = res.jobSummary
        allHooks = res.hooks.slice(0, 3).map((h) => ({ ...h, hasContext: true }) as Hook)
      } else {
        // 'without' (default)
        const res = await callClaude(
          anthropic,
          buildWithoutContextPrompt(categories, 3),
          userMessage
        )
        jobSummary = res.jobSummary
        allHooks = res.hooks.slice(0, 3).map((h) => ({ ...h, hasContext: false }) as Hook)
      }
    } catch (error) {
      console.error('Anthropic API error:', error)
      return NextResponse.json(
        {
          error: {
            code: 'EXTERNAL_SERVICE_ERROR',
            message: 'Failed to generate hooks. Please try again.',
          },
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      data: {
        jobSummary,
        hooks: allHooks,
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
