'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check, Shield, Zap, GitBranch, Box, Activity } from 'lucide-react';
import { TestCase, TestType, Priority } from '@/lib/types';

const TYPE_CONFIG: Record<TestType, { label: string; className: string; icon: React.ElementType }> = {
  unit: { label: 'Unit', className: 'badge-unit', icon: Box },
  integration: { label: 'Integration', className: 'badge-integration', icon: GitBranch },
  edge: { label: 'Edge Case', className: 'badge-edge', icon: Zap },
  security: { label: 'Security', className: 'badge-security', icon: Shield },
  performance: { label: 'Performance', className: 'badge-performance', icon: Activity },
};

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  high: { label: 'High', className: 'priority-high' },
  medium: { label: 'Medium', className: 'priority-medium' },
  low: { label: 'Low', className: 'priority-low' },
};

interface TestCardProps {
  test: TestCase;
  index: number;
}

export default function TestCard({ test, index }: TestCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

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
    <div
      className="test-card glass rounded-xl overflow-hidden border border-white/5 animate-fade-in-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Card Header */}
      <div
        className="flex items-start gap-3 p-4 cursor-pointer hover:bg-white/2 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Type Icon */}
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${typeConfig.className}`}>
          <TypeIcon className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-white truncate">{test.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{test.description}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="Copy test code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              {expanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </div>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeConfig.className}`}>
              {typeConfig.label}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityConfig.className}`}>
              {priorityConfig.label} Priority
            </span>
            {test.isEdgeCase && (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium badge-edge">
                Edge Case
              </span>
            )}
            <span className="text-xs text-slate-500">
              ~{test.estimatedCoverage}% coverage
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t border-white/5">
          {/* Scenario */}
          <div className="px-4 py-3 bg-black/20">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Scenario</div>
            <p className="text-sm text-slate-300 italic">{test.scenario}</p>
          </div>

          {/* Setup Code */}
          {test.setupCode && (
            <div className="px-4 py-3 border-t border-white/5">
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Setup</div>
              <pre className="text-xs text-slate-300 bg-black/30 rounded-lg p-3 overflow-x-auto font-mono leading-relaxed">
                {test.setupCode}
              </pre>
            </div>
          )}

          {/* Test Code */}
          <div className="px-4 py-3 border-t border-white/5">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Test Code</div>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/5"
              >
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="text-xs text-slate-200 bg-black/40 rounded-lg p-4 overflow-x-auto font-mono leading-relaxed border border-white/5">
              <code>{test.code}</code>
            </pre>
          </div>

          {/* Assertions */}
          <div className="px-4 py-3 border-t border-white/5">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Assertions</div>
            <ul className="space-y-1">
              {test.assertions.map((assertion, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                  <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                  {assertion}
                </li>
              ))}
            </ul>
          </div>

          {/* Tags */}
          {test.tags.length > 0 && (
            <div className="px-4 py-3 border-t border-white/5">
              <div className="flex flex-wrap gap-1.5">
                {test.tags.map(tag => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-400">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
