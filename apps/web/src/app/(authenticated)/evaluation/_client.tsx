'use client';

// ISR: 300 秒增量静态再生，评估数据按需运行变化极低频
export const revalidate = 300;

import { useCallback, useEffect, useState } from 'react';

interface EvalResult {
  id: string;
  question: string;
  category: string;
  answer: string;
  accuracy: number | null;
  completeness: number | null;
  relevance: number | null;
  sources: string | null;
  rejected: boolean;
}

interface EvalRun {
  id: string;
  createdAt: string;
  model: string;
  totalQuestions: number;
  status: string;
  completedCount: number;
  averageAccuracy: number;
  averageCompleteness: number;
  averageRelevance: number;
  rejectionRate: number;
  totalSources: number;
  results: EvalResult[];
}

function MetricCards({ run }: { run: EvalRun }) {
  const avg = ((run.averageAccuracy + run.averageCompleteness + run.averageRelevance) / 3).toFixed(
    2,
  );
  const cards = [
    { label: '平均分', value: avg },
    { label: '准确性', value: run.averageAccuracy.toFixed(2) },
    { label: '完整性', value: run.averageCompleteness.toFixed(2) },
    { label: '拒绝率', value: `${(run.rejectionRate * 100).toFixed(0)}%` },
  ];
  return (
    <div className="flex gap-4 mb-6">
      {cards.map((m) => (
        <div
          key={m.label}
          className="flex-1 p-4 bg-card-bg border border-border-color rounded-lg text-center"
        >
          <span className="block text-xs text-text-secondary mb-1">{m.label}</span>
          <span className="text-xl font-bold text-text-primary">{m.value}</span>
        </div>
      ))}
    </div>
  );
}

function RadarChart({ results }: { results: EvalResult[] }) {
  const byCategory = new Map<
    string,
    { accuracy: number[]; completeness: number[]; relevance: number[] }
  >();
  for (const r of results) {
    if (r.rejected || r.accuracy == null) continue;
    const c = byCategory.get(r.category) ?? { accuracy: [], completeness: [], relevance: [] };
    c.accuracy.push(r.accuracy);
    c.completeness.push(r.completeness ?? 0);
    c.relevance.push(r.relevance ?? 0);
    byCategory.set(r.category, c);
  }
  const cats = Array.from(byCategory.keys());
  if (cats.length === 0) return null;

  const cx = 150,
    cy = 150,
    maxR = 120;
  const angles = [0, 120, 240].map((a) => (a * Math.PI) / 180);
  const labels = ['准确性', '完整性', '相关性'];
  const colors = ['#6366f1', '#34d399', '#f59e0b'];

  return (
    <div className="flex-1 p-4 bg-card-bg border border-border-color rounded-lg">
      <p className="text-sm font-medium text-text-primary mb-2">按类别评分（雷达图）</p>
      <svg viewBox="0 0 340 300" width="100%" height="300">
        {[0.25, 0.5, 0.75, 1.0].map((lvl) => (
          <polygon
            key={lvl}
            points={angles
              .map(
                (a) =>
                  `${String(cx + maxR * lvl * Math.cos(a))},${String(cy + maxR * lvl * Math.sin(a))}`,
              )
              .join(' ')}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="1"
          />
        ))}
        {angles.map((a, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + maxR * Math.cos(a)}
            y2={cy + maxR * Math.sin(a)}
            stroke="var(--border-color)"
          />
        ))}
        {labels.map((label, i) => (
          <text
            key={label}
            x={cx + (maxR + 18) * Math.cos(angles[i])}
            y={cy + (maxR + 18) * Math.sin(angles[i])}
            textAnchor="middle"
            fontSize="11"
            fill="var(--text-secondary)"
          >
            {label}
          </text>
        ))}
        {cats.map((cat, ci) => {
          const d = byCategory.get(cat);
          if (!d) return null;
          const vals = [
            d.accuracy.reduce((a, b) => a + b, 0) / d.accuracy.length,
            d.completeness.reduce((a, b) => a + b, 0) / d.completeness.length,
            d.relevance.reduce((a, b) => a + b, 0) / d.relevance.length,
          ];
          return (
            <polygon
              key={cat}
              points={angles
                .map(
                  (a, i) =>
                    `${String(cx + maxR * vals[i] * Math.cos(a))},${String(cy + maxR * vals[i] * Math.sin(a))}`,
                )
                .join(' ')}
              fill={colors[ci % colors.length]}
              opacity="0.2"
              stroke={colors[ci % colors.length]}
              strokeWidth="2"
            />
          );
        })}
      </svg>
      <div className="flex gap-3 mt-2 flex-wrap">
        {cats.map((cat, ci) => (
          <span key={cat} className="flex items-center gap-1 text-xs text-text-secondary">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: colors[ci % colors.length] }}
            />
            {cat}
          </span>
        ))}
      </div>
    </div>
  );
}

