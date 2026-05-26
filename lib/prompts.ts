import { GenerateRequest, TestType } from './types';

export function buildSystemPrompt(): string {
  return `You are TestGen AI, an expert software testing engineer with deep knowledge of testing best practices, design patterns, and security vulnerabilities. You generate comprehensive, production-ready test cases that are:

1. ACCURATE: Tests that actually validate the correct behavior
2. COMPLETE: Cover happy paths, error paths, edge cases, and boundary conditions
3. REALISTIC: Use realistic test data, not just "foo" and "bar"
4. MAINTAINABLE: Clean, well-structured code following testing best practices
5. INSIGHTFUL: Include comments explaining WHY each test matters

You understand:
- OWASP Top 10 security vulnerabilities
- Performance testing patterns (load, stress, spike)
- Mocking and stubbing strategies
- Test isolation principles
- Code coverage optimization

Always respond with valid JSON only. No markdown, no explanation outside the JSON.`;
}

export function buildUserPrompt(req: GenerateRequest): string {
  const testTypeInstructions = req.testTypes.map(t => {
    const instructions: Record<TestType, string> = {
      unit: 'Generate unit tests that test each function/method in complete isolation with mocked dependencies',
      integration: 'Generate integration tests that verify how components interact with each other and external services',
      edge: 'Generate edge case tests for: null/undefined inputs, empty collections, max/min values, special characters, concurrent access, type coercion',
      security: 'Generate security tests for: SQL injection, XSS, authentication bypass, authorization flaws, input validation, rate limiting',
      performance: 'Generate performance tests that measure response times, memory usage, and behavior under load',
    };
    return instructions[t];
  }).join('\n');

  const inputContext = {
    code: 'source code',
    api: 'API specification/endpoint definition',
    requirements: 'product requirements/user stories',
  }[req.inputMode];

  return `Analyze this ${inputContext} and generate comprehensive test cases.

INPUT:
\`\`\`
${req.input}
\`\`\`

CONFIGURATION:
- Language: ${req.language}
- Framework: ${req.framework}
- Include edge cases: ${req.includeEdgeCases}
- Include mocks/stubs: ${req.includeMocks}
- Include setup/teardown: ${req.includeSetupTeardown}

TEST TYPES TO GENERATE:
${testTypeInstructions}

Generate between 8-15 test cases. Make them realistic and production-quality.

Respond with ONLY this JSON structure:
{
  "testCases": [
    {
      "id": "tc_001",
      "name": "descriptive test name",
      "description": "what this test validates and why it matters",
      "type": "unit|integration|edge|security|performance",
      "priority": "high|medium|low",
      "code": "complete runnable test code in ${req.language} using ${req.framework}",
      "assertions": ["list of what is being asserted"],
      "tags": ["relevant", "tags"],
      "estimatedCoverage": 85,
      "isEdgeCase": false,
      "scenario": "Given/When/Then scenario description",
      "expectedBehavior": "what should happen",
      "setupCode": "optional setup code",
      "teardownCode": "optional teardown code"
    }
  ],
  "summary": {
    "total": 10,
    "byType": {"unit": 5, "integration": 2, "edge": 2, "security": 1, "performance": 0},
    "estimatedCoverage": 87,
    "criticalPaths": ["list of critical code paths covered"],
    "suggestions": ["actionable suggestions to improve test coverage"]
  },
  "analysisInsights": [
    "Key insight about the code/API/requirements",
    "Potential risk or vulnerability found",
    "Recommendation for better testability"
  ]
}`;
}
