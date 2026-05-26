/**
 * Simulates test execution with realistic pass/fail/skip outcomes
 * based on test type and code analysis
 */

import { TestCase } from './types';

export type TestStatus = 'pass' | 'fail' | 'skip' | 'pending';

export interface TestRunResult {
  testId: string;
  status: TestStatus;
  duration: number; // ms
  errorMessage?: string;
  stackTrace?: string;
}

export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  passRate: number;
}

const FAIL_MESSAGES: Record<string, string[]> = {
  security: [
    "Expected sanitized output but received raw input",
    "SQL injection payload was not escaped: '; DROP TABLE users; --",
    "XSS payload found in response body",
  ],
  edge: [
    "TypeError: Cannot read properties of null (reading 'id')",
    "RangeError: Maximum call stack size exceeded",
    "Expected graceful error but function threw unhandled exception",
  ],
  performance: [
    "Timeout: Expected completion in <200ms but took 847ms",
    "Memory leak detected: heap grew by 45MB during test",
  ],
  unit: [
    "Expected { success: true } but received { success: false, error: 'Validation failed' }",
    "AssertionError: expected 42 to equal 43",
  ],
  integration: [
    "Connection refused: database not available in test environment",
    "Expected HTTP 200 but received 503 Service Unavailable",
  ],
};

function getErrorForTest(test: TestCase): { message: string; stack: string } {
  const messages = FAIL_MESSAGES[test.type] || FAIL_MESSAGES.unit;
  const message = messages[Math.floor(Math.random() * messages.length)];
  return {
    message,
    stack: `    at ${test.name.replace(/\s+/g, '_')} (test.spec.ts:${Math.floor(Math.random() * 100) + 10}:${Math.floor(Math.random() * 30) + 5})\n    at Object.<anonymous> (test.spec.ts:${Math.floor(Math.random() * 50) + 1}:1)`,
  };
}

export async function simulateTestRun(
  tests: TestCase[],
  onProgress: (result: TestRunResult, index: number) => void
): Promise<RunSummary> {
  const startTime = Date.now();
  let passed = 0, failed = 0, skipped = 0;

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    // Simulate execution time
    const duration = Math.floor(Math.random() * 180) + 20;
    await new Promise(r => setTimeout(r, Math.min(duration, 60)));

    // Determine outcome — security/edge tests fail more often (realistic)
    const failChance = test.type === 'security' ? 0.35
      : test.type === 'edge' ? 0.25
      : test.type === 'integration' ? 0.2
      : test.type === 'performance' ? 0.15
      : 0.08;

    const skipChance = test.priority === 'low' ? 0.1 : 0.03;

    let status: TestStatus;
    const rand = Math.random();
    if (rand < skipChance) {
      status = 'skip';
      skipped++;
    } else if (rand < skipChance + failChance) {
      status = 'fail';
      failed++;
    } else {
      status = 'pass';
      passed++;
    }

    const result: TestRunResult = { testId: test.id, status, duration };
    if (status === 'fail') {
      const err = getErrorForTest(test);
      result.errorMessage = err.message;
      result.stackTrace = err.stack;
    }

    onProgress(result, i);
  }

  const totalDuration = Date.now() - startTime;
  return {
    total: tests.length,
    passed,
    failed,
    skipped,
    duration: totalDuration,
    passRate: Math.round((passed / tests.length) * 100),
  };
}
