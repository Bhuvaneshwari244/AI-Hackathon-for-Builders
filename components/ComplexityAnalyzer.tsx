'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, TrendingUp } from 'lucide-react';

interface ComplexityAnalyzerProps {
  code: string;
  inputMode: string;
}

interface ComplexityMetric {
  label: string;
  score: number; // 0-100
  level: 'low' | 'medium' | 'high' | 'critical';
  detail: string;
}

function analyzeComplexity(code: string, mode: string) {
  const lines = code.split('\n').filter(l => l.trim()).length;
  const chars = code.length;

  // Cyclomatic complexity indicators
  const branches = (code.match(/\bif\b|\belse\b|\bswitch\b|\bcase\b|\bfor\b|\bwhile\b|\bcatch\b|\?\s/g) || []).length;
  const functions = (code.match(/function\s+\w+|=>\s*{|def\s+\w+|func\s+\w+/g) || []).length;
  const asyncOps = (code.match(/async|await|Promise|\.then\(|\.catch\(/g) || []).length;
  const nestedDepth = Math.max(...code.split('\n').map(l => (l.match(/^\s+/)?.[0]?.length ?? 0) / 2), 0);
  const hasAuth = /auth|token|jwt|password|session/i.test(code);
  const hasDB = /db\.|database|query|sql|mongoose|prisma/i.test(code);
  const hasHTTP = /fetch|axios|http|request|response/i.test(code);

  const cyclomaticScore = Math.min(100, (branches / Math.max(functions, 1)) * 20);
  const sizeScore = Math.min(100, (lines / 50) * 100);
  const asyncScore = Math.min(100, asyncOps * 15);
  const depthScore = Math.min(100, nestedDepth * 20);
  const riskScore = Math.min(100, (hasAuth ? 30 : 0) + (hasDB ? 25 : 0) + (hasHTTP ? 20 : 0) + (branches * 3));

  const getLevel = (score: number): ComplexityMetric['level'] =>
    score >= 75 ? 'critical' : score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low';

  const metrics: ComplexityMetric[] = [
    {
      label: 'Cyclomatic Complexity',
      score: Math.round(cyclomaticScore),
      level: getLevel(cyclomaticScore),
      detail: `${branches} branches across ${Math.max(functions, 1)} function(s)`,
    },
    {
      label: 'Code Size',
      score: Math.round(sizeScore),
      level: getLevel(sizeScore),
      detail: `${lines} lines, ${chars} characters`,
    },
    {
      label: 'Async Complexity',
      score: Math.round(asyncScore),
      level: getLevel(asyncScore),
      detail: `${asyncOps} async operation(s) detected`,
    },
    {
      label: 'Nesting Depth',
      score: Math.round(depthScore),
      level: getLevel(depthScore),
      detail: `Max depth ~${Math.round(nestedDepth)} levels`,
    },
    {
      label: 'Risk Surface',
      score: Math.round(riskScore),
      level: getLevel(riskScore),
      detail: [hasAuth && 'auth', hasDB && 'database', hasHTTP && 'HTTP'].filter(Boolean).join(', ') || 'minimal',
    },
  ];

  const overall = Math.round(metrics.reduce((s, m) => s + m.score, 0) / metrics.length);
  const testPriority = overall >= 60 ? 'Critical — test thoroughly' : overall >= 35 ? 'Moderate — standard coverage' : 'Low — basic tests sufficient';

  return { metrics, overall, testPriority, lines, functions: Math.max(functions, 1) };
}

const LEVEL_CONFIG = {
  low: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: CheckCircle2, label: 'Low' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: Info, label: 'Medium' },
  high: { color: '#f97316', bg: 'rgba(249,115,22,0.1)', icon: AlertTriangle, label: 'High' },
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: AlertTriangle, label: 'Critical' },
};

export default function ComplexityAnalyzer({ code, inputMode }: ComplexityAnalyzerProps) {
  const analysis = useMemo(() => analyzeComplexity(code, inputMode), [code, inputMode]);

  if (!code.trim() || code.length < 50) return null;

  const overallLevel = analysis.overall >= 75 ? 'critical' : analysis.overall >= 50 ? 'high' : analysis.overall >= 25 ? 'medium' : 'low';
  const overallConfig = LEVEL_CONFIG[overallLevel];
  const OverallIcon = overallConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.35 }}
      className="glass rounded-xl overflow-hidden border"
      style={{ borderColor: `${overallConfig.color}30` }}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b" style={{ borderColor: 'var(--border)', background: `${overallConfig.color}08` }}>
        <TrendingUp className="w-4 h-4" style={{ color: overallConfig.color }} />
        <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Code Complexity Analysis</span>
        <div className="ml-auto flex items-center gap-2">
          <OverallIcon className="w-3.5 h-3.5" style={{ color: overallConfig.color }} />
          <span className="text-xs font-semibold" style={{ color: overallConfig.color }}>
            {overallConfig.label} ({analysis.overall}/100)
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {/* Metrics */}
        {analysis.metrics.map((metric, i) => {
          const cfg = LEVEL_CONFIG[metric.level];
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{metric.label}</span>
                <span className="text-xs" style={{ color: cfg.color }}>{metric.detail}</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${metric.score}%` }}
                  transition={{ duration: 0.7, delay: i * 0.08, ease: 'easeOut' }}
                  style={{ backgroundColor: cfg.color }}
                />
              </div>
            </motion.div>
          );
        })}

        {/* Test priority recommendation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center gap-2 pt-1 mt-1 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Recommendation:</span>
          <span className="text-xs font-medium" style={{ color: overallConfig.color }}>{analysis.testPriority}</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
