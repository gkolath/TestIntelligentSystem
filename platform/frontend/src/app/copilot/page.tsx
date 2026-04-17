'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, Play, Search, TrendingUp } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const STARTERS = [
  { icon: TrendingUp, label: 'Quality trend', query: 'What is the quality trend this week?' },
  { icon: Search, label: 'Find failures', query: 'Why are tests failing today?' },
  { icon: Sparkles, label: 'Flaky tests', query: 'Show me flaky tests and how to fix them' },
  { icon: Play, label: 'Run smoke', query: 'Run smoke tests' },
];

export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: `## Welcome to NQEF AI Copilot 👋

I'm your intelligent QE assistant. I can help you:

- **Diagnose failures** — "Why are tests failing today?"
- **Analyze flakiness** — "Show unstable tests"
- **Understand trends** — "What's the quality trend this week?"
- **Get fix suggestions** — "How do I fix the checkout test?"
- **Trigger runs** — "Run smoke tests"

What would you like to know?`,
      timestamp: new Date().toISOString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (query?: string) => {
    const q = query ?? input.trim();
    if (!q || loading) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: q, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const { reply } = await api.chat(q);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), role: 'assistant', content: reply, timestamp: new Date().toISOString()
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), role: 'assistant',
        content: '⚠️ Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 pb-5 border-b border-border mb-0">
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl gradient-header flex items-center justify-center shadow-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-background" />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Copilot</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {process.env.NEXT_PUBLIC_API_KEY_SET === 'true' ? 'Powered by Claude claude-sonnet-4-6' : 'Intelligent rule-based engine · Demo mode'}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-xs text-green-500 bg-green-500/10 px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          Online
        </div>
      </motion.div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-5">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex gap-3 max-w-4xl', msg.role === 'user' ? 'ml-auto flex-row-reverse' : '')}>

              {/* Avatar */}
              <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1',
                msg.role === 'assistant' ? 'gradient-header' : 'bg-secondary border border-border')}>
                {msg.role === 'assistant'
                  ? <Bot className="w-4 h-4 text-white" />
                  : <User className="w-4 h-4 text-foreground" />}
              </div>

              {/* Bubble */}
              <div className={cn(
                'rounded-2xl px-4 py-3 max-w-2xl text-sm shadow-sm',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-tr-sm'
                  : 'glass border border-border/60 rounded-tl-sm'
              )}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-li:my-0.5 prose-headings:mb-2">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p>{msg.content}</p>
                )}
                <p className={cn('text-[10px] mt-2 text-right', msg.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground')}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-xl gradient-header flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="glass border border-border/60 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                {[0, 0.2, 0.4].map(d => (
                  <motion.div key={d} className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity, delay: d }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Starters (shown when only 1 message) */}
      {messages.length === 1 && (
        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-2 mb-4">
          {STARTERS.map(({ icon: Icon, label, query }) => (
            <button key={label} onClick={() => send(query)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all">
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </motion.div>
      )}

      {/* Input */}
      <div className="pt-4 border-t border-border">
        <div className="flex gap-3">
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about failures, flaky tests, trends..."
            className="flex-1 px-4 py-3 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" />
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => send()} disabled={!input.trim() || loading}
            className={cn('w-11 h-11 rounded-xl flex items-center justify-center transition-all',
              input.trim() && !loading ? 'gradient-header text-white shadow-md' : 'bg-muted text-muted-foreground cursor-not-allowed')}>
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          AI responses are based on live platform data · Press Enter to send
        </p>
      </div>
    </div>
  );
}
