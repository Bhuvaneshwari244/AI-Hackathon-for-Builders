'use client';

import { motion } from 'framer-motion';
import { Zap, GitBranch, BookOpen } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
  onToggleShortcuts?: () => void;
}

export default function Header({ onToggleShortcuts }: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="border-b sticky top-0 z-50 backdrop-blur-xl"
      style={{ borderColor: 'var(--border)', background: 'rgba(var(--bg-primary-rgb, 10,10,15), 0.85)' }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <motion.div
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
            animate={{ boxShadow: ['0 0 10px rgba(99,102,241,0.3)', '0 0 25px rgba(99,102,241,0.6)', '0 0 10px rgba(99,102,241,0.3)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <Zap className="w-4 h-4 text-white" />
            </motion.div>
          </motion.div>
          <div>
            <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>TestGen</span>
            <span className="font-bold text-lg tracking-tight gradient-text"> AI</span>
          </div>
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
            className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-medium"
          >
            v1.0
          </motion.span>
        </motion.div>

        {/* Center tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="hidden md:block text-sm"
          style={{ color: 'var(--text-secondary)' }}
        >
          AI-powered test case generation for production-ready code
        </motion.p>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-3"
        >
          <ThemeToggle />
          <motion.a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <GitBranch className="w-4 h-4" />
            <span className="hidden sm:inline">GitHub</span>
          </motion.a>
          <motion.a
            href="#"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Docs</span>
          </motion.a>
        </motion.div>
      </div>
    </motion.header>
  );
}