function SourceChart({ results }: { results: EvalResult[] }) {
  const freq = new Map<string, number>();
  for (const r of results) {
    if (r.sources) {
      for (const s of JSON.parse(r.sources) as Array<{ documentTitle: string }>) {
        freq.set(s.documentTitle, (freq.get(s.documentTitle) ?? 0) + 1);
      }
    }
  }
  const sorted = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCount = sorted[0]?.[1] ?? 1;

  return (
    <div className="flex-1 p-4 bg-card-bg border border-border-color rounded-lg">
      <p className="text-sm font-medium text-text-primary mb-2">来源引用频次 (Top 5)</p>
      {sorted.length === 0 && (
        <p className="text-center text-text-tertiary text-sm py-4">暂无数据</p>
      )}
      {sorted.map(([title, count]) => (
        <div key={title} className="flex items-center gap-2 mb-2 text-xs">
          <span className="w-20 truncate text-text-secondary shrink-0">{title}</span>
          <div className="flex-1 h-4 bg-bg-secondary rounded overflow-hidden">
            <div
              className="h-full rounded bg-accent"
              style={{ width: `${String((count / maxCount) * 100)}%` }}
            />
          </div>
          <span className="w-6 text-right text-text-primary">{count}</span>
        </div>
      ))}
    </div>
  );
}

function ResultList({ results }: { results: EvalResult[] }) {
  return (
    <div className="p-4 bg-card-bg border border-border-color rounded-lg">
      <p className="text-sm font-medium text-text-primary mb-2">问题列表</p>
      {results.map((r) => (
        <div
          key={r.id}
          className="flex items-center gap-2 py-1.5 text-sm border-b border-border-color/50 last:border-b-0"
        >
          <span className="text-xs text-text-tertiary shrink-0">[{r.category}]</span>
          <span className="flex-1 text-text-primary truncate">{r.question}</span>
          <span
            className={`text-xs px-2 py-0.5 rounded shrink-0 ${r.rejected ? 'bg-error/10 text-error' : 'bg-success/10 text-success'}`}
          >
            {r.rejected ? '已拒' : (r.accuracy ?? 0).toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function EvaluationDashboard() {
  const [runs, setRuns] = useState<EvalRun[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRuns = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('hr_rag_token') : null;
    const res = await fetch('/api/eval/runs', {
      headers: { Authorization: `Bearer ${token ?? ''}` },
    });
    const rawData = (await res.json()) as unknown;
    const data: EvalRun[] = Array.isArray(rawData) ? (rawData as EvalRun[]) : [];
    setRuns(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchRuns();
  }, [fetchRuns]);

  const latest = runs.find((r) => r.status === 'running') ?? runs[0];

  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-text-tertiary text-sm">
        加载中...
      </div>
    );

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">评估概览</h1>
        <span className="text-xs text-text-tertiary">
          运行评估：终端执行 <code className="px-1 py-0.5 bg-bg-secondary rounded">pnpm eval</code>
        </span>
      </div>
      {runs.length === 0 ? (
        <p className="text-center text-text-tertiary py-12">
          暂无评估数据，请在终端运行{' '}
          <code className="px-1 py-0.5 bg-bg-secondary rounded">pnpm eval</code>
        </p>
      ) : (
        <>
          <MetricCards run={latest} />
          <div className="flex gap-4 mb-6">
            <RadarChart results={latest.results} />
            <SourceChart results={latest.results} />
          </div>
          <ResultList results={latest.results} />
        </>
      )}
    </div>
  );
}
