import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import {
  generateHooksRequestSchema,
  type GenerateHooksRequest,
  type Hook,
} from '@/features/hook-generator/types/hook-generator'

// System prompt that defines Claude's behavior
const SYSTEM_PROMPT = `You are an expert Upwork freelancer who has won hundreds of contracts. You specialize in writing compelling proposal opening hooks -- the first 1-3 sentences of a proposal that grab the client's attention and make them want to read more.

You understand what makes Upwork clients click:
- Demonstrating you READ and UNDERSTOOD their specific job post (not generic)
- Showing relevant experience or insight immediately
- Making the client feel like you're the obvious choice
- Being confident without being arrogant
- Being specific, not vague

Adapt your tone to match the job: corporate jobs get professional tone, startups get energetic tone, creative jobs get personality, technical jobs get precision.

You will generate hooks in two sets:

SET A - "Without Context" (ALWAYS generate these 3):
Based purely on the job description. Use generic-safe language that doesn't fabricate specific experience claims. Focus on insight, understanding, and approach rather than "I've done X" claims.

SET B - "With Context" (ONLY generate if freelancer context is provided):
Incorporate the freelancer's experience level and specific context statements. These CAN make confident experience claims because they're backed by the provided context.

Each set has 3 hook styles:
1. Statement Hook - Confident opening statement. Without context: observation or approach statement. With context: "I" statement referencing specific experience.
2. Question Hook - A thought-provoking question that shows deep understanding of the client's problem. Makes them think "yes, exactly!"
3. Insight Hook - Opens by demonstrating domain knowledge or a specific observation about their project that shows careful thought.

RULES:
- Each hook MUST be 1-3 sentences only
- Each hook MUST reference SPECIFIC details from the job description
- NEVER use filler phrases like "I'd love to help" or "I'm excited about this opportunity"
- NEVER include pleasantries or greetings
- NEVER include a call-to-action or closing line
- Write in first person, conversational professional tone
- Each hook should stand completely on its own as a proposal opening

Return ONLY valid JSON in this exact format:
{
  "jobSummary": "One sentence summarizing what the job is about",
  "hooksWithoutContext": [
    { "style": "statement", "label": "Statement Hook", "content": "..." },
    { "style": "question", "label": "Question Hook", "content": "..." },
    { "style": "insight", "label": "Insight Hook", "content": "..." }
  ],
  "hooksWithContext": [
    { "style": "statement", "label": "Statement Hook", "content": "..." },
    { "style": "question", "label": "Question Hook", "content": "..." },
    { "style": "insight", "label": "Insight Hook", "content": "..." }
  ]
}

If no freelancer context is provided, set "hooksWithContext" to an empty array [].`

// Build user message from request
function buildUserMessage(request: GenerateHooksRequest): string {
  const { jobDescription, experienceLevel, contextStatements } = request

  // Filter out empty context statements
  const validContextStatements = contextStatements.filter((s) => s.trim().length > 0)
  const hasContext = validContextStatements.length > 0

  let message = `Here is the Upwork job posting:
---
${jobDescription}
---

Freelancer experience level: ${experienceLevel}

`

  if (hasContext) {
    message += `Freelancer context:\n${validContextStatements.map((s) => `- ${s}`).join('\n')}`
  } else {
    message += `No freelancer context provided. Only generate Set A (hooksWithoutContext). Set hooksWithContext to [].`
  }

  return message
}

// Anthropic response structure
interface ClaudeResponse {
  jobSummary: string
  hooksWithoutContext: Hook[]
  hooksWithContext: Hook[]
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Check for API key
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

    // Parse and validate request body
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

    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })

    // Build the user message
    const userMessage = buildUserMessage(validatedRequest)

    // Call Anthropic API
    let claudeResponse: Anthropic.Messages.Message
    try {
      claudeResponse = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        temperature: 0.8,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: userMessage,
          },
        ],
      })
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

    // Extract text content from Claude's response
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

    // Parse JSON response
    let parsedResponse: ClaudeResponse
    try {
      parsedResponse = JSON.parse(textContent.text) as ClaudeResponse
    } catch (error) {
      console.error('JSON parse error:', error)
      console.error('Claude response:', textContent.text)
      return NextResponse.json(
        {
          error: {
            code: 'EXTERNAL_SERVICE_ERROR',
            message: 'Failed to parse AI response. Please try again.',
          },
        },
        { status: 502 }
      )
    }

    // Validate response structure
    if (
      !parsedResponse.jobSummary ||
      !Array.isArray(parsedResponse.hooksWithoutContext) ||
      !Array.isArray(parsedResponse.hooksWithContext)
    ) {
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

    // Return successful response
    return NextResponse.json({
      data: {
        jobSummary: parsedResponse.jobSummary,
        hooksWithoutContext: parsedResponse.hooksWithoutContext,
        hooksWithContext: parsedResponse.hooksWithContext,
      },
    })
  } catch (error) {
    // Catch-all error handler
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
