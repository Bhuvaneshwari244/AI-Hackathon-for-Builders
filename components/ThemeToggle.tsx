'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/theme';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.button
      onClick={toggleTheme}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      className="relative w-14 h-7 rounded-full border transition-colors duration-300 flex items-center px-1"
      style={{
        background: theme === 'dark' ? 'rgba(99,102,241,0.2)' : 'rgba(251,191,36,0.2)',
        borderColor: theme === 'dark' ? 'rgba(99,102,241,0.4)' : 'rgba(251,191,36,0.4)',
      }}
      aria-label="Toggle theme"
    >
      {/* Track icons */}
      <Moon className="absolute left-1.5 w-3 h-3 text-indigo-400 opacity-60" />
      <Sun className="absolute right-1.5 w-3 h-3 text-yellow-400 opacity-60" />

      {/* Sliding thumb */}
      <motion.div
        layout
        animate={{ x: theme === 'dark' ? 0 : 28 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="w-5 h-5 rounded-full flex items-center justify-center shadow-md z-10"
        style={{
          background: theme === 'dark'
            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            : 'linear-gradient(135deg, #fbbf24, #f59e0b)',
        }}
      >
        <AnimatePresence mode="wait">
          {theme === 'dark' ? (
            <motion.div key="moon" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Moon className="w-3 h-3 text-white" />
            </motion.div>
          ) : (
            <motion.div key="sun" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Sun className="w-3 h-3 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
}
