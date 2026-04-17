'use client';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'stable';
  trendLabel?: string;
  color?: 'default' | 'success' | 'danger' | 'warning' | 'info';
  delay?: number;
}

const colorMap = {
  default: 'from-primary/10 to-primary/5 border-primary/20',
  success: 'from-green-500/10 to-green-500/5 border-green-500/20',
  danger: 'from-red-500/10 to-red-500/5 border-red-500/20',
  warning: 'from-yellow-500/10 to-yellow-500/5 border-yellow-500/20',
  info: 'from-blue-500/10 to-blue-500/5 border-blue-500/20',
};

const iconColorMap = {
  default: 'text-primary bg-primary/10',
  success: 'text-green-500 bg-green-500/10',
  danger: 'text-red-500 bg-red-500/10',
  warning: 'text-yellow-500 bg-yellow-500/10',
  info: 'text-blue-500 bg-blue-500/10',
};

export function MetricCard({ title, value, subtitle, icon: Icon, trend, trendLabel, color = 'default', delay = 0 }: Props) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-muted-foreground';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(
        'relative overflow-hidden rounded-xl border p-5 bg-gradient-to-br glass',
        colorMap[color]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={cn('p-2.5 rounded-xl', iconColorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <div className={cn('flex items-center gap-1 mt-3 text-xs font-medium', trendColor)}>
          <TrendIcon className="w-3.5 h-3.5" />
          {trendLabel ?? (trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable')}
        </div>
      )}
    </motion.div>
  );
}
