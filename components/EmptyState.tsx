'use client';

import { motion } from 'framer-motion';
import { Sparkles, Code2, Shield, Zap, GitBranch, Activity } from 'lucide-react';

const FEATURES = [
  { icon: Code2, label: 'Unit Tests', desc: 'Isolated function testing', color: 'text-indigo-400', delay: 0.4 },
  { icon: GitBranch, label: 'Integration', desc: 'End-to-end workflows', color: 'text-cyan-400', delay: 0.45 },
  { icon: Zap, label: 'Edge Cases', desc: 'Boundary conditions', color: 'text-yellow-400', delay: 0.5 },
  { icon: Shield, label: 'Security', desc: 'Vulnerability detection', color: 'text-red-400', delay: 0.55 },
  { icon: Activity, label: 'Performance', desc: 'Load & stress tests', color: 'text-green-400', delay: 0.6 },
  { icon: Sparkles, label: 'Smart AI', desc: 'Detects patterns', color: 'text-purple-400', delay: 0.65 },
];

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-8">
      {/* Animated icon */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 150, damping: 15 }}
        className="relative mb-8"
      >
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-2xl"
          animate={{ boxShadow: ['0 0 20px rgba(99,102,241,0.2)', '0 0 50px rgba(99,102,241,0.5)', '0 0 20px rgba(99,102,241,0.2)'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/20 flex items-center justify-center">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles className="w-9 h-9 text-indigo-400" />
          </motion.div>
        </div>

        {/* Orbiting dots */}
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: ['#6366f1', '#8b5cf6', '#06b6d4'][i],
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: Math.cos((i * 2 * Math.PI) / 3) * 44,
              y: Math.sin((i * 2 * Math.PI) / 3) * 44,
              rotate: 360,
            }}
            transition={{
              duration: 4 + i * 0.5,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 0.3,
            }}
          />
        ))}
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-xl font-semibold text-white mb-2"
      >
        Ready to Generate Tests
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-slate-400 text-sm max-w-sm mb-8 leading-relaxed"
      >
        Paste your code, API spec, or requirements on the left. TestGen AI will analyze it and generate comprehensive, production-ready test cases.
      </motion.p>

      {/* Feature grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-sm">
        {FEATURES.map(({ icon: Icon, label, desc, color, delay }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay, type: 'spring', stiffness: 200, damping: 20 }}
            whileHover={{ scale: 1.05, y: -2, transition: { duration: 0.15 } }}
            className="glass rounded-xl p-3 text-left cursor-default"
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: delay + 1 }}
            >
              <Icon className={`w-4 h-4 ${color} mb-2`} />
            </motion.div>
            <div className="text-xs font-medium text-white">{label}</div>
            <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
          </motion.div>
        ))}
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="flex items-center gap-6 mt-8 text-center"
      >
        {[
          { value: '8–15', label: 'Tests per run' },
          { value: '5', label: 'Test types' },
          { value: '7', label: 'Languages' },
        ].map(({ value, label }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9 + i * 0.1, type: 'spring' }}
          >
            <div className="text-lg font-bold gradient-text">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
