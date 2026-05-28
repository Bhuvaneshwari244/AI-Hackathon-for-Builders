'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Filter, BarChart3, FileCode2, Lightbulb,
  Download, Play, Map, TrendingUp, AlertTriangle, ChevronRight
} from 'lucide-react';
import { GenerationResult, TestType, TEST_TYPE_LABELS } from '@/lib/types';
import AnimatedTestCard from './AnimatedTestCard';
import AnimatedCounter from './AnimatedCounter';
import TestRunner from './TestRunner';
import CoverageHeatmap from './CoverageHeatmap';
import ExportOptions from './ExportOptions';

interface ResultsPanelProps {
  result: GenerationResult;
  onShowHistory: () => void;
}

const TYPE_COLORS: Record<TestType, string> = {
  unit: '#6366f1',
  integration: '#06b6d4',
  edge: '#f59e0b',
  security: '#ef4444',
  performance: '#10b981',
};

type Tab = 'tests' | 'runner' | 'heatmap' | 'insights' | 'export';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'tests', label: 'Tests', icon: FileCode2 },
  { id: 'runner', label: 'Runner', icon: Play },
  { id: 'heatmap', label: 'Heatmap', icon: Map },
  { id: 'insights', label: 'Insights', icon: Lightbulb },
  { id: 'export', label: 'Export', icon: Download },
];

const tabVariants = {
  initial: { opacity: 0, y: 12, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.98 },
};

