'use client';

import { StatsOverview } from '@/types';

interface StatsPanelProps {
  stats: StatsOverview | null;
  loading?: boolean;
}

export default function StatsPanel({ stats, loading }: StatsPanelProps) {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
            <div className="h-4 bg-[var(--border)] rounded animate-pulse mb-2"></div>
            <div className="h-8 bg-[var(--border)] rounded animate-pulse"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
        <div className="text-sm text-[var(--accent-silver)] mb-2">Total Contacts</div>
        <div className="text-3xl font-bold text-[var(--accent-gold)]">{stats.totalContacts}</div>
      </div>
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
        <div className="text-sm text-[var(--accent-silver)] mb-2">Avg per Month</div>
        <div className="text-3xl font-bold text-[var(--accent-gold)]">{stats.avgContactsPerMonth}</div>
      </div>
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
        <div className="text-sm text-[var(--accent-silver)] mb-2">Most Active Month</div>
        <div className="text-lg font-bold text-[var(--accent-gold)]">
          {stats.mostActiveMonth || '—'}
        </div>
      </div>
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
        <div className="text-sm text-[var(--accent-silver)] mb-2">Top 2 Sources</div>
        <div className="text-3xl font-bold text-[var(--accent-gold)]">
          {stats.topSourcePercent.toFixed(1)}%
        </div>
      </div>
    </div>
  );
}

