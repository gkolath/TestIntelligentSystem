import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const m = Math.floor(ms / 60000);
  const s = Math.round((ms % 60000) / 1000);
  return `${m}m ${s}s`;
}

export function timeAgo(date: string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDate(date: string): string {
  return format(new Date(date), 'MMM d, HH:mm');
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    passed: 'text-green-500', failed: 'text-red-500',
    flaky: 'text-yellow-500', skipped: 'text-gray-400',
    running: 'text-blue-500', queued: 'text-purple-400',
    completed: 'text-green-500', cancelled: 'text-gray-400',
  };
  return map[status] ?? 'text-muted-foreground';
}

export function statusBg(status: string): string {
  const map: Record<string, string> = {
    passed: 'bg-green-500/10 text-green-600 dark:text-green-400',
    failed: 'bg-red-500/10 text-red-600 dark:text-red-400',
    flaky: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
    skipped: 'bg-gray-500/10 text-gray-500',
    running: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    queued: 'bg-purple-500/10 text-purple-600',
    completed: 'bg-green-500/10 text-green-600 dark:text-green-400',
  };
  return map[status] ?? 'bg-muted text-muted-foreground';
}

export function stabilityColor(score: number): string {
  if (score >= 95) return 'text-green-500';
  if (score >= 80) return 'text-yellow-500';
  return 'text-red-500';
}
