'use client';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format } from 'date-fns';

interface Props {
  data: Array<{ date: string; passRate: number; [key: string]: unknown }>;
}

export function PassRateChart({ data }: Props) {
  const formatted = data.map(d => ({
    ...d,
    date: (() => { try { return format(new Date(d.date), 'MMM d'); } catch { return d.date; } })(),
    passRate: typeof d.passRate === 'number' ? d.passRate : Number(d.pass_rate ?? d.passRate),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
        <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
        <Tooltip formatter={(v) => [`${v}%`, 'Pass Rate']} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
        <ReferenceLine y={90} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: 'Target 90%', fill: '#22c55e', fontSize: 10, position: 'insideRight' }} />
        <Line type="monotone" dataKey="passRate" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: 'hsl(var(--primary))' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
