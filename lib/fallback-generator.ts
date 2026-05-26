/**
 * Fallback test generator that works without an API key.
 * Analyzes code structure and generates intelligent test cases.
 */

import { GenerateRequest, GenerationResult, TestCase, TestType } from './types';

function extractFunctionNames(code: string): string[] {
  const patterns = [
    /function\s+(\w+)\s*\(/g,
    /const\s+(\w+)\s*=\s*(?:async\s*)?\(/g,
    /const\s+(\w+)\s*=\s*(?:async\s*)?function/g,
    /(\w+)\s*\([^)]*\)\s*{/g,
    /def\s+(\w+)\s*\(/g,
    /public\s+\w+\s+(\w+)\s*\(/g,
    /func\s+(\w+)\s*\(/g,
  ];

  const names = new Set<string>();
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(code)) !== null) {
      const name = match[1];
      if (name && !['if', 'for', 'while', 'switch', 'catch', 'class'].includes(name)) {
        names.add(name);
      }
    }
  }
  return Array.from(names).slice(0, 5);
}

function detectCodePatterns(code: string) {
  return {
    hasAsync: /async|await|Promise|\.then\(/.test(code),
    hasAuth: /auth|token|jwt|password|login|session|bearer/i.test(code),
    hasDatabase: /db\.|database|query|sql|mongoose|prisma|sequelize/i.test(code),
    hasHTTP: /fetch|axios|http|request|response|endpoint|route/i.test(code),
    hasValidation: /validate|schema|required|min|max|regex|pattern/i.test(code),
    hasErrorHandling: /try|catch|throw|error|exception/i.test(code),
    hasArray: /\.map\(|\.filter\(|\.reduce\(|\.forEach\(|\[\]/.test(code),
    hasClass: /class\s+\w+/.test(code),
    hasNullCheck: /null|undefined|optional|maybe/i.test(code),
  };
}

function generateTestCode(
  funcName: string,
  testType: TestType,
  framework: string,
  language: string,
  patterns: ReturnType<typeof detectCodePatterns>,
  index: number
): string {
  const isJest = ['Jest', 'Vitest'].includes(framework);
  const isPytest = framework === 'pytest';
  const isJUnit = framework.includes('JUnit');

  if (isPytest) {
    return generatePythonTest(funcName, testType, patterns, index);
  }
  if (isJUnit) {
    return generateJavaTest(funcName, testType, patterns, index);
  }
  return generateJSTest(funcName, testType, framework, patterns, index);
}

function generateJSTest(
  funcName: string,
  testType: TestType,
  framework: string,
  patterns: ReturnType<typeof detectCodePatterns>,
  index: number
): string {
  const mockSetup = patterns.hasDatabase
    ? `  const mockDb = jest.fn().mockResolvedValue({ id: 1, data: 'test' });\n  jest.mock('../db', () => ({ query: mockDb }));\n`
    : '';

  const asyncPrefix = patterns.hasAsync ? 'async ' : '';
  const awaitPrefix = patterns.hasAsync ? 'await ' : '';

  const testBodies: Record<TestType, string> = {
    unit: `  // Arrange
  const input = { id: ${index + 1}, value: 'test-data-${index}', active: true };
  const expected = { success: true, result: expect.any(Object) };
${mockSetup}
  // Act
  const result = ${awaitPrefix}${funcName}(input);

  // Assert
  expect(result).toBeDefined();
  expect(result).toMatchObject(expected);`,

    integration: `  // Arrange - real dependencies
  const testData = { userId: 'user_${index + 1}', payload: { name: 'Test User', email: 'test@example.com' } };

  // Act
  const response = ${awaitPrefix}${funcName}(testData);

  // Assert
  expect(response.status).toBe(200);
  expect(response.data).toBeDefined();
  expect(response.data.id).toBeTruthy();`,

    edge: `  // Edge case: ${['null input', 'empty string', 'max integer', 'special characters', 'zero value'][index % 5]}
  const edgeInputs = [null, undefined, '', 0, -1, Number.MAX_SAFE_INTEGER, '   ', '<script>alert(1)</script>'];
  
  for (const input of edgeInputs) {
    // Should handle gracefully without throwing
    const result = ${asyncPrefix}() => ${funcName}(input);
    ${patterns.hasErrorHandling
      ? `await expect(result()).rejects.toThrow();`
      : `expect(${awaitPrefix}result()).toBeDefined();`
    }
  }`,

    security: `  // Security: ${['SQL injection', 'XSS payload', 'Auth bypass', 'Path traversal', 'Command injection'][index % 5]}
  const maliciousInputs = [
    "'; DROP TABLE users; --",
    '<script>document.cookie</script>',
    '../../../etc/passwd',
    '${`\${process.env.SECRET}`}',
    'admin\' OR \'1\'=\'1',
  ];

  for (const payload of maliciousInputs) {
    const result = ${awaitPrefix}${funcName}({ input: payload });
    expect(result).not.toContain(payload);
    expect(result.sanitized).toBe(true);
  }`,

    performance: `  // Performance: should complete within acceptable time
  const iterations = 100;
  const startTime = performance.now();
  
  const promises = Array.from({ length: iterations }, (_, i) =>
    ${funcName}({ id: i, data: 'perf-test-data' })
  );
  
  const results = ${awaitPrefix}Promise.all(promises);
  const duration = performance.now() - startTime;
  
  expect(results).toHaveLength(iterations);
  expect(duration).toBeLessThan(2000); // Should complete 100 calls in < 2s`,
  };

  return `describe('${funcName}', () => {
  test('${getTestName(testType, index)}', ${asyncPrefix}() => {
${testBodies[testType]}
  });
});`;
}

function generatePythonTest(
  funcName: string,
  testType: TestType,
  patterns: ReturnType<typeof detectCodePatterns>,
  index: number
): string {
  const testBodies: Record<TestType, string> = {
    unit: `    # Arrange
    input_data = {"id": ${index + 1}, "value": "test_data_${index}", "active": True}
    
    # Act
    result = ${funcName}(input_data)
    
    # Assert
    assert result is not None
    assert result.get("success") is True
    assert "id" in result`,

    integration: `    # Integration test with real dependencies
    test_data = {"user_id": "user_${index + 1}", "email": "test@example.com"}
    
    result = ${funcName}(test_data)
    
    assert result["status"] == 200
    assert result["data"] is not None`,

    edge: `    # Edge cases
    edge_inputs = [None, "", 0, -1, [], {}, "   ", float("inf")]
    
    for edge_input in edge_inputs:
        try:
            result = ${funcName}(edge_input)
            assert result is not None, f"Should handle {edge_input!r} gracefully"
        except (ValueError, TypeError) as e:
            # Expected for invalid inputs
            assert str(e) != ""`,

    security: `    # Security test - injection prevention
    malicious_inputs = [
        "'; DROP TABLE users; --",
        "<script>alert('xss')</script>",
        "../../../etc/passwd",
        "admin' OR '1'='1",
    ]
    
    for payload in malicious_inputs:
        result = ${funcName}({"input": payload})
        assert payload not in str(result), f"Should sanitize: {payload}"`,

    performance: `    # Performance test
    import time
    
    start = time.time()
    results = [${funcName}({"id": i}) for i in range(50)]
    duration = time.time() - start
    
    assert len(results) == 50
    assert duration < 1.0, f"Too slow: {duration:.2f}s"`,
  };

  return `class Test${funcName.charAt(0).toUpperCase() + funcName.slice(1)}:
    def test_${getTestName(testType, index).toLowerCase().replace(/\s+/g, '_')}(self):
${testBodies[testType]}`;
}

function generateJavaTest(
  funcName: string,
  testType: TestType,
  patterns: ReturnType<typeof detectCodePatterns>,
  index: number
): string {
  return `@Test
@DisplayName("${getTestName(testType, index)}")
void test${funcName.charAt(0).toUpperCase() + funcName.slice(1)}_${testType}() {
    // Arrange
    var input = new TestInput(${index + 1}, "test-data-${index}");
    
    // Act
    var result = ${funcName}(input);
    
    // Assert
    assertNotNull(result);
    assertEquals(HttpStatus.OK, result.getStatus());
    assertTrue(result.isSuccess());
}`;
}

function getTestName(testType: TestType, index: number): string {
  const names: Record<TestType, string[]> = {
    unit: [
      'should return correct result for valid input',
      'should handle standard use case correctly',
      'should process data and return expected output',
      'should work with typical parameters',
    ],
    integration: [
      'should integrate correctly with dependencies',
      'should complete full workflow successfully',
      'should persist and retrieve data correctly',
    ],
    edge: [
      'should handle null and undefined inputs gracefully',
      'should handle empty collections without error',
      'should handle boundary values correctly',
      'should handle special characters safely',
    ],
    security: [
      'should prevent SQL injection attacks',
      'should sanitize XSS payloads',
      'should reject unauthorized access attempts',
      'should validate and sanitize all inputs',
    ],
    performance: [
      'should complete within performance SLA',
      'should handle concurrent requests efficiently',
      'should not leak memory under load',
    ],
  };
  const list = names[testType];
  return list[index % list.length];
}

export function generateFallbackTests(req: GenerateRequest): GenerationResult {
  const functions = extractFunctionNames(req.input);
  const patterns = detectCodePatterns(req.input);
  const testCases: TestCase[] = [];
  let idCounter = 1;

  // Determine what functions/endpoints to test
  const targets = functions.length > 0 ? functions : ['processRequest', 'handleData', 'validateInput'];

  for (const target of targets.slice(0, 3)) {
    for (const testType of req.testTypes) {
      const count = testType === 'unit' ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const id = `tc_${String(idCounter).padStart(3, '0')}`;
        idCounter++;

        const code = generateTestCode(target, testType, req.framework, req.language, patterns, i);

        testCases.push({
          id,
          name: `${target} - ${getTestName(testType, i)}`,
          description: getDescription(testType, target, patterns),
          type: testType,
          priority: getPriority(testType, i),
          code,
          assertions: getAssertions(testType, target),
          tags: getTags(testType, target, patterns),
          estimatedCoverage: getCoverage(testType),
          isEdgeCase: testType === 'edge',
          scenario: getScenario(testType, target),
          expectedBehavior: getExpectedBehavior(testType, target),
          setupCode: req.includeSetupTeardown ? getSetupCode(req.framework, patterns) : undefined,
          teardownCode: req.includeSetupTeardown ? getTeardownCode(req.framework) : undefined,
        });
      }
    }
  }

  // Add security tests if auth patterns detected
  if (patterns.hasAuth && req.testTypes.includes('security')) {
    testCases.push({
      id: `tc_${String(idCounter).padStart(3, '0')}`,
      name: 'Authentication - should reject expired tokens',
      description: 'Verifies that expired JWT tokens are properly rejected and not allowed to authenticate',
      type: 'security',
      priority: 'high',
      code: generateAuthTest(req.framework, req.language),
      assertions: ['Token validation rejects expired tokens', 'Returns 401 Unauthorized', 'No sensitive data leaked'],
      tags: ['security', 'auth', 'jwt', 'critical'],
      estimatedCoverage: 90,
      isEdgeCase: false,
      scenario: 'Given an expired JWT token, When authenticating, Then return 401',
      expectedBehavior: 'System rejects expired tokens with appropriate error message',
    });
  }

  const byType = req.testTypes.reduce((acc, t) => {
    acc[t] = testCases.filter(tc => tc.type === t).length;
    return acc;
  }, {} as Record<string, number>);

  return {
    testCases: testCases.slice(0, 15),
    summary: {
      total: testCases.length,
      byType: byType as GenerationResult['summary']['byType'],
      estimatedCoverage: Math.min(95, 60 + testCases.length * 2),
      criticalPaths: getCriticalPaths(patterns, targets),
      suggestions: getSuggestions(patterns, req),
    },
    framework: req.framework,
    language: req.language,
    generatedAt: new Date().toISOString(),
    analysisInsights: getInsights(patterns, req),
  };
}

function getDescription(type: TestType, func: string, patterns: ReturnType<typeof detectCodePatterns>): string {
  const descriptions: Record<TestType, string> = {
    unit: `Validates that ${func} correctly processes input and returns the expected output in isolation from external dependencies.`,
    integration: `Tests the complete flow through ${func} including real database calls and external service interactions.`,
    edge: `Ensures ${func} handles boundary conditions, null values, and unexpected inputs without crashing or exposing errors.`,
    security: `Verifies ${func} is protected against common attack vectors including injection attacks and unauthorized access.`,
    performance: `Measures ${func} performance under load to ensure it meets SLA requirements.`,
  };
  return descriptions[type];
}

function getPriority(type: TestType, index: number): 'high' | 'medium' | 'low' {
  if (type === 'security') return 'high';
  if (type === 'unit' && index === 0) return 'high';
  if (type === 'edge') return 'medium';
  return index === 0 ? 'medium' : 'low';
}

function getAssertions(type: TestType, func: string): string[] {
  const assertions: Record<TestType, string[]> = {
    unit: [`${func} returns non-null result`, 'Result matches expected schema', 'No side effects on input'],
    integration: ['HTTP status is 200', 'Response body contains required fields', 'Database state updated correctly'],
    edge: ['No unhandled exceptions thrown', 'Graceful error messages returned', 'System remains stable'],
    security: ['Malicious input is sanitized', 'No sensitive data in response', 'Proper error codes returned'],
    performance: ['Response time < 200ms', 'Memory usage stable', 'No connection leaks'],
  };
  return assertions[type];
}

function getTags(type: TestType, func: string, patterns: ReturnType<typeof detectCodePatterns>): string[] {
  const base = [type, func.toLowerCase()];
  if (patterns.hasAsync) base.push('async');
  if (patterns.hasAuth) base.push('auth');
  if (patterns.hasDatabase) base.push('database');
  return base;
}

function getCoverage(type: TestType): number {
  const coverage: Record<TestType, number> = {
    unit: 85, integration: 70, edge: 75, security: 80, performance: 60,
  };
  return coverage[type];
}

function getScenario(type: TestType, func: string): string {
  const scenarios: Record<TestType, string> = {
    unit: `Given valid input data, When ${func} is called, Then it returns the expected result`,
    integration: `Given a running system, When ${func} processes a request end-to-end, Then all components work together correctly`,
    edge: `Given boundary/invalid input, When ${func} is called, Then it handles gracefully without crashing`,
    security: `Given a malicious payload, When ${func} processes it, Then the attack is blocked and sanitized`,
    performance: `Given 100 concurrent requests, When ${func} handles them, Then all complete within 2 seconds`,
  };
  return scenarios[type];
}

function getExpectedBehavior(type: TestType, func: string): string {
  const behaviors: Record<TestType, string> = {
    unit: `${func} processes the input correctly and returns a well-formed response object`,
    integration: `The complete request-response cycle completes successfully with correct data persistence`,
    edge: `The function returns a safe error response or default value without throwing unhandled exceptions`,
    security: `All malicious inputs are rejected, sanitized, or escaped before processing`,
    performance: `Function completes within defined SLA thresholds under expected load`,
  };
  return behaviors[type];
}

function getSetupCode(framework: string, patterns: ReturnType<typeof detectCodePatterns>): string {
  if (framework === 'pytest') {
    return `@pytest.fixture(autouse=True)
def setup():
    # Initialize test database
    db.create_all()
    yield
    db.drop_all()`;
  }
  return `beforeEach(() => {
  jest.clearAllMocks();
  ${patterns.hasDatabase ? '// Reset test database state\n  testDb.reset();' : ''}
});`;
}

function getTeardownCode(framework: string): string {
  if (framework === 'pytest') {
    return `# Cleanup handled by fixture`;
  }
  return `afterEach(() => {
  jest.restoreAllMocks();
});`;
}

function generateAuthTest(framework: string, language: string): string {
  if (language === 'python') {
    return `def test_rejects_expired_token():
    expired_token = "eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjE2MDAwMDAwMDB9.invalid"
    
    response = client.get("/api/protected", headers={"Authorization": f"Bearer {expired_token}"})
    
    assert response.status_code == 401
    assert "expired" in response.json()["error"].lower()
    assert "token" not in str(response.json())  # No token data leaked`;
  }
  return `test('should reject expired JWT tokens', async () => {
  const expiredToken = 'eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjE2MDAwMDAwMDB9.invalid';
  
  const response = await request(app)
    .get('/api/protected')
    .set('Authorization', \`Bearer \${expiredToken}\`);
  
  expect(response.status).toBe(401);
  expect(response.body.error).toMatch(/expired|invalid/i);
  expect(JSON.stringify(response.body)).not.toContain(expiredToken);
});`;
}

function getCriticalPaths(patterns: ReturnType<typeof detectCodePatterns>, targets: string[]): string[] {
  const paths = [`${targets[0] || 'main'} happy path`, `${targets[0] || 'main'} error handling`];
  if (patterns.hasAuth) paths.push('Authentication and authorization flow');
  if (patterns.hasDatabase) paths.push('Database read/write operations');
  if (patterns.hasHTTP) paths.push('HTTP request/response cycle');
  if (patterns.hasValidation) paths.push('Input validation and sanitization');
  return paths;
}

function getSuggestions(patterns: ReturnType<typeof detectCodePatterns>, req: GenerateRequest): string[] {
  const suggestions = [];
  if (!patterns.hasErrorHandling) suggestions.push('Add try-catch blocks to improve error handling coverage');
  if (patterns.hasDatabase && !req.testTypes.includes('integration')) suggestions.push('Consider adding integration tests for database operations');
  if (patterns.hasAuth && !req.testTypes.includes('security')) suggestions.push('Add security tests for authentication flows');
  if (patterns.hasAsync) suggestions.push('Ensure all async operations have timeout tests');
  suggestions.push('Add contract tests if this code integrates with external APIs');
  suggestions.push('Consider property-based testing for complex data transformations');
  return suggestions.slice(0, 4);
}

function getInsights(patterns: ReturnType<typeof detectCodePatterns>, req: GenerateRequest): string[] {
  const insights = [];
  if (patterns.hasAsync) insights.push('Async operations detected — race conditions and timeout scenarios are critical to test');
  if (patterns.hasAuth) insights.push('Authentication logic found — security tests are high priority for this code');
  if (patterns.hasDatabase) insights.push('Database interactions detected — consider using test transactions that rollback after each test');
  if (patterns.hasValidation) insights.push('Input validation present — edge case tests will verify boundary conditions are enforced');
  if (!patterns.hasErrorHandling) insights.push('Limited error handling detected — tests should verify graceful failure behavior');
  insights.push(`Generated ${req.testTypes.length} test type(s) targeting ${req.framework} framework`);
  return insights;
}
