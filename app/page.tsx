'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import InputPanel from '@/components/InputPanel';
import ResultsPanel from '@/components/ResultsPanel';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import HistoryPanel from '@/components/HistoryPanel';
import StatsBar from '@/components/StatsBar';
import ParticleBackground from '@/components/ParticleBackground';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import { GenerateRequest, GenerationResult } from '@/lib/types';
import { saveToHistory } from '@/lib/storage';
import { useTheme } from '@/lib/theme';
import { AlertCircle, X, Clock, ChevronLeft } from 'lucide-react';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const generateRef = useRef<(() => void) | null>(null);
  const exportRef = useRef<(() => void) | null>(null);

  // Stable callback for keyboard shortcut
  const handleGenerateTrigger = useCallback(() => {
    generateRef.current?.();
  }, []);

  const handleGenerate = useCallback(async (req: GenerateRequest) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Generation failed');
      setResult(data);
      saveToHistory({
        timestamp: new Date().toISOString(),
        inputPreview: req.input.trim().split('\n')[0].slice(0, 60) + (req.input.length > 60 ? '...' : ''),
        inputMode: req.inputMode,
        language: req.language,
        framework: req.framework,
        result: data,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isDark = theme === 'dark';

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{ background: isDark
        ? 'linear-gradient(135deg, #0a0a0f 0%, #0d0d1a 50%, #0a0f1a 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e8f0fe 100%)'
      }}
    >
      {/* Particle background — only in dark mode */}
      {isDark && <ParticleBackground />}

      {/* Light mode subtle grid */}
      {!isDark && (
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(99,102,241,0.15) 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <StatsBar />

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="border-b"
          style={{
            borderColor: 'var(--border)',
            background: 'var(--hero-gradient)',
          }}
        >
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-2xl md:text-3xl font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  AI Test Case Generator
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-1 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Paste code, API specs, or requirements → get production-ready tests instantly
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3"
              >
                <KeyboardShortcuts
                  onGenerate={handleGenerateTrigger}
                  onToggleTemplate={() => {}}
                  onToggleTheme={toggleTheme}
                  onToggleHistory={() => setShowHistory(v => !v)}
                  onExport={() => exportRef.current?.()}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowHistory(!showHistory)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border transition-all"
                  style={{
                    background: showHistory ? 'rgba(99,102,241,0.15)' : 'var(--bg-card)',
                    borderColor: showHistory ? 'rgba(99,102,241,0.4)' : 'var(--border)',
                    color: showHistory ? '#818cf8' : 'var(--text-secondary)',
                  }}
                >
                  <Clock className="w-4 h-4" />
                  History
                </motion.button>
                {['✓ No signup', '✓ Works offline', '✓ GPT-4 optional'].map((t, i) => (
                  <motion.span
                    key={t}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="hidden lg:block text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t}
                  </motion.span>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6">

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                className="mb-5 flex items-start gap-3 p-4 rounded-xl border"
                style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)', color: '#f87171' }}
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span className="text-sm flex-1">{error}</span>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setError(null)}>
                  <X className="w-4 h-4" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History Panel */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="mb-6 overflow-hidden"
              >
                <div className="rounded-2xl border p-5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-3 mb-4">
                    <motion.button
                      whileHover={{ scale: 1.1, x: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowHistory(false)}
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </motion.button>
                    <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Generation History</h2>
                    <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>Click restore to reload a session</span>
                  </div>
                  <HistoryPanel onRestore={(r) => { setResult(r); setShowHistory(false); }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

            {/* Left: Input */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-2xl border p-5"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2 mb-5">
                <motion.div
                  className="w-2 h-2 rounded-full bg-indigo-500"
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Input</h2>
              </div>
              <InputPanel onGenerate={handleGenerate} isLoading={isLoading} />
            </motion.div>

            {/* Right: Output */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-2xl border overflow-hidden"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2 p-5 pb-0">
                <motion.div
                  className="w-2 h-2 rounded-full bg-purple-500"
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                />
                <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Generated Tests</h2>
                <AnimatePresence>
                  {result && (
                    <motion.span
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="ml-auto text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {new Date(result.generatedAt).toLocaleTimeString()}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="p-5">
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div key="loading" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25 }}>
                      <LoadingState />
                    </motion.div>
                  ) : result ? (
                    <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
                      <ResultsPanel result={result} onShowHistory={() => setShowHistory(true)} />
                    </motion.div>
                  ) : (
                    <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                      <EmptyState />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="border-t py-4 px-6 text-center"
          style={{ borderColor: 'var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            TestGen AI — Built for the AI Hackathon 2025 · JS · TS · Python · Java · Go · Rust · C# · Press <kbd className="px-1 py-0.5 rounded text-xs" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>Ctrl+/</kbd> for shortcuts
          </p>
        </motion.footer>
      </div>
    </div>
  );
}
