import { NextRequest, NextResponse } from 'next/server';
import { GenerateRequest, GenerationResult } from '@/lib/types';
import { buildSystemPrompt, buildUserPrompt } from '@/lib/prompts';
import { generateFallbackTests } from '@/lib/fallback-generator';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequest = await req.json();

    // Validate request
    if (!body.input?.trim()) {
      return NextResponse.json({ error: 'Input is required' }, { status: 400 });
    }
    if (!body.testTypes?.length) {
      return NextResponse.json({ error: 'At least one test type is required' }, { status: 400 });
    }

    // Try OpenAI if API key provided
    const apiKey = body.apiKey || process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const result = await generateWithOpenAI(body, apiKey);
        return NextResponse.json(result);
      } catch (err) {
        console.error('OpenAI failed, falling back to local generator:', err);
        // Fall through to local generator
      }
    }

    // Use intelligent local generator
    const result = generateFallbackTests(body);
    return NextResponse.json(result);

  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate test cases. Please try again.' },
      { status: 500 }
    );
  }
}

async function generateWithOpenAI(req: GenerateRequest, apiKey: string): Promise<GenerationResult> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt(req) },
      ],
      temperature: 0.3,
      max_tokens: 4000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'OpenAI API error');
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) throw new Error('Empty response from OpenAI');

  const parsed = JSON.parse(content);

  return {
    testCases: parsed.testCases || [],
    summary: parsed.summary || { total: 0, byType: {}, estimatedCoverage: 0, criticalPaths: [], suggestions: [] },
    framework: req.framework,
    language: req.language,
    generatedAt: new Date().toISOString(),
    analysisInsights: parsed.analysisInsights || [],
  };
}
