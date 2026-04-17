import { cn, statusBg } from '@/lib/utils';

interface Props {
  status: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: Props) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-medium capitalize',
      statusBg(status),
      size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full', {
        'bg-green-500': status === 'passed' || status === 'completed',
        'bg-red-500': status === 'failed',
        'bg-yellow-500': status === 'flaky',
        'bg-blue-500 animate-pulse': status === 'running',
        'bg-purple-500': status === 'queued',
        'bg-gray-400': status === 'skipped' || status === 'cancelled',
      })} />
      {status}
    </span>
  );
}
