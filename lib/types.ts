export type TestType = 'unit' | 'integration' | 'edge' | 'security' | 'performance';
export type Language = 'javascript' | 'typescript' | 'python' | 'java' | 'go' | 'rust' | 'csharp';
export type Framework = string;
export type Priority = 'high' | 'medium' | 'low';
export type InputMode = 'code' | 'api' | 'requirements';

export interface TestCase {
  id: string;
  name: string;
  description: string;
  type: TestType;
  priority: Priority;
  code: string;
  assertions: string[];
  tags: string[];
  estimatedCoverage: number;
  isEdgeCase: boolean;
  scenario: string;
  expectedBehavior: string;
  setupCode?: string;
  teardownCode?: string;
}

export interface GenerationResult {
  testCases: TestCase[];
  summary: {
    total: number;
    byType: Record<TestType, number>;
    estimatedCoverage: number;
    criticalPaths: string[];
    suggestions: string[];
  };
  framework: string;
  language: string;
  generatedAt: string;
  analysisInsights: string[];
}

export interface GenerateRequest {
  input: string;
  inputMode: InputMode;
  language: Language;
  framework: string;
  testTypes: TestType[];
  includeEdgeCases: boolean;
  includeMocks: boolean;
  includeSetupTeardown: boolean;
  apiKey?: string;
}

export const LANGUAGE_FRAMEWORKS: Record<Language, string[]> = {
  javascript: ['Jest', 'Mocha', 'Vitest', 'Jasmine'],
  typescript: ['Jest', 'Vitest', 'Mocha', 'Playwright'],
  python: ['pytest', 'unittest', 'nose2'],
  java: ['JUnit 5', 'TestNG', 'Mockito'],
  go: ['testing', 'testify', 'ginkgo'],
  rust: ['cargo test', 'rstest'],
  csharp: ['xUnit', 'NUnit', 'MSTest'],
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  go: 'Go',
  rust: 'Rust',
  csharp: 'C#',
};

export const TEST_TYPE_LABELS: Record<TestType, string> = {
  unit: 'Unit Tests',
  integration: 'Integration Tests',
  edge: 'Edge Cases',
  security: 'Security Tests',
  performance: 'Performance Tests',
};

export const TEST_TYPE_DESCRIPTIONS: Record<TestType, string> = {
  unit: 'Test individual functions and methods in isolation',
  integration: 'Test how components work together',
  edge: 'Test boundary conditions and unusual inputs',
  security: 'Test for vulnerabilities and attack vectors',
  performance: 'Test response times and resource usage',
};
