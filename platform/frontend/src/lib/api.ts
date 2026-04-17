const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  // Runs
  getRuns: () => request<unknown[]>('/runs'),
  getRun: (id: string) => request<unknown>(`/runs/${id}`),
  triggerRun: (tags: string[], environment = 'staging', triggeredBy = 'ui') =>
    request<{ runId: string }>('/runs', { method: 'POST', body: JSON.stringify({ tags, environment, triggeredBy }) }),
  getRunLogs: (id: string) => request<unknown[]>(`/runs/${id}/logs`),

  // Tests
  getTests: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<unknown[]>(`/tests${qs}`);
  },
  getSuites: () => request<string[]>('/tests/suites'),

  // Metrics
  getMetrics: () => request<unknown[]>('/metrics'),
  getDashboardMetrics: () => request<unknown>('/metrics/dashboard'),

  // Logs
  getLogs: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<unknown[]>(`/logs${qs}`);
  },

  // AI
  chat: (message: string) => request<{ reply: string }>('/ai/chat', { method: 'POST', body: JSON.stringify({ message }) }),
  getInsights: () => request<unknown[]>('/ai/insights'),
};
