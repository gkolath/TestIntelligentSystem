'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Zap, AlertTriangle, Clock, Play } from 'lucide-react';
import { MetricCard } from '@/components/shared/MetricCard';
import { TrendChart } from '@/components/charts/TrendChart';
import { PassRateChart } from '@/components/charts/PassRateChart';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { api } from '@/lib/api';
import { formatDuration, timeAgo, formatDate } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Record<string, unknown> | null>(null);
  const [trend, setTrend] = useState<unknown[]>([]);
  const [runs, setRuns] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboardMetrics(), api.getMetrics(), api.getRuns()])
      .then(([m, t, r]) => {
        setMetrics(m as Record<string, unknown>);
        setTrend(t as unknown[]);
        setRuns((r as unknown[]).slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const m = metrics!;

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Quality Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Real-time platform health · Last updated {m.lastRunAt ? timeAgo(m.lastRunAt as string) : 'never'}
            </p>
          </div>
          <Link href="/runs">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-4 py-2 gradient-header text-white rounded-lg text-sm font-medium shadow-md hover:opacity-90 transition-opacity">
              <Play className="w-4 h-4" />
              Run Tests
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Tests" value={m.totalTests as number} icon={CheckCircle}
          subtitle="Across all suites" color="default" delay={0} trend={m.trend as 'up'|'down'|'stable'} />
        <MetricCard title="Pass Rate" value={`${m.passRate as number}%`} icon={Zap}
          subtitle="Latest run" color="success" delay={0.05}
          trend={(m.passRate as number) >= 90 ? 'up' : 'down'}
          trendLabel={(m.passRate as number) >= 90 ? 'Above target' : 'Below 90% target'} />
        <MetricCard title="Failures" value={m.totalFailures as number} icon={XCircle}
          subtitle="Active failures" color={(m.totalFailures as number) > 0 ? 'danger' : 'success'} delay={0.1}
          trend={(m.totalFailures as number) === 0 ? 'stable' : 'down'} trendLabel={(m.totalFailures as number) === 0 ? 'All passing' : 'Need attention'} />
        <MetricCard title="Flaky Tests" value={m.flakyTests as number} icon={AlertTriangle}
          subtitle="Unstable tests" color={(m.flakyTests as number) > 0 ? 'warning' : 'success'} delay={0.15}
          trend={(m.flakyTests as number) === 0 ? 'stable' : 'down'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass rounded-xl p-6">
          <h2 className="font-semibold text-sm mb-1">Execution Trends</h2>
          <p className="text-xs text-muted-foreground mb-4">Passed / Failed / Flaky over 14 days</p>
          <TrendChart data={trend as Array<{date:string;passed:number;failed:number;flaky:number}>} />
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="glass rounded-xl p-6">
          <h2 className="font-semibold text-sm mb-1">Pass Rate Trend</h2>
          <p className="text-xs text-muted-foreground mb-4">14-day history vs 90% target</p>
          <PassRateChart data={trend as Array<{date:string;passRate:number}>} />
        </motion.div>
      </div>

      {/* Recent Runs */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold">Recent Runs</h2>
          <Link href="/runs" className="text-xs text-primary hover:underline">View all →</Link>
        </div>
        <div className="space-y-2">
          {runs.map((run) => {
            const r = run as Record<string, unknown>;
            const summary = r.summary as Record<string, number>;
            return (
              <Link key={r.id as string} href={`/runs/${r.id}`}>
                <motion.div whileHover={{ x: 2 }}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer">
                  <StatusBadge status={r.status as string} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{r.name as string}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(r.startedAt as string)} · {r.environment as string}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0">
                    <span className="text-green-500 font-medium">{summary?.passed ?? 0} ✓</span>
                    {(summary?.failed ?? 0) > 0 && <span className="text-red-500 font-medium">{summary.failed} ✗</span>}
                    {(summary?.flaky ?? 0) > 0 && <span className="text-yellow-500 font-medium">{summary.flaky} ⚠</span>}
                    {r.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDuration(r.duration as number)}</span>}
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-10 bg-muted rounded w-64" />
      <div className="grid grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-muted rounded-xl" />)}</div>
      <div className="grid grid-cols-3 gap-6"><div className="col-span-2 h-80 bg-muted rounded-xl" /><div className="h-80 bg-muted rounded-xl" /></div>
      <div className="h-64 bg-muted rounded-xl" />
    </div>
  );
}
