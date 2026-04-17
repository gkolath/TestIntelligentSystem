'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Clock, User } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { api } from '@/lib/api';
import { formatDuration, stabilityColor, timeAgo, cn } from '@/lib/utils';

export default function ExplorerPage() {
  const [tests, setTests] = useState<unknown[]>([]);
  const [suites, setSuites] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [suiteFilter, setSuiteFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTests = () => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (suiteFilter) params.suite = suiteFilter;
    api.getTests(params).then(t => setTests(t as unknown[])).finally(() => setLoading(false));
  };

  useEffect(() => {
    api.getSuites().then(s => setSuites(s));
    fetchTests();
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchTests, 300);
    return () => clearTimeout(t);
  }, [search, statusFilter, suiteFilter]);

  const STATUS_FILTERS = [
    { label: 'All', value: '' },
    { label: 'Passed', value: 'passed' },
    { label: 'Failed', value: 'failed' },
    { label: 'Flaky', value: 'flaky' },
    { label: 'Skipped', value: 'skipped' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Test Explorer</h1>
        <p className="text-sm text-muted-foreground mt-1">Browse all test cases, filter by status, suite, and tags</p>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass rounded-xl p-4 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search tests..."
            className="w-full pl-9 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>

        <div className="flex items-center gap-1">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground mr-1" />
          {STATUS_FILTERS.map(f => (
            <button key={f.value} onClick={() => setStatusFilter(f.value)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                statusFilter === f.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent')}>
              {f.label}
            </button>
          ))}
        </div>

        {suites.length > 0 && (
          <select value={suiteFilter} onChange={e => setSuiteFilter(e.target.value)}
            className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">All Suites</option>
            {suites.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        )}

        <span className="text-xs text-muted-foreground ml-auto">{tests.length} tests</span>
      </motion.div>

      {/* Test Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Test</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Suite</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Stability</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Duration</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Run</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              Array(6).fill(0).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-5 py-4"><div className="h-4 bg-muted rounded w-48" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-muted rounded w-20" /></td>
                  <td className="px-4 py-4"><div className="h-5 bg-muted rounded w-16" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-muted rounded w-12" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-muted rounded w-12" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-muted rounded w-20" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-muted rounded w-24" /></td>
                </tr>
              ))
            ) : tests.map((test, idx) => {
              const tc = test as Record<string, unknown>;
              const tags = tc.tags as string[];
              return (
                <motion.tr key={tc.id as string} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                  className="hover:bg-accent/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="font-medium text-sm">{tc.name as string}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {tags.slice(0, 3).map(t => (
                          <span key={t} className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{t}</span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">{tc.suite as string}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={tc.status as string} size="sm" /></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full', (tc.stabilityScore as number) >= 90 ? 'bg-green-500' : (tc.stabilityScore as number) >= 75 ? 'bg-yellow-500' : 'bg-red-500')}
                          style={{ width: `${tc.stabilityScore as number}%` }} />
                      </div>
                      <span className={cn('text-xs font-semibold', stabilityColor(tc.stabilityScore as number))}>
                        {tc.stabilityScore as number}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDuration(tc.duration as number)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {tc.lastRunAt ? timeAgo(tc.lastRunAt as string) : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    {tc.owner ? (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                          <User className="w-3 h-3 text-primary" />
                        </div>
                        <span className="truncate max-w-24">{(tc.owner as string).split('@')[0]}</span>
                      </div>
                    ) : '—'}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {!loading && tests.length === 0 && (
          <div className="py-16 text-center text-muted-foreground text-sm">No tests match your filters</div>
        )}
      </motion.div>
    </div>
  );
}
