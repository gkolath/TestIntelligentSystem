'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, AlertCircle, Zap, TrendingDown, Wrench, BrainCircuit, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { stabilityColor, cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

const INSIGHT_ICONS: Record<string, React.ElementType> = {
  failure_summary: AlertCircle,
  flaky_pattern: TrendingDown,
  fix_suggestion: Wrench,
  test_recommendation: Zap,
};

const INSIGHT_COLORS: Record<string, string> = {
  failure_summary: 'border-red-500/20 bg-red-500/5',
  flaky_pattern: 'border-yellow-500/20 bg-yellow-500/5',
  fix_suggestion: 'border-blue-500/20 bg-blue-500/5',
  test_recommendation: 'border-purple-500/20 bg-purple-500/5',
};

const INSIGHT_ICON_COLORS: Record<string, string> = {
  failure_summary: 'text-red-500 bg-red-500/10',
  flaky_pattern: 'text-yellow-500 bg-yellow-500/10',
  fix_suggestion: 'text-blue-500 bg-blue-500/10',
  test_recommendation: 'text-purple-500 bg-purple-500/10',
};

export default function InsightsPage() {
  const [insights, setInsights] = useState<unknown[]>([]);
  const [tests, setTests] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [askQuery, setAskQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    Promise.all([api.getInsights(), api.getTests()])
      .then(([i, t]) => { setInsights(i as unknown[]); setTests((t as unknown[]).slice(0, 8)); })
      .finally(() => setLoading(false));
  }, []);

  const askAI = async (query?: string) => {
    const q = query ?? askQuery;
    if (!q.trim()) return;
    setAsking(true);
    setAiResponse('');
    try {
      const { reply } = await api.chat(q);
      setAiResponse(reply);
    } finally {
      setAsking(false);
    }
  };

  const QUICK_ASKS = [
    'Why are tests failing?',
    'Show flaky tests',
    'Suggest a fix',
    'What\'s the trend?',
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10"><BrainCircuit className="w-6 h-6 text-primary" /></div>
          <div>
            <h1 className="text-2xl font-bold">AI Insights</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Intelligent analysis of test failures, patterns, and recommendations</p>
          </div>
        </div>
      </motion.div>

      {/* AI Ask Panel */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass rounded-xl p-5 border border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-sm">Ask AI about your tests</h2>
        </div>
        <div className="flex gap-3 mb-3">
          <input value={askQuery} onChange={e => setAskQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && askAI()}
            placeholder="e.g. Why did the checkout test fail?"
            className="flex-1 px-4 py-2.5 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <button onClick={() => askAI()} disabled={asking}
            className="px-4 py-2.5 gradient-header text-white rounded-lg text-sm font-medium disabled:opacity-50">
            {asking ? 'Thinking...' : 'Ask'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_ASKS.map(q => (
            <button key={q} onClick={() => { setAskQuery(q); askAI(q); }}
              className="px-3 py-1.5 text-xs bg-muted hover:bg-accent text-muted-foreground hover:text-foreground rounded-full transition-all">
              {q}
            </button>
          ))}
        </div>
        {aiResponse && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg text-sm prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{aiResponse}</ReactMarkdown>
          </motion.div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Insight Cards */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Automated Insights</h2>
          {loading ? (
            Array(3).fill(0).map((_, i) => <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />)
          ) : (
            insights.map((insight, idx) => {
              const ins = insight as Record<string, unknown>;
              const Icon = INSIGHT_ICONS[ins.type as string] ?? Lightbulb;
              const affected = ins.affectedTests as string[];
              return (
                <motion.div key={ins.id as string} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }}
                  className={cn('rounded-xl border p-5', INSIGHT_COLORS[ins.type as string] ?? 'bg-card border-border')}>
                  <div className="flex items-start gap-4">
                    <div className={cn('p-2.5 rounded-xl shrink-0', INSIGHT_ICON_COLORS[ins.type as string] ?? 'text-primary bg-primary/10')}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{ins.title as string}</h3>
                        <span className="text-xs bg-background border border-border px-2 py-0.5 rounded-full text-muted-foreground ml-auto shrink-0">
                          {ins.confidence as number}% confidence
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{ins.body as string}</ReactMarkdown>
                      </div>
                      {affected.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {affected.slice(0, 3).map(t => (
                            <span key={t} className="text-xs bg-background border border-border px-2 py-0.5 rounded text-muted-foreground truncate max-w-48">{t}</span>
                          ))}
                          {affected.length > 3 && <span className="text-xs text-muted-foreground py-0.5">+{affected.length - 3} more</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Top Failing Tests Sidebar */}
        <div className="space-y-4">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Top Failing Tests</h2>
          <div className="glass rounded-xl divide-y divide-border">
            {tests.filter(t => {
              const tc = t as Record<string,unknown>;
              return tc.status === 'failed' || tc.status === 'flaky';
            }).slice(0, 6).map((test) => {
              const tc = test as Record<string, unknown>;
              return (
                <div key={tc.id as string} className="p-4">
                  <div className="flex items-start gap-3">
                    <StatusBadge status={tc.status as string} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{tc.name as string}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{tc.suite as string}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={cn('text-xs font-semibold', stabilityColor(tc.stabilityScore as number))}>
                          {tc.stabilityScore as number}% stable
                        </span>
                        <span className="text-xs text-muted-foreground">{tc.failureCount as number} failures</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/copilot">
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-primary/30 text-primary text-sm font-medium hover:bg-primary/5 transition-all">
              <BrainCircuit className="w-4 h-4" />Open AI Copilot<ChevronRight className="w-3 h-3 ml-auto" />
            </motion.button>
          </Link>
        </div>
      </div>
    </div>
  );
}
