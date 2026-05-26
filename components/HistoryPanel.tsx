'use client';

import { useState, useEffect } from 'react';
import { Clock, Trash2, RotateCcw, ChevronRight, X } from 'lucide-react';
import { getHistory, deleteHistoryEntry, clearHistory, HistoryEntry } from '@/lib/storage';
import { GenerationResult } from '@/lib/types';

interface HistoryPanelProps {
  onRestore: (result: GenerationResult) => void;
}

const LANG_EMOJI: Record<string, string> = {
  typescript: '🔷', javascript: '🟡', python: '🐍',
  java: '☕', go: '🐹', rust: '🦀', csharp: '💜',
};

export default function HistoryPanel({ onRestore }: HistoryPanelProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleDelete = (id: string) => {
    deleteHistoryEntry(id);
    setHistory(getHistory());
  };

  const handleClear = () => {
    if (confirmClear) {
      clearHistory();
      setHistory([]);
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Clock className="w-8 h-8 text-slate-600 mb-3" />
        <p className="text-sm text-slate-400">No history yet</p>
        <p className="text-xs text-slate-600 mt-1">Generated tests will appear here</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{history.length} saved sessions</span>
        <button
          onClick={handleClear}
          className={`text-xs px-2 py-1 rounded transition-colors ${
            confirmClear
              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
              : 'text-slate-500 hover:text-red-400'
          }`}
        >
          {confirmClear ? 'Click again to confirm' : 'Clear all'}
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {history.map(entry => (
          <div
            key={entry.id}
            className="glass rounded-xl p-3 border border-white/5 hover:border-white/10 transition-all group"
          >
            <div className="flex items-start gap-3">
              <div className="text-lg flex-shrink-0 mt-0.5">
                {LANG_EMOJI[entry.language] || '📄'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-white truncate">
                    {entry.inputPreview}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-500">{entry.framework}</span>
                  <span className="text-slate-700">·</span>
                  <span className="text-xs text-slate-500">{entry.result.summary.total} tests</span>
                  <span className="text-slate-700">·</span>
                  <span className="text-xs text-slate-500">{entry.result.summary.estimatedCoverage}% coverage</span>
                  <span className="text-slate-700">·</span>
                  <span className="text-xs text-slate-600">
                    {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onRestore(entry.result)}
                  className="p-1.5 rounded-lg hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 transition-colors"
                  title="Restore this session"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                  title="Delete"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Type breakdown */}
            <div className="flex gap-1 mt-2">
              {(Object.entries(entry.result.summary.byType) as [string, number][])
                .filter(([, count]) => count > 0)
                .map(([type, count]) => (
                  <span
                    key={type}
                    className={`text-xs px-1.5 py-0.5 rounded badge-${type}`}
                  >
                    {count} {type}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