export default function ResultsPanel({ result, onShowHistory }: ResultsPanelProps) {
  const [activeFilter, setActiveFilter] = useState<TestType | 'all'>('all');
  const [activeTab, setActiveTab] = useState<Tab>('tests');

  const filteredTests = useMemo(() => {
    if (activeFilter === 'all') return result.testCases;
    return result.testCases.filter(t => t.type === activeFilter);
  }, [result.testCases, activeFilter]);

  const coverageColor = result.summary.estimatedCoverage >= 80
    ? '#10b981' : result.summary.estimatedCoverage >= 60
    ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col gap-4">

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Tests Generated', value: result.summary.total, suffix: undefined as string | undefined, color: 'text-white' },
          { label: 'Est. Coverage', value: result.summary.estimatedCoverage, suffix: '%', color: coverageColor },
          { label: 'Test Types', value: Object.values(result.summary.byType).filter(v => v > 0).length, suffix: undefined, color: 'text-white' },
        ].map(({ label, value, suffix, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: i * 0.09, type: 'spring', stiffness: 180, damping: 18 }}
            whileHover={{ scale: 1.04, transition: { duration: 0.15 } }}
            className="glass rounded-xl p-3 text-center cursor-default"
          >
            <div 
              className={color.startsWith('#') ? "text-2xl font-bold" : `text-2xl font-bold ${color}`}
              style={{ color: color.startsWith('#') ? color : undefined }}
            >
              <AnimatedCounter value={value} suffix={suffix} />
            </div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Distribution bars */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.28 }}
        className="glass rounded-xl p-3"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-medium text-slate-300">Distribution</span>
          </div>
          <span className="text-xs text-slate-500">{result.framework}</span>
        </div>
        <div className="space-y-1.5">
          {(Object.entries(result.summary.byType) as [TestType, number][])
            .filter(([, count]) => count > 0)
            .map(([type, count], i) => (
              <div key={type} className="flex items-center gap-2">
                <span className="text-xs text-slate-400 w-20 flex-shrink-0">{TEST_TYPE_LABELS[type]}</span>
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / result.summary.total) * 100}%` }}
                    transition={{ duration: 0.9, delay: 0.35 + i * 0.1, ease: [0.34, 1.56, 0.64, 1] }}
                    style={{ backgroundColor: TYPE_COLORS[type] }}
                  />
                </div>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="text-xs text-slate-400 w-4 text-right"
                >
                  {count}
                </motion.span>
              </div>
            ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.38 }}
        className="flex gap-1 glass rounded-xl p-1 overflow-x-auto"
      >
        {TABS.map(({ id, label, icon: Icon }) => (
          <motion.button
            key={id}
            onClick={() => setActiveTab(id)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            className={`relative flex-shrink-0 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
              activeTab === id ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {activeTab === id && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-indigo-600 rounded-lg"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5" />
              {label}
            </span>
          </motion.button>
        ))}
      </motion.div>

      {/* Tab Content with AnimatePresence */}
      <AnimatePresence mode="wait">

        {/* Tests Tab */}
        {activeTab === 'tests' && (
          <motion.div 
            key="tests" 
            variants={tabVariants} 
            initial="initial" 
            animate="animate" 
            exit="exit" 
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-3"
          >
            {/* Filter pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-2 flex-wrap"
            >
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              {(['all', ...Object.keys(result.summary.byType).filter(t => (result.summary.byType as Record<string, number>)[t] > 0)] as (TestType | 'all')[]).map((type, i) => (
                <motion.button
                  key={type}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 300 }}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setActiveFilter(type)}
                  className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                    activeFilter === type ? 'text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                  style={activeFilter === type
                    ? { backgroundColor: type === 'all' ? '#4f46e5' : TYPE_COLORS[type as TestType] }
                    : {}}
                >
                  {type === 'all'
                    ? `All (${result.summary.total})`
                    : `${TEST_TYPE_LABELS[type as TestType]} (${(result.summary.byType as Record<string, number>)[type]})`}
                </motion.button>
              ))}
            </motion.div>

            {/* Test cards with stagger */}
            <AnimatePresence mode="popLayout">
              {filteredTests.map((test, i) => (
                <AnimatedTestCard key={test.id} test={test} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Runner Tab */}
        {activeTab === 'runner' && (
          <motion.div key="runner" variants={tabVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
            <div className="glass rounded-xl p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  <Play className="w-4 h-4 text-green-400" />
                </motion.div>
                <span className="text-sm font-medium text-white">Test Runner Simulation</span>
                <span className="text-xs text-slate-500 ml-auto">Simulates real execution</span>
              </div>
              <TestRunner tests={result.testCases} />
            </div>
          </motion.div>
        )}

        {/* Heatmap Tab */}
        {activeTab === 'heatmap' && (
          <motion.div key="heatmap" variants={tabVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
            <div className="glass rounded-xl p-4 border border-white/5">
              <CoverageHeatmap result={result} />
            </div>
          </motion.div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <motion.div key="insights" variants={tabVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }} className="flex flex-col gap-3">
            {result.analysisInsights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 }}
                className="glass rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}>
                    <Lightbulb className="w-4 h-4 text-yellow-400" />
                  </motion.div>
                  <span className="text-sm font-medium text-white">Code Analysis</span>
                </div>
                <div className="space-y-2">
                  {result.analysisInsights.map((insight, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.07 }}
                      className="flex items-start gap-2.5 text-sm text-slate-300"
                    >
                      <ChevronRight className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                      {insight}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {result.summary.criticalPaths.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="glass rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-medium text-white">Critical Paths Covered</span>
                </div>
                <div className="space-y-2">
                  {result.summary.criticalPaths.map((path, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.18 + i * 0.07 }}
                      className="flex items-start gap-2.5 text-sm text-slate-300"
                    >
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2 + i * 0.07, type: 'spring' }}
                        className="text-green-400 flex-shrink-0"
                      >✓</motion.span>
                      {path}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {result.summary.suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="glass rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-medium text-white">Recommendations</span>
                </div>
                <div className="space-y-2">
                  {result.summary.suggestions.map((s, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.28 + i * 0.07 }}
                      className="flex items-start gap-2.5 text-sm text-slate-300"
                    >
                      <span className="text-yellow-400 flex-shrink-0 text-xs mt-1">→</span>
                      {s}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Export Tab */}
        {activeTab === 'export' && (
          <motion.div key="export" variants={tabVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.3 }}>
            <ExportOptions result={result} />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
