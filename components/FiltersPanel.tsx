'use client';

import { useState, useEffect } from 'react';

interface FiltersPanelProps {
  onFiltersChange: (filters: {
    search: string;
    sources: string[];
    dateFrom: string;
    dateTo: string;
  }) => void;
  availableSources: string[];
}

export default function FiltersPanel({ onFiltersChange, availableSources }: FiltersPanelProps) {
  const [search, setSearch] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    onFiltersChange({
      search,
      sources: selectedSources,
      dateFrom,
      dateTo,
    });
  }, [search, selectedSources, dateFrom, dateTo, onFiltersChange]);

  const toggleSource = (source: string) => {
    setSelectedSources((prev) =>
      prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source]
    );
  };

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 space-y-4">
      <h3 className="text-lg font-semibold text-[var(--accent-gold)]">Filters</h3>
      
      <div>
        <label className="block text-sm text-[var(--accent-silver)] mb-2">Search</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name, company, title..."
          className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:border-[var(--accent-gold)]"
        />
      </div>

      <div>
        <label className="block text-sm text-[var(--accent-silver)] mb-2">Sources</label>
        <div className="flex flex-wrap gap-2">
          {availableSources.map((source) => (
            <button
              key={source}
              onClick={() => toggleSource(source)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                selectedSources.includes(source)
                  ? 'bg-[var(--accent-gold)] text-[var(--background)]'
                  : 'bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent-gold)]'
              }`}
            >
              {source}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-[var(--accent-silver)] mb-2">Date From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:border-[var(--accent-gold)]"
          />
        </div>
        <div>
          <label className="block text-sm text-[var(--accent-silver)] mb-2">Date To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:border-[var(--accent-gold)]"
          />
        </div>
      </div>
    </div>
  );
}

