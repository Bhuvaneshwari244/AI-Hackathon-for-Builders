'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Globe, FileText, ChevronDown, Settings2, Key, Sparkles, Loader2, BookOpen, X, Shield, Wrench, Layers } from 'lucide-react';
import {
  Language, TestType, InputMode,
  LANGUAGE_FRAMEWORKS, LANGUAGE_LABELS,
  TEST_TYPE_LABELS, TEST_TYPE_DESCRIPTIONS,
  GenerateRequest
} from '@/lib/types';
import ComplexityAnalyzer from './ComplexityAnalyzer';
import TemplateLibrary from './TemplateLibrary';
import AnimatedToggle from './AnimatedToggle';

const SAMPLE_CODE = {
  code: `// User authentication service
async function loginUser(email: string, password: string) {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }
  const user = await db.users.findOne({ email });
  if (!user) throw new Error('User not found');
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) throw new Error('Invalid credentials');
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '24h'
  });
  await db.sessions.create({ userId: user.id, token, createdAt: new Date() });
  return { token, user: { id: user.id, email: user.email, role: user.role } };
}`,
  api: `POST /api/users/register
Content-Type: application/json

Request Body:
{
  "email": "string (required, valid email)",
  "password": "string (required, min 8 chars, must contain uppercase, number, special char)",
  "name": "string (required, 2-50 chars)",
  "role": "string (optional, enum: user|admin, default: user)"
}

Response 201: { "id": "uuid", "email": "string", "name": "string", "createdAt": "ISO8601" }
Response 400: { "error": "Validation failed", "details": [...] }
Response 409: { "error": "Email already registered" }`,
  requirements: `Feature: Shopping Cart Checkout

As a registered user I want to complete a purchase
So that I can receive the products I ordered

Acceptance Criteria:
1. User can add items to cart (max 99 per item)
2. Cart calculates subtotal, tax (8.5%), and shipping
3. Free shipping on orders over $50
4. User must be logged in to checkout
5. Payment must be processed via Stripe
6. Order confirmation email sent within 2 minutes
7. Inventory decremented atomically on successful payment
8. Failed payments should not affect inventory
9. Cart persists across sessions for logged-in users
10. Guest cart merges with user cart on login`,
};

interface InputPanelProps {
  onGenerate: (req: GenerateRequest) => void;
  isLoading: boolean;
  onShowTemplates?: () => void;
}

