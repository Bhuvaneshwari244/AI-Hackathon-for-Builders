'use client';

import { useState, useCallback } from 'react';
import { Play, Square, CheckCircle2, XCircle, SkipForward, Clock, Zap } from 'lucide-react';
import { TestCase } from '@/lib/types';
import { simulateTestRun, TestRunResult, RunSummary, TestStatus } from '@/lib/test-runner';

interface TestRunnerProps {
  tests: TestCase[];
}

const STATUS_CONFIG: Record<TestStatus, { icon: React.ElementType; color: string; bg: string }> = {
  pass: { icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/10' },
  fail: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  skip: { icon: SkipForward, color: 'text-slate-400', bg: 'bg-slate-500/10' },
  pending: { icon: Clock, color: 'text-slate-600', bg: 'bg-transparent' },
};

export default function TestRunner({ tests }: TestRunnerProps) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Map<string, TestRunResult>>(new Map());
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [expandedFail, setExpandedFail] = useState<string | null>(null);

  const handleRun = useCallback(async () => {
    setRunning(true);
    setResults(new Map());
    setSummary(null);
    setCurrentIndex(0);

    const sum = await simulateTestRun(tests, (result, index) => {
      setResults(prev => new Map(prev).set(result.testId, result));
      setCurrentIndex(index + 1);
    });

    setSummary(sum);
    setRunning(false);
    setCurrentIndex(-1);
  }, [tests]);

  const handleStop = () => {
    setRunning(false);
    setCurrentIndex(-1);
  };

  const passRate = summary?.passRate ?? 0;
  const progressPct = running ? Math.round((currentIndex / tests.length) * 100) : (summary ? 100 : 0);

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex items-center gap-3">
        {!running ? (
          <button
            onClick={handleRun}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-all hover:-translate-y-0.5 shadow-lg shadow-green-500/20"
          >
            <Play className="w-3.5 h-3.5" />
            Run All Tests
          </button>
        ) : (
          <button
            onClick={handleStop}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-sm font-medium transition-colors"
          >
            <Square className="w-3.5 h-3.5" />
            Stop
          </button>
        )}
        <span className="text-xs text-slate-500">{tests.length} tests</span>
        {running && (
          <span className="text-xs text-indigo-400 animate-pulse">
            Running {currentIndex}/{tests.length}...
          </span>
        )}
      </div>

      {/* Progress bar */}
      {(running || summary) && (
        <div className="space-y-1">
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: summary
                  ? passRate >= 80 ? '#10b981' : passRate >= 60 ? '#f59e0b' : '#ef4444'
                  : '#6366f1',
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>{progressPct}% complete</span>
            {summary && <span>{summary.duration}ms total</span>}
          </div>
        </div>
      )}

      {/* Summary */}
      {summary && (
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Passed', value: summary.passed, color: 'text-green-400' },
            { label: 'Failed', value: summary.failed, color: 'text-red-400' },
            { label: 'Skipped', value: summary.skipped, color: 'text-slate-400' },
            { label: 'Pass Rate', value: `${summary.passRate}%`, color: passRate >= 80 ? 'text-green-400' : passRate >= 60 ? 'text-yellow-400' : 'text-red-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass rounded-lg p-2.5 text-center">
              <div className={`text-lg font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Test list */}
      <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
        {tests.map((test, i) => {
          const result = results.get(test.id);
          const isRunning = running && i === currentIndex - 1;
          const status: TestStatus = isRunning ? 'pending' : result?.status ?? 'pending';
          const cfg = STATUS_CONFIG[status];
          const Icon = cfg.icon;
          const isFailed = status === 'fail';

          return (
            <div key={test.id}>
              <div
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all ${cfg.bg} ${isFailed ? 'cursor-pointer hover:bg-red-500/15' : ''} ${isRunning ? 'border border-indigo-500/30 animate-pulse' : ''}`}
                onClick={() => isFailed && setExpandedFail(expandedFail === test.id ? null : test.id)}
              >
                {isRunning ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin flex-shrink-0" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${cfg.color}`} />
                )}
                <span className={`text-xs flex-1 truncate ${status === 'pending' && !isRunning ? 'text-slate-600' : 'text-slate-300'}`}>
                  {test.name}
                </span>
                {result && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Zap className="w-3 h-3 text-slate-600" />
                    <span className="text-xs text-slate-500">{result.duration}ms</span>
                  </div>
                )}
              </div>
              {/* Error details */}
              {isFailed && expandedFail === test.id && result?.errorMessage && (
                <div className="mx-3 mb-1 p-2.5 rounded-b-lg bg-red-950/40 border border-red-500/20 border-t-0">
                  <p className="text-xs text-red-300 font-medium mb-1">{result.errorMessage}</p>
                  {result.stackTrace && (
                    <pre className="text-xs text-slate-500 font-mono whitespace-pre-wrap">{result.stackTrace}</pre>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
