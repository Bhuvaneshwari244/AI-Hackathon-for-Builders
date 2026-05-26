'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Keyboard, X } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], action: 'Generate tests' },
  { keys: ['Ctrl', 'K'], action: 'Open template library' },
  { keys: ['Ctrl', 'D'], action: 'Toggle dark/light mode' },
  { keys: ['Ctrl', 'H'], action: 'Toggle history panel' },
  { keys: ['Ctrl', 'E'], action: 'Export test file' },
  { keys: ['Ctrl', '/'], action: 'Show shortcuts' },
  { keys: ['Esc'], action: 'Close panels' },
];

interface KeyboardShortcutsProps {
  onGenerate: () => void;
  onToggleTemplate: () => void;
  onToggleTheme: () => void;
  onToggleHistory: () => void;
  onExport: () => void;
}

export default function KeyboardShortcuts({
  onGenerate, onToggleTemplate, onToggleTheme, onToggleHistory, onExport
}: KeyboardShortcutsProps) {
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'Enter') { e.preventDefault(); onGenerate(); }
      if (ctrl && e.key === 'k') { e.preventDefault(); onToggleTemplate(); }
      if (ctrl && e.key === 'd') { e.preventDefault(); onToggleTheme(); }
      if (ctrl && e.key === 'h') { e.preventDefault(); onToggleHistory(); }
      if (ctrl && e.key === 'e') { e.preventDefault(); onExport(); }
      if (ctrl && e.key === '/') { e.preventDefault(); setShowHelp(v => !v); }
      if (e.key === 'Escape') setShowHelp(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onGenerate, onToggleTemplate, onToggleTheme, onToggleHistory, onExport]);

  return (
    <>
      {/* Help button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setShowHelp(v => !v)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors"
        style={{ color: 'var(--text-muted)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        title="Keyboard shortcuts (Ctrl+/)"
      >
        <Keyboard className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Shortcuts</span>
      </motion.button>

      {/* Shortcuts modal */}
      <AnimatePresence>
        {showHelp && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setShowHelp(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-80 rounded-2xl border overflow-hidden shadow-2xl"
              style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Keyboard Shortcuts</span>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowHelp(false)}>
                  <X className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                </motion.button>
              </div>
              <div className="p-4 space-y-2">
                {SHORTCUTS.map(({ keys, action }, i) => (
                  <motion.div
                    key={action}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map(key => (
                        <kbd
                          key={key}
                          className="text-xs px-1.5 py-0.5 rounded font-mono"
                          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
