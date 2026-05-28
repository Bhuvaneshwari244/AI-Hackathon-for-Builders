'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, Code2, Shield, Zap } from 'lucide-react';

interface Stat {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ElementType;
  color: string;
}

export default function StatsBar() {
  const [stats, setStats] = useState<Stat[]>(() => {
    // Initialize from localStorage
    if (typeof window === 'undefined') {
      return [
        { label: 'Tests Generated', value: 0, icon: Code2, color: 'text-indigo-400' },
        { label: 'Security Tests', value: 0, icon: Shield, color: 'text-red-400' },
        { label: 'Avg Coverage', value: 0, suffix: '%', icon: TrendingUp, color: 'text-green-400' },
        { label: 'Sessions', value: 0, icon: Zap, color: 'text-yellow-400' },
      ];
    }

    try {
      const raw = localStorage.getItem('testgen_history');
      const history = raw ? JSON.parse(raw) : [];
      if (history.length === 0) {
        return [
          { label: 'Tests Generated', value: 0, icon: Code2, color: 'text-indigo-400' },
          { label: 'Security Tests', value: 0, icon: Shield, color: 'text-red-400' },
          { label: 'Avg Coverage', value: 0, suffix: '%', icon: TrendingUp, color: 'text-green-400' },
          { label: 'Sessions', value: 0, icon: Zap, color: 'text-yellow-400' },
        ];
      }

      let totalTests = 0;
      let totalSecurity = 0;
      let totalCoverage = 0;

      history.forEach((entry: { result: { summary: { total: number; byType: Record<string, number>; estimatedCoverage: number } } }) => {
        totalTests += entry.result.summary.total;
        totalSecurity += entry.result.summary.byType.security || 0;
        totalCoverage += entry.result.summary.estimatedCoverage;
      });

      return [
        { label: 'Tests Generated', value: totalTests, icon: Code2, color: 'text-indigo-400' },
        { label: 'Security Tests', value: totalSecurity, icon: Shield, color: 'text-red-400' },
        { label: 'Avg Coverage', value: Math.round(totalCoverage / history.length), suffix: '%', icon: TrendingUp, color: 'text-green-400' },
        { label: 'Sessions', value: history.length, icon: Zap, color: 'text-yellow-400' },
      ];
    } catch {
      return [
        { label: 'Tests Generated', value: 0, icon: Code2, color: 'text-indigo-400' },
        { label: 'Security Tests', value: 0, icon: Shield, color: 'text-red-400' },
        { label: 'Avg Coverage', value: 0, suffix: '%', icon: TrendingUp, color: 'text-green-400' },
        { label: 'Sessions', value: 0, icon: Zap, color: 'text-yellow-400' },
      ];
    }
  });

  if (stats[3].value === 0) return null;

  return (
    <div className="border-b border-white/5 bg-black/10">
      <div className="max-w-7xl mx-auto px-6 py-2">
        <div className="flex items-center gap-6 overflow-x-auto">
          {stats.map(({ label, value, suffix, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-2 flex-shrink-0">
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              <span className={`text-sm font-semibold ${color}`}>
                {value.toLocaleString()}{suffix}
              </span>
              <span className="text-xs text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
