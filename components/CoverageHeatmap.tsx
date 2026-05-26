'use client';

import { GenerationResult, TestType } from '@/lib/types';

interface CoverageHeatmapProps {
  result: GenerationResult;
}

const COVERAGE_AREAS = [
  { id: 'happy_path', label: 'Happy Path', description: 'Normal successful flows' },
  { id: 'error_handling', label: 'Error Handling', description: 'Exception and error cases' },
  { id: 'boundary', label: 'Boundary Values', description: 'Min/max/edge inputs' },
  { id: 'security', label: 'Security', description: 'Attack vectors & auth' },
  { id: 'concurrency', label: 'Concurrency', description: 'Race conditions & async' },
  { id: 'performance', label: 'Performance', description: 'Speed & resource usage' },
  { id: 'integration', label: 'Integration', description: 'Component interactions' },
  { id: 'data_validation', label: 'Data Validation', description: 'Input sanitization' },
];

function getCoverageScore(area: string, result: GenerationResult): number {
  const byType = result.summary.byType as Record<TestType, number>;
  const total = result.summary.total;
  if (total === 0) return 0;

  const scores: Record<string, number> = {
    happy_path: Math.min(100, ((byType.unit || 0) / total) * 200 + 30),
    error_handling: Math.min(100, ((byType.edge || 0) / total) * 150 + ((byType.unit || 0) / total) * 50),
    boundary: Math.min(100, ((byType.edge || 0) / total) * 250),
    security: Math.min(100, ((byType.security || 0) / total) * 300),
    concurrency: Math.min(100, ((byType.performance || 0) / total) * 150 + ((byType.integration || 0) / total) * 50),
    performance: Math.min(100, ((byType.performance || 0) / total) * 300),
    integration: Math.min(100, ((byType.integration || 0) / total) * 300),
    data_validation: Math.min(100, ((byType.security || 0) / total) * 150 + ((byType.edge || 0) / total) * 100),
  };

  return Math.round(scores[area] || 0);
}

function getCoverageColor(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#f59e0b';
  if (score >= 30) return '#f97316';
  if (score > 0) return '#ef4444';
  return '#1e293b';
}

function getCoverageLabel(score: number): string {
  if (score >= 80) return 'Strong';
  if (score >= 60) return 'Good';
  if (score >= 30) return 'Partial';
  if (score > 0) return 'Weak';
  return 'None';
}

export default function CoverageHeatmap({ result }: CoverageHeatmapProps) {
  const areas = COVERAGE_AREAS.map(area => ({
    ...area,
    score: getCoverageScore(area.id, result),
  }));

  const avgScore = Math.round(areas.reduce((s, a) => s + a.score, 0) / areas.length);

  return (
    <div className="flex flex-col gap-4">
      {/* Overall score */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-white">Coverage Heatmap</div>
          <div className="text-xs text-slate-400 mt-0.5">Test coverage across critical areas</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold" style={{ color: getCoverageColor(avgScore) }}>
            {avgScore}%
          </div>
          <div className="text-xs text-slate-500">avg coverage</div>
        </div>
      </div>

      {/* Heatmap grid */}
      <div className="grid grid-cols-2 gap-2">
        {areas.map(area => (
          <div
            key={area.id}
            className="relative rounded-lg p-3 border border-white/5 overflow-hidden group"
            style={{ background: `${getCoverageColor(area.score)}15` }}
          >
            {/* Background fill */}
            <div
              className="absolute inset-0 opacity-10 transition-opacity group-hover:opacity-20"
              style={{
                background: getCoverageColor(area.score),
                width: `${area.score}%`,
              }}
            />
            <div className="relative">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-white">{area.label}</span>
                <span className="text-xs font-bold" style={{ color: getCoverageColor(area.score) }}>
                  {area.score}%
                </span>
              </div>
              <div className="text-xs text-slate-500 mb-2">{area.description}</div>
              {/* Mini bar */}
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${area.score}%`,
                    backgroundColor: getCoverageColor(area.score),
                  }}
                />
              </div>
              <div className="text-xs mt-1" style={{ color: getCoverageColor(area.score) }}>
                {getCoverageLabel(area.score)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-slate-500">
        {[
          { label: 'Strong (80%+)', color: '#10b981' },
          { label: 'Good (60%+)', color: '#f59e0b' },
          { label: 'Partial (30%+)', color: '#f97316' },
          { label: 'Weak', color: '#ef4444' },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
