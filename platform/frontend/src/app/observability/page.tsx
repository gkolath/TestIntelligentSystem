'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Search, Filter, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { TrendChart } from '@/components/charts/TrendChart';
import { PassRateChart } from '@/components/charts/PassRateChart';
import { cn } from '@/lib/utils';

const LEVEL_COLORS: Record<string, string> = {
  info: 'text-foreground/80', warn: 'text-yellow-500', error: 'text-red-400', debug: 'text-muted-foreground',
};
const LEVEL_BG: Record<string, string> = {
  info: 'bg-foreground/5', warn: 'bg-yellow-500/10', error: 'bg-red-500/10', debug: 'bg-transparent',
};

export default function ObservabilityPage() {
  const [logs, setLogs] = useState<unknown[]>([]);
  const [metrics, setMetrics] = useState<unknown[]>([]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchLogs = () => {
    const params: Record<string, string> = { limit: '100' };
    if (search) params.search = search;
    if (levelFilter !== 'all') params.level = levelFilter;
    api.getLogs(params).then(l => setLogs(l as unknown[]));
  };

  useEffect(() => {
    Promise.all([api.getMetrics(), api.getLogs({ limit: '100' })])
      .then(([m, l]) => { setMetrics(m as unknown[]); setLogs(l as unknown[]); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchLogs, 300);
    return () => clearTimeout(t);
  }, [search, levelFilter]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, [autoRefresh, search, levelFilter]);

  const LEVELS = ['all', 'info', 'warn', 'error', 'debug'];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-500/10"><Activity className="w-6 h-6 text-blue-500" /></div>
          <div>
            <h1 className="text-2xl font-bold">Observability</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Metrics, logs, and execution traces</p>
          </div>
        </div>
      </motion.div>

      {/* Metrics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="glass rounded-xl p-5">
          <h2 className="font-semibold text-sm mb-1">Execution Volume (14d)</h2>
          <p className="text-xs text-muted-foreground mb-4">Daily test counts by outcome</p>
          {!loading && <TrendChart data={metrics as Array<{date:string;passed:number;failed:number;flaky:number}>} />}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="glass rounded-xl p-5">
          <h2 className="font-semibold text-sm mb-1">Pass Rate History</h2>
          <p className="text-xs text-muted-foreground mb-4">Daily pass rate vs 90% target</p>
          {!loading && <PassRateChart data={metrics as Array<{date:string;passRate:number}>} />}
        </motion.div>
      </div>

      {/* Log Stream */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass rounded-xl overflow-hidden">
        {/* Log Controls */}
        <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-border bg-muted/20">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search logs..."
              className="w-full pl-8 pr-3 py-2 bg-background border border-border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary/30" />
          </div>

          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-muted-foreground mr-1" />
            {LEVELS.map(l => (
              <button key={l} onClick={() => setLevelFilter(l)}
                className={cn('px-2.5 py-1.5 rounded-md text-xs font-medium transition-all capitalize',
                  levelFilter === l ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent')}>
                {l}
              </button>
            ))}
          </div>

          <button onClick={() => setAutoRefresh(a => !a)}
            className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              autoRefresh ? 'bg-blue-500/10 text-blue-500' : 'text-muted-foreground hover:bg-accent')}>
            <RefreshCw className={cn('w-3.5 h-3.5', autoRefresh && 'animate-spin')} />
            {autoRefresh ? 'Auto-refreshing' : 'Auto-refresh'}
          </button>

          <span className="text-xs text-muted-foreground ml-auto">{logs.length} entries</span>
        </div>

        {/* Log Lines */}
        <div className="h-[480px] overflow-y-auto font-mono text-xs divide-y divide-border/50">
          {logs.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">No logs found</div>
          ) : (
            logs.map((log, i) => {
              const l = log as Record<string, unknown>;
              return (
                <div key={l.id as string || i} className={cn('flex gap-4 px-5 py-2.5 hover:bg-accent/20 transition-colors', LEVEL_BG[l.level as string])}>
                  <span className="text-muted-foreground shrink-0 w-20 overflow-hidden text-ellipsis">
                    {new Date(l.timestamp as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className={cn('uppercase text-[10px] font-bold shrink-0 w-10 pt-px', LEVEL_COLORS[l.level as string])}>
                    {l.level as string}
                  </span>
                  {l.source && <span className="text-muted-foreground/60 shrink-0 w-20 truncate">[{l.source as string}]</span>}
                  <span className={cn('flex-1', LEVEL_COLORS[l.level as string])}>{l.message as string}</span>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
}
