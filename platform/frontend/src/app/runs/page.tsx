'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, ChevronDown, Tag, Terminal, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { api } from '@/lib/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import { formatDuration, timeAgo, cn } from '@/lib/utils';

const TAG_OPTIONS = [
  { label: 'Smoke', value: '@smoke', color: 'bg-green-500/10 text-green-600 border-green-500/30' },
  { label: 'Critical', value: '@critical', color: 'bg-red-500/10 text-red-600 border-red-500/30' },
  { label: 'Regression', value: '@regression', color: 'bg-purple-500/10 text-purple-600 border-purple-500/30' },
  { label: 'E2E', value: '@e2e', color: 'bg-blue-500/10 text-blue-600 border-blue-500/30' },
  { label: 'API', value: '@api', color: 'bg-orange-500/10 text-orange-600 border-orange-500/30' },
];

interface LogLine { message: string; level: string; timestamp?: string; testName?: string }

export default function RunsPage() {
  const [runs, setRuns] = useState<unknown[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>(['@smoke']);
  const [environment, setEnvironment] = useState('staging');
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getRuns().then(r => setRuns(r as unknown[]));
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useWebSocket((msg) => {
    if (msg.type === 'run:log' && msg.runId === activeRunId) {
      setLogs(prev => [...prev, { message: msg.message as string, level: msg.level as string, testName: msg.testName as string }]);
      setProgress(p => Math.min(p + 8, 95));
    }
    if (msg.type === 'run:completed' && msg.runId === activeRunId) {
      setIsRunning(false);
      setProgress(100);
      api.getRuns().then(r => setRuns(r as unknown[]));
    }
    if (msg.type === 'run:test_done') {
      setProgress(p => Math.min(p + 12, 95));
    }
  });

  const triggerRun = async () => {
    if (selectedTags.length === 0) return;
    setLogs([]);
    setProgress(0);
    setIsRunning(true);
    const { runId } = await api.triggerRun(selectedTags, environment);
    setActiveRunId(runId);
    setRuns(prev => [{
      id: runId, name: `${selectedTags.join(', ')} Run`, status: 'running',
      tags: selectedTags, environment, startedAt: new Date().toISOString(),
      summary: { passed: 0, failed: 0, skipped: 0, flaky: 0, total: 0 }
    }, ...prev]);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Test Execution</h1>
        <p className="text-sm text-muted-foreground mt-1">Trigger runs, monitor progress, and review results</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Trigger Panel */}
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass rounded-xl p-5 space-y-5 h-fit">
          <h2 className="font-semibold">Configure Run</h2>

          {/* Tag selector */}
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-medium">SELECT TAGS</p>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map(t => (
                <button key={t.value} onClick={() => toggleTag(t.value)}
                  className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    selectedTags.includes(t.value) ? t.color + ' ring-1 ring-current' : 'border-border text-muted-foreground hover:bg-accent')}>
                  <Tag className="w-3 h-3" />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Environment */}
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-medium">ENVIRONMENT</p>
            <div className="flex gap-2">
              {['local', 'staging'].map(env => (
                <button key={env} onClick={() => setEnvironment(env)}
                  className={cn('flex-1 py-2 rounded-lg text-xs font-medium border transition-all capitalize',
                    environment === env ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-accent')}>
                  {env}
                </button>
              ))}
            </div>
          </div>

          {/* Progress */}
          {isRunning && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Running...</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <motion.div className="h-full bg-primary rounded-full"
                  animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
              </div>
            </div>
          )}

          {/* Run button */}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={triggerRun} disabled={isRunning || selectedTags.length === 0}
            className={cn('w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all',
              isRunning || selectedTags.length === 0
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'gradient-header text-white shadow-md hover:opacity-90')}>
            {isRunning ? <><Square className="w-4 h-4" />Running...</> : <><Play className="w-4 h-4" />Run {selectedTags.join(' + ')}</>}
          </motion.button>
        </motion.div>

        {/* Live Logs */}
        <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-3 glass rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
            <Terminal className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Live Execution Log</span>
            {isRunning && <div className="ml-auto flex items-center gap-1.5 text-xs text-blue-500"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />LIVE</div>}
          </div>
          <div className="h-72 overflow-y-auto p-4 font-mono text-xs space-y-0.5 bg-black/5 dark:bg-black/20">
            {logs.length === 0 ? (
              <p className="text-muted-foreground">Waiting for run to start...</p>
            ) : (
              <AnimatePresence initial={false}>
                {logs.map((log, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}
                    className={cn('log-line', `log-${log.level}`)}>
                    {log.message}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            <div ref={logsEndRef} />
          </div>
        </motion.div>
      </div>

      {/* Recent Runs Table */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold">Run History</h2>
        </div>
        <div className="divide-y divide-border">
          {runs.slice(0, 12).map((run) => {
            const r = run as Record<string, unknown>;
            const s = r.summary as Record<string, number>;
            return (
              <motion.div key={r.id as string} whileHover={{ backgroundColor: 'hsl(var(--accent) / 0.3)' }}
                className="flex items-center gap-4 px-6 py-3.5 cursor-pointer transition-colors">
                <StatusBadge status={r.status as string} size="sm" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{r.name as string}</p>
                  <p className="text-xs text-muted-foreground">{timeAgo(r.startedAt as string)} · {r.environment as string}</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1 text-green-500"><CheckCircle className="w-3 h-3" />{s?.passed ?? 0}</span>
                  <span className="flex items-center gap-1 text-red-500"><XCircle className="w-3 h-3" />{s?.failed ?? 0}</span>
                  <span className="flex items-center gap-1 text-yellow-500"><AlertTriangle className="w-3 h-3" />{s?.flaky ?? 0}</span>
                  <span className="text-muted-foreground">{s?.total ?? 0} total</span>
                  {r.duration && <span className="text-muted-foreground">{formatDuration(r.duration as number)}</span>}
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground rotate-[-90deg]" />
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
