'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Copy, Check, Shield, Zap, GitBranch, Box, Activity } from 'lucide-react';
import { TestCase, TestType, Priority } from '@/lib/types';

const TYPE_CONFIG: Record<TestType, { label: string; className: string; icon: React.ElementType; glow: string }> = {
  unit: { label: 'Unit', className: 'badge-unit', icon: Box, glow: 'rgba(99,102,241,0.15)' },
  integration: { label: 'Integration', className: 'badge-integration', icon: GitBranch, glow: 'rgba(6,182,212,0.15)' },
  edge: { label: 'Edge Case', className: 'badge-edge', icon: Zap, glow: 'rgba(245,158,11,0.15)' },
  security: { label: 'Security', className: 'badge-security', icon: Shield, glow: 'rgba(239,68,68,0.15)' },
  performance: { label: 'Performance', className: 'badge-performance', icon: Activity, glow: 'rgba(16,185,129,0.15)' },
};

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  high: { label: 'High', className: 'priority-high' },
  medium: { label: 'Medium', className: 'priority-medium' },
  low: { label: 'Low', className: 'priority-low' },
};

interface AnimatedTestCardProps {
  test: TestCase;
  index: number;
}

export default function AnimatedTestCard({ test, index }: AnimatedTestCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const typeConfig = TYPE_CONFIG[test.type];
  const priorityConfig = PRIORITY_CONFIG[test.priority];
  const TypeIcon = typeConfig.icon;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(test.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.35,
        delay: index * 0.06,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        boxShadow: hovered ? `0 0 20px ${typeConfig.glow}` : 'none',
      }}
      className="rounded-xl overflow-hidden border border-white/5 bg-white/[0.02] backdrop-blur-sm transition-shadow duration-300"
    >
      {/* Card Header */}
      <motion.div
        className="flex items-start gap-3 p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        whileTap={{ scale: 0.99 }}
      >
        {/* Type Icon with pulse on hover */}
        <motion.div
          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${typeConfig.className}`}
          animate={hovered ? { scale: [1, 1.1, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <TypeIcon className="w-4 h-4" />
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-white truncate">{test.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{test.description}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <motion.button
                onClick={handleCopy}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <AnimatePresence mode="wait">
                  {copied ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    </motion.div>
                  ) : (
                    <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <Copy className="w-3.5 h-3.5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
              >
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </motion.div>
            </div>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <motion.span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeConfig.className}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 + 0.1 }}
            >
              {typeConfig.label}
            </motion.span>
            <motion.span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityConfig.className}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 + 0.15 }}
            >
              {priorityConfig.label} Priority
            </motion.span>
            {test.isEdgeCase && (
              <motion.span
                className="text-xs px-2 py-0.5 rounded-full font-medium badge-edge"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.06 + 0.2, type: 'spring' }}
              >
                Edge Case
              </motion.span>
            )}
            {/* Animated coverage bar */}
            <div className="flex items-center gap-1.5 ml-auto">
              <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-indigo-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${test.estimatedCoverage}%` }}
                  transition={{ duration: 0.8, delay: index * 0.06 + 0.3, ease: 'easeOut' }}
                />
              </div>
              <span className="text-xs text-slate-500">~{test.estimatedCoverage}%</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden border-t border-white/5"
          >
            {/* Scenario */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="px-4 py-3 bg-black/20"
            >
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Scenario</div>
              <p className="text-sm text-slate-300 italic">{test.scenario}</p>
            </motion.div>

            {/* Setup Code */}
            {test.setupCode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="px-4 py-3 border-t border-white/5"
              >
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Setup</div>
                <pre className="text-xs text-slate-300 bg-black/30 rounded-lg p-3 overflow-x-auto font-mono leading-relaxed">
                  {test.setupCode}
                </pre>
              </motion.div>
            )}

            {/* Test Code */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="px-4 py-3 border-t border-white/5"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Test Code</div>
                <motion.button
                  onClick={handleCopy}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/5"
                >
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy'}
                </motion.button>
              </div>
              <pre className="text-xs text-slate-200 bg-black/40 rounded-lg p-4 overflow-x-auto font-mono leading-relaxed border border-white/5">
                <code>{test.code}</code>
              </pre>
            </motion.div>

            {/* Assertions */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="px-4 py-3 border-t border-white/5"
            >
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Assertions</div>
              <ul className="space-y-1">
                {test.assertions.map((assertion, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.05 }}
                    className="flex items-start gap-2 text-xs text-slate-300"
                  >
                    <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                    {assertion}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Tags */}
            {test.tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="px-4 py-3 border-t border-white/5"
              >
                <div className="flex flex-wrap gap-1.5">
                  {test.tags.map((tag, i) => (
                    <motion.span
                      key={tag}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.04, type: 'spring', stiffness: 300 }}
                      className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-400"
                    >
                      #{tag}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
