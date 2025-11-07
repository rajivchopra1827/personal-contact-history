'use client';

import { useState, useEffect, useMemo } from 'react';
import StatsPanel from '@/components/StatsPanel';
import FiltersPanel from '@/components/FiltersPanel';
import ChronicleChart from '@/components/ChronicleChart';
import ContactsTable from '@/components/ContactsTable';
import { StatsOverview, Contact, ChronicleSeries, PersonalEvent } from '@/types';
import { addDays, subDays, parseISO } from 'date-fns';

export default function ChroniclePage() {
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [series, setSeries] = useState<ChronicleSeries[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [events, setEvents] = useState<PersonalEvent[]>([]);
  const [availableSources, setAvailableSources] = useState<string[]>([]);
  const [period, setPeriod] = useState<'month' | 'quarter'>('month');
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    sources: [] as string[],
    dateFrom: '',
    dateTo: '',
  });

  useEffect(() => {
    fetchData();
  }, [period, filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch stats
      const statsRes = await fetch('/api/stats/overview');
      if (!statsRes.ok) {
        console.error('Stats fetch failed:', statsRes.statusText);
      }
      const statsData = await statsRes.json();
      setStats(statsData);
      console.log('Stats loaded:', statsData);

      // Fetch series
      const seriesParams = new URLSearchParams({
        period,
        ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
        ...(filters.dateTo && { dateTo: filters.dateTo }),
      });
      const seriesRes = await fetch(`/api/chronicle/series?${seriesParams}`);
      if (!seriesRes.ok) {
        console.error('Series fetch failed:', seriesRes.statusText);
      }
      const seriesData = await seriesRes.json();
      setSeries(seriesData.series || []);
      console.log('Series loaded:', seriesData.series?.length || 0, 'periods');

      // Fetch events
      const eventsRes = await fetch('/api/events');
      if (!eventsRes.ok) {
        console.error('Events fetch failed:', eventsRes.statusText);
      }
      const eventsData = await eventsRes.json();
      setEvents(eventsData.data || []);
      console.log('Events loaded:', eventsData.data?.length || 0);

      // Fetch contacts with filters
      const contactParams = new URLSearchParams({
        page: '1',
        limit: '1000',
        ...(filters.search && { search: filters.search }),
        ...(filters.sources.length > 0 && { source: filters.sources.join(',') }),
        ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
        ...(filters.dateTo && { dateTo: filters.dateTo }),
      });
      const contactsRes = await fetch(`/api/contacts?${contactParams}`);
      if (!contactsRes.ok) {
        console.error('Contacts fetch failed:', contactsRes.statusText);
      }
      const contactsData = await contactsRes.json();
      setContacts(contactsData.data || []);
      console.log('Contacts loaded:', contactsData.data?.length || 0, 'of', contactsData.pagination?.total || 0);

      // Get available sources
      const sources = Array.from(
        new Set((contactsData.data || []).map((c: Contact) => c.source).filter(Boolean))
      ) as string[];
      setAvailableSources(sources);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (event: PersonalEvent) => {
    // Filter contacts within ±2 weeks of event date
    const eventDate = parseISO(event.date);
    const dateFrom = subDays(eventDate, 14).toISOString().split('T')[0];
    const dateTo = addDays(eventDate, 14).toISOString().split('T')[0];
    
    setFilters({
      ...filters,
      dateFrom,
      dateTo,
    });
  };

  const filteredContacts = useMemo(() => {
    let filtered = [...contacts];

    // Apply source filter (multi-select)
    if (filters.sources.length > 0) {
      filtered = filtered.filter((c) => c.source && filters.sources.includes(c.source));
    }

    return filtered;
  }, [contacts, filters]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-[var(--accent-gold)]">Chronicle</h1>

      <StatsPanel stats={stats} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ChronicleChart
            series={series}
            period={period}
            contacts={filteredContacts}
            onPeriodChange={setPeriod}
            onEventClick={handleEventClick}
          />
        </div>
        <div>
          <FiltersPanel
            onFiltersChange={setFilters}
            availableSources={availableSources}
          />
        </div>
      </div>

      <ContactsTable contacts={filteredContacts} loading={loading} />
    </div>
  );
}

