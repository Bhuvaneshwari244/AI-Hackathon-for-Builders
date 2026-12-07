# 🧪 TestGen AI – Intelligent Test Case Generator

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38B2AC?logo=tailwindcss)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?logo=openai)
![Status](https://img.shields.io/badge/Project-AI%20Hackathon-blueviolet)

**Generate structured software test cases from source code, API specifications, and functional requirements.**

## 📌 Project Overview

**TestGen AI** is an AI-powered test case generation tool developed for the AI Hackathon for Builders.

The application helps developers and software testers create structured test cases from different types of software inputs. Instead of manually writing every test scenario, users can provide source code, API specifications, or requirements and generate test cases for selected testing categories.

The application supports multiple programming languages and testing frameworks. It also provides options for edge-case testing, mock generation, setup and teardown code, and test-generation history.

The project combines an optional OpenAI-powered generation workflow with a built-in local fallback generator, making test generation possible even without an API key.

## 🎯 Project Objectives

- Automate parts of the software test-case creation process.
- Reduce repetitive manual test-writing effort.
- Generate test scenarios from source code and requirements.
- Support multiple programming languages and testing frameworks.
- Cover functional, integration, security, and performance-related scenarios.
- Provide structured test cases with assertions and expected behavior.
- Improve the developer experience through an interactive interface.

## 🚨 Problem Statement

Software testing is an essential part of the software development lifecycle. However, manually creating test cases can become time-consuming, especially when applications contain multiple functions, API endpoints, and complex business requirements.

Developers must consider different scenarios, including:

- Valid inputs.
- Invalid inputs.
- Boundary conditions.
- Integration between components.
- Security vulnerabilities.
- Performance expectations.
- Error-handling behavior.

Writing and organizing all these test cases manually can increase development time and make it easier to overlook important scenarios.

## 💡 Proposed Solution

TestGen AI provides an interactive platform that generates structured test cases from user-provided software inputs.

Users can:

1. Paste source code, an API specification, or functional requirements.
2. Select the programming language.
3. Choose a testing framework.
4. Select the required test categories.
5. Configure advanced testing options.
6. Generate test cases.
7. Review generated code, assertions, priorities, and analysis insights.
8. Export or revisit generated results.

## ✨ Key Features

### 1. 📝 Multiple Input Modes

The application supports three types of input.

**Source Code**

Users can paste source code for analysis and test-case generation.

**API Specification**

Users can provide API endpoints, request formats, response structures, and validation requirements.

**Functional Requirements**

Users can enter feature descriptions, user stories, and acceptance criteria to generate relevant test scenarios.

### 2. 💻 Multi-Language Support

The application supports seven programming languages:

| Language | Available Framework Options |
|---|---|
| JavaScript | Jest, Mocha, Vitest, Jasmine |
| TypeScript | Jest, Vitest, Mocha, Playwright |
| Python | pytest, unittest, nose2 |
| Java | JUnit 5, TestNG, Mockito |
| Go | testing, testify, ginkgo |
| Rust | cargo test, rstest |
| C# | xUnit, NUnit, MSTest |

Users can select the language and a corresponding testing framework before generating test cases.

### 3. 🧪 Multiple Test Categories

TestGen AI supports five test categories.

**Unit Testing**

Tests individual functions or methods independently.

**Integration Testing**

Checks whether multiple components work correctly together.

**Edge Case Testing**

Tests unusual, invalid, empty, and boundary-value inputs.

**Security Testing**

Generates scenarios related to common security risks, such as injection attacks and unauthorized access.

**Performance Testing**

Creates test scenarios for response times, concurrent operations, and resource-related expectations.

### 4. ⚙️ Advanced Testing Options

The application includes additional configuration options.

- **Edge Cases:** Generate boundary and unusual-input scenarios.
- **Mocks and Stubs:** Include mock objects and stub implementations.
- **Setup and Teardown:** Include test initialization and cleanup code.

These options allow users to customize the generated test cases.

### 5. 🤖 AI-Powered Test Generation

The application supports optional OpenAI integration using the `gpt-4o-mini` model.

The generation process uses:
- A system prompt to define the test-generation behavior.
- A user prompt containing the selected input and configuration.
- Structured JSON output for generated test cases.

If an OpenAI API key is supplied, the application attempts AI-based generation. If the API call fails, it falls back to the built-in generator.

### 6. 🔄 Built-In Fallback Generator

Test generation does not require an OpenAI API key.

The local fallback generator:
- Identifies function names from source code.
- Detects common code patterns.
- Recognizes asynchronous operations.
- Checks for authentication-related patterns.
- Identifies database and HTTP-related code.
- Detects validation and error-handling patterns.
- Creates test templates based on selected test categories.

This provides a local generation path without an external AI API request.

### 7. 📊 Test Results and Analysis

Generated results contain structured information, including:

- Test case names.
- Test descriptions.
- Test categories.
- Priority levels.
- Test code.
- Assertions.
- Tags.
- Test scenarios.
- Expected behavior.
- Setup and teardown code when enabled.
- Estimated coverage information.
- Critical paths.
- Suggestions and analysis insights.

### 8. 📚 Template Library

The interface includes a template library to help users work with example inputs and quickly prepare test-generation requests.

### 9. ⚡ Code Complexity Analyzer

The application includes an analysis panel that can be opened from the input section.

It provides an additional way to inspect the submitted input before generating test cases.

### 10. 🕘 Generation History

The application stores recent generation results in browser local storage.

Features include:
- View previous generation sessions.
- Restore an earlier result.
- Review saved input details.
- Delete individual history entries.
- Clear saved history.

The application retains up to 20 history entries.

### 11. 🎨 Interactive User Interface

The interface includes:
- Dark and light themes.
- Animated UI elements.
- Responsive two-column input and output layout.
- Loading and error states.
- Keyboard shortcuts.
- Syntax-highlighted test-code presentation.
- Export functionality through the results interface.

## 🧰 Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React-based application framework |
| React 19 | Component-based user interface |
| TypeScript 5 | Type-safe application development |
| Tailwind CSS 4 | Responsive styling |
| Framer Motion | UI animations and transitions |
| Lucide React | Interface icons |
| Monaco Editor React | Code-editor integration |
| React Syntax Highlighter | Code syntax highlighting |

### AI and Generation

| Technology | Purpose |
|---|---|
| OpenAI API | Optional AI-powered test generation |
| GPT-4o-mini | Language model used for generation |
| Local fallback generator | Test generation without an API key |
| JSON | Structured generation results |

### Development Tools

| Tool | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| npm | Dependency management |
| ESLint | Code-quality checks |
| Git | Version control |
| GitHub | Source-code hosting |

## 📚 Important Concepts Explained

### 1. Software Testing

Software testing is the process of evaluating an application to identify defects and verify that it behaves according to its requirements.

It helps improve software quality, reliability, security, and maintainability.

### 2. Test Case

A test case is a set of conditions and instructions used to verify a particular functionality.

A typical test case contains:

- Test case ID.
- Test name.
- Description.
- Input data.
- Execution steps.
- Expected result.
- Actual result.
- Pass or fail status.

### 3. Unit Testing

Unit testing verifies individual functions or components independently.

Example:

```javascript
function add(a, b) {
    return a + b;
}

// Test case
test('should add two numbers', () => {
    expect(add(5, 3)).toBe(8);
});
```

### 4. Integration Testing

Integration testing verifies whether multiple application components interact correctly.

For example, testing whether an API endpoint communicates properly with a database service.

### 5. Edge Case Testing

Edge case testing checks unusual or boundary conditions that may not occur during normal application usage.

Examples:

- Empty strings.
- Null values.
- Negative numbers.
- Maximum allowed values.
- Special characters.
- Unexpected data types.

### 6. Security Testing

Security testing identifies potential vulnerabilities in an application.

Common scenarios include:

- SQL injection.
- Cross-Site Scripting (XSS).
- Authentication failures.
- Unauthorized access.
- Input-validation weaknesses.

### 7. Performance Testing

Performance testing evaluates how an application behaves under different workloads.

It can examine:
- Response time.
- Concurrent requests.
- Resource consumption.
- System stability.

### 8. Mocking and Stubbing

Mocking and stubbing are techniques used to replace real dependencies during testing.

They help isolate the functionality being tested and control the behavior of external services.

### 9. Test Automation

Test automation uses software tools and scripts to execute predefined test cases with reduced manual intervention.

TestGen AI focuses on generating test-case code; generated tests still need to be reviewed and executed in the appropriate testing environment.

### 10. API Integration

API integration allows different software components to communicate through defined interfaces.

This project uses the Next.js API route to process generation requests and return structured results to the frontend.

## 🔄 Application Workflow

```text
          User Opens TestGen AI
                   |
                   v
          Select Input Mode
                   |
          +--------+--------+
          |        |        |
          v        v        v
       Source     API    Requirements
        Code      Spec      Input
          |        |        |
          +--------+--------+
                   |
                   v
        Select Programming Language
                   |
                   v
        Select Testing Framework
                   |
                   v
         Choose Test Categories
                   |
                   v
        Configure Advanced Options
                   |
                   v
          Submit Generation Request
                   |
                   v
             Next.js API
                   |
             +-----+------+
             |            |
             v            v
         OpenAI API    Local Fallback
             |            |
             +-----+------+
                   |
                   v
          Structured Test Results
                   |
          +--------+--------+
          |        |        |
          v        v        v
        Review   Export   Save History
                   |
                   v
            Developer Reviews
             and Executes Tests
```

## 🏗️ Project Architecture

The project follows a component-based architecture using Next.js App Router.

### Frontend Layer

The frontend manages:
- User input.
- Programming language selection.
- Framework selection.
- Test-category configuration.
- Loading and error states.
- Generated result presentation.
- Generation history.
- Theme management.

### API Layer

The `/api/generate` endpoint:

1. Receives the generation request.
2. Validates the input and selected test categories.
3. Checks for an OpenAI API key.
4. Attempts OpenAI-based generation when a key is available.
5. Uses the local fallback generator if the API key is unavailable or the API request fails.
6. Returns structured JSON results.

### Generation Layer

The generation layer contains:
- Prompt-building logic.
- OpenAI API integration.
- Local fallback generation.
- Test-case structures.
- Code-pattern detection.

### Storage Layer

Browser local storage is used to maintain recent generation history.

## 📁 Project Structure

```text
AI-Hackathon-for-Builders/
│
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── Header.tsx
│   ├── InputPanel.tsx
│   ├── ResultsPanel.tsx
│   ├── EmptyState.tsx
│   ├── LoadingState.tsx
│   ├── HistoryPanel.tsx
│   ├── StatsBar.tsx
│   ├── ComplexityAnalyzer.tsx
│   ├── TemplateLibrary.tsx
│   ├── KeyboardShortcuts.tsx
│   └── ParticleBackground.tsx
│
├── lib/
│   ├── types.ts
│   ├── prompts.ts
│   ├── fallback-generator.ts
│   ├── storage.ts
│   └── theme.tsx
│
├── public/
│
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

## 🚀 Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/Bhuvaneshwari244/AI-Hackathon-for-Builders.git
```

### Step 2: Navigate to the Project Directory

```bash
cd AI-Hackathon-for-Builders
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure OpenAI API Key (Optional)

The application supports generation without an API key through its built-in fallback generator.

To enable OpenAI-powered generation, either enter an API key in the application's optional API-key field or configure an environment variable.

Create a `.env.local` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key
```

Keep your API key private. Never upload `.env.local` or expose secret keys in client-side code.

### Step 5: Run the Development Server

```bash
npm run dev
```

### Step 6: Open the Application

Visit:

```text
http://localhost:3000
```

### Step 7: Build for Production

```bash
npm run build
```

Start the production server:

```bash
npm start
```

### Step 8: Run Code Quality Checks

```bash
npm run lint
```

## 🧪 Example Usage

### Example 1: Generate Tests from Source Code

Input:

```javascript
function calculateTotal(price, quantity) {
    if (price < 0 || quantity < 0) {
        throw new Error('Invalid input');
    }

    return price * quantity;
}
```

Configuration:

- Input Mode: Source Code
- Language: JavaScript
- Framework: Jest
- Test Types: Unit, Edge Cases, Security

The generator produces structured test-case suggestions based on the submitted code and selected options.

### Example 2: Generate Tests from API Specifications

Input:

```text
POST /api/users/register

Request Body:
{
    "email": "string",
    "password": "string",
    "name": "string"
}

Expected:
201 - User created
400 - Invalid input
409 - Email already registered
```

Possible testing scenarios:

- Valid user registration.
- Missing email.
- Invalid email format.
- Weak password.
- Duplicate email.
- Missing required fields.

### Example 3: Generate Tests from Requirements

Input:

```text
Feature: Shopping Cart

Requirements:
1. Users can add products to the cart.
2. Users can update product quantities.
3. Cart total should update automatically.
4. Users can remove products.
5. Empty carts should display an appropriate message.
```

Possible testing scenarios:

- Add a product to the cart.
- Update product quantity.
- Verify cart total calculation.
- Remove an existing product.
- Handle an empty shopping cart.

*Examples demonstrate the supported input formats and possible testing scenarios.*

## 📊 Generated Result Structure

The generation endpoint returns structured information.

A simplified example:

```json
{
  "testCases": [
    {
      "id": "tc_001",
      "name": "calculateTotal - valid input",
      "description": "Validates calculation behavior",
      "type": "unit",
      "priority": "high",
      "code": "test code...",
      "assertions": [
        "Result should match expected output"
      ],
      "tags": [
        "unit",
        "calculatetotal"
      ],
      "scenario": "Given valid input...",
      "expectedBehavior": "Returns the correct total"
    }
  ],
  "summary": {
    "total": 1,
    "estimatedCoverage": 85
  },
  "framework": "Jest",
  "language": "javascript"
}
```

The actual response can contain additional fields, analysis insights, and multiple generated test cases.

## 🔐 Security and API Key Handling

The project provides an optional OpenAI API key field for individual generation requests.

Important considerations:

- API keys should be treated as confidential.
- Avoid committing secrets to source control.
- Use environment variables for server-side configuration.
- Review generated security tests before relying on them.
- Generated test cases are suggestions and should be validated before use.

## ⚠️ Important Notes and Limitations

- Without an OpenAI API key, the application uses its built-in pattern-based fallback generator.
- The fallback generator uses code-pattern detection and predefined test templates; it is not equivalent to a full language-model analysis.
- Estimated coverage values are generated estimates, not measured code coverage from executing tests.
- Generated test code may require changes to match the actual application, dependencies, and test environment.
- Generating a test case does not automatically execute it against the original application.
- OpenAI-powered generation requires a valid API key and an available API service.

## 🔮 Future Enhancements

Potential improvements include:

- Support for additional programming languages.
- More advanced code parsing using Abstract Syntax Trees (AST).
- Integration with GitHub repositories.
- Direct integration with CI/CD pipelines.
- Automated execution of generated tests.
- Actual code-coverage measurement.
- More comprehensive security test generation.
- Improved API contract testing.
- Support for additional AI models.
- Export test suites in multiple formats.
- Integration with automated bug-reporting systems.

## 🎓 Learning Outcomes

Through this project, I gained practical experience in:

- Developing applications using Next.js and React.
- Building interactive interfaces with TypeScript.
- Creating reusable React components.
- Implementing API routes in Next.js.
- Integrating external AI APIs.
- Building a local fallback generation system.
- Understanding prompt engineering.
- Working with structured JSON responses.
- Exploring software testing methodologies.
- Understanding unit, integration, security, and performance testing.
- Managing browser local storage.
- Implementing theme management.
- Using Framer Motion for animations.
- Working with Tailwind CSS.
- Managing application dependencies and version control.

## 🏆 Project Information

**Project Name:** TestGen AI – Intelligent Test Case Generator

**Event:** AI Hackathon for Builders

**Project Category:** Artificial Intelligence / Developer Tools

**Focus Area:** AI-Assisted Software Testing and Test Automation

**Repository:** [AI-Hackathon-for-Builders](https://github.com/Bhuvaneshwari244/AI-Hackathon-for-Builders)

## 👩‍💻 Author

**Bhuvaneshwari Rebba**

GitHub: [Bhuvaneshwari244](https://github.com/Bhuvaneshwari244)

Project Repository: [TestGen AI](https://github.com/Bhuvaneshwari244/AI-Hackathon-for-Builders)

---

⭐ If you find this project useful, feel free to explore the repository and share your feedback.

**Built with Next.js, React, TypeScript, and AI-powered test generation.**