export default function InputPanel({ onGenerate, isLoading }: InputPanelProps) {
  const [inputMode, setInputMode] = useState<InputMode>('code');
  const [input, setInput] = useState(SAMPLE_CODE.code);
  const [language, setLanguage] = useState<Language>('typescript');
  const [framework, setFramework] = useState('Jest');
  const [testTypes, setTestTypes] = useState<TestType[]>(['unit', 'edge', 'security']);
  const [includeEdgeCases, setIncludeEdgeCases] = useState(true);
  const [includeMocks, setIncludeMocks] = useState(true);
  const [includeSetupTeardown, setIncludeSetupTeardown] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showComplexity, setShowComplexity] = useState(false);

  const frameworks = LANGUAGE_FRAMEWORKS[language];

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setFramework(LANGUAGE_FRAMEWORKS[lang][0]);
  };

  const handleModeChange = (mode: InputMode) => {
    setInputMode(mode);
    setInput(SAMPLE_CODE[mode]);
  };

  const toggleTestType = (type: TestType) => {
    setTestTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleSubmit = () => {
    if (!input.trim() || testTypes.length === 0) return;
    onGenerate({ input, inputMode, language, framework, testTypes, includeEdgeCases, includeMocks, includeSetupTeardown, apiKey: apiKey || undefined });
  };

  const handleTemplateSelect = (code: string, lang: string) => {
    setInput(code);
    if (lang in LANGUAGE_FRAMEWORKS) {
      handleLanguageChange(lang as Language);
    }
    setShowTemplates(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Input Mode Selector */}
      <div className="glass rounded-xl p-1 flex gap-1">
        {([
          { mode: 'code' as InputMode, icon: Code2, label: 'Source Code' },
          { mode: 'api' as InputMode, icon: Globe, label: 'API Spec' },
          { mode: 'requirements' as InputMode, icon: FileText, label: 'Requirements' },
        ]).map(({ mode, icon: Icon, label }) => (
          <motion.button
            key={mode}
            onClick={() => handleModeChange(mode)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
              inputMode === mode ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-white/5'
            }`}
            style={{ color: inputMode === mode ? 'white' : 'var(--text-secondary)' }}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </motion.button>
        ))}
      </div>

      {/* Template Library toggle */}
      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowTemplates(v => !v)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors"
          style={{
            background: showTemplates ? 'rgba(99,102,241,0.15)' : 'var(--bg-card)',
            borderColor: showTemplates ? 'rgba(99,102,241,0.4)' : 'var(--border)',
            color: showTemplates ? '#818cf8' : 'var(--text-secondary)',
          }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Templates
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowComplexity(v => !v)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors"
          style={{
            background: showComplexity ? 'rgba(16,185,129,0.15)' : 'var(--bg-card)',
            borderColor: showComplexity ? 'rgba(16,185,129,0.4)' : 'var(--border)',
            color: showComplexity ? '#34d399' : 'var(--text-secondary)',
          }}
        >
          <span className="text-xs">⚡</span>
          Analyze
        </motion.button>
        <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{input.length} chars</span>
      </div>

      {/* Template Library */}
      <AnimatePresence>
        {showTemplates && (
          <TemplateLibrary onSelect={handleTemplateSelect} onClose={() => setShowTemplates(false)} />
        )}
      </AnimatePresence>

      {/* Complexity Analyzer */}
      <AnimatePresence>
        {showComplexity && input.length > 50 && (
          <ComplexityAnalyzer code={input} inputMode={inputMode} />
        )}
      </AnimatePresence>

      {/* Code Input */}
      <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            {inputMode === 'code' ? 'Paste your code' : inputMode === 'api' ? 'API specification' : 'Requirements / User stories'}
          </span>
          {input !== SAMPLE_CODE[inputMode] && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setInput(SAMPLE_CODE[inputMode])}
              className="flex items-center gap-1 text-xs transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              <X className="w-3 h-3" /> Reset
            </motion.button>
          )}
        </div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          className="w-full text-sm p-4 resize-none outline-none font-mono leading-relaxed"
          style={{
            minHeight: '240px',
            fontFamily: "'JetBrains Mono', monospace",
            background: 'transparent',
            color: 'var(--text-primary)',
          }}
          placeholder={`Paste your ${inputMode === 'code' ? 'source code' : inputMode === 'api' ? 'API spec' : 'requirements'} here...`}
          spellCheck={false}
        />
      </div>

      {/* Language & Framework */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Language', value: language, onChange: (v: string) => handleLanguageChange(v as Language), options: Object.entries(LANGUAGE_LABELS) as [Language, string][] },
          { label: 'Framework', value: framework, onChange: (v: string) => setFramework(v), options: frameworks.map(f => [f, f] as [string, string]) },
        ].map(({ label, value, onChange, options }) => (
          <div key={label}>
            <label className="block text-xs font-medium mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</label>
            <div className="relative">
              <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full rounded-lg px-3 py-2.5 text-sm appearance-none cursor-pointer outline-none border"
                style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', borderColor: 'var(--border)' }}
              >
                {options.map(([val, lbl]) => (
                  <option key={val} value={val} style={{ background: 'var(--bg-secondary)' }}>{lbl}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Test Types */}
      <div>
        <label className="block text-xs font-medium mb-3 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Test Types</label>
        <div className="grid grid-cols-1 gap-2">
          {(Object.entries(TEST_TYPE_LABELS) as [TestType, string][]).map(([type, label]) => (
            <motion.button
              key={type}
              onClick={() => toggleTestType(type)}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="flex items-start gap-3 p-3 rounded-lg border text-left transition-all"
              style={{
                borderColor: testTypes.includes(type) ? 'rgba(99,102,241,0.5)' : 'var(--border)',
                background: testTypes.includes(type) ? 'rgba(99,102,241,0.08)' : 'var(--bg-card)',
              }}
            >
              <div className={`w-4 h-4 rounded border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                testTypes.includes(type) ? 'border-indigo-500 bg-indigo-500' : ''
              }`} style={{ borderColor: testTypes.includes(type) ? '#6366f1' : 'var(--text-muted)' }}>
                {testTypes.includes(type) && (
                  <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </motion.svg>
                )}
              </div>
              <div>
                <div className="text-sm font-medium" style={{ color: testTypes.includes(type) ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{label}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{TEST_TYPE_DESCRIPTIONS[type]}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Advanced Options */}
      <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
        <motion.button
          onClick={() => setShowAdvanced(!showAdvanced)}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
          className="w-full flex items-center justify-between px-4 py-3 text-sm transition-colors"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            <span>Advanced Options</span>
          </div>
          <motion.div animate={{ rotate: showAdvanced ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="p-4 space-y-3">
                <AnimatedToggle
                  label="Edge Cases"
                  description="Generate comprehensive edge case and boundary tests"
                  value={includeEdgeCases}
                  onChange={setIncludeEdgeCases}
                  icon={<Shield className="w-6 h-6" />}
                  size="medium"
                />
                <AnimatedToggle
                  label="Mocks & Stubs"
                  description="Auto-generate mock objects and stub implementations"
                  value={includeMocks}
                  onChange={setIncludeMocks}
                  icon={<Layers className="w-6 h-6" />}
                  size="medium"
                />
                <AnimatedToggle
                  label="Setup & Teardown"
                  description="Include beforeEach/afterEach lifecycle hooks"
                  value={includeSetupTeardown}
                  onChange={setIncludeSetupTeardown}
                  icon={<Wrench className="w-6 h-6" />}
                  size="medium"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* API Key */}
      <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
        <motion.button
          onClick={() => setShowApiKey(!showApiKey)}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
          className="w-full flex items-center justify-between px-4 py-3 text-sm transition-colors"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4" />
            <span>OpenAI API Key</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>(optional)</span>
          </div>
          <motion.div animate={{ rotate: showApiKey ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {showApiKey && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="px-4 pb-4 pt-3">
                <input
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none font-mono border"
                  style={{ background: 'var(--input-bg)', color: 'var(--text-primary)', borderColor: 'var(--border)' }}
                />
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  Used only for this request, never stored. Without a key, our built-in AI generator is used.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Generate Button */}
      <motion.button
        onClick={handleSubmit}
        disabled={isLoading || !input.trim() || testTypes.length === 0}
        whileHover={!isLoading && input.trim() && testTypes.length > 0 ? { scale: 1.02, y: -1 } : {}}
        whileTap={!isLoading && input.trim() && testTypes.length > 0 ? { scale: 0.98 } : {}}
        className="relative w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2.5 overflow-hidden transition-all"
        style={{
          background: isLoading || !input.trim() || testTypes.length === 0
            ? 'var(--bg-tertiary)'
            : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          color: isLoading || !input.trim() || testTypes.length === 0 ? 'var(--text-muted)' : 'white',
          boxShadow: !isLoading && input.trim() && testTypes.length > 0 ? '0 8px 25px rgba(99,102,241,0.35)' : 'none',
          cursor: isLoading || !input.trim() || testTypes.length === 0 ? 'not-allowed' : 'pointer',
        }}
      >
        {/* Shimmer effect on hover */}
        {!isLoading && input.trim() && testTypes.length > 0 && (
          <motion.div
            className="absolute inset-0 opacity-0 hover:opacity-100"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', backgroundSize: '200% 100%' }}
            animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
        )}
        {isLoading ? (
          <>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
              <Loader2 className="w-4 h-4" />
            </motion.div>
            Analyzing & Generating...
          </>
        ) : (
          <>
            <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}>
              <Sparkles className="w-4 h-4" />
            </motion.div>
            Generate Test Cases
            <span className="text-xs opacity-60 ml-1">Ctrl+Enter</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
