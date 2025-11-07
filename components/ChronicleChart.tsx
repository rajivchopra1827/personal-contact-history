'use client';

import { useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
} from 'recharts';
import { ChronicleSeries, PersonalEvent, Contact } from '@/types';
import { format, parseISO, startOfMonth, startOfQuarter } from 'date-fns';

interface ChronicleChartProps {
  series: ChronicleSeries[];
  period: 'month' | 'quarter';
  contacts: Contact[];
  onPeriodChange: (period: 'month' | 'quarter') => void;
  onEventClick?: (event: PersonalEvent) => void;
}

export default function ChronicleChart({
  series,
  period,
  contacts,
  onPeriodChange,
  onEventClick,
}: ChronicleChartProps) {
  const chartData = useMemo(() => {
    return series.map((item) => ({
      period: item.period,
      contacts: item.contacts,
      events: item.events.map((e) => ({
        ...e,
        displayDate: format(parseISO(e.date), 'MMM d'),
      })),
    }));
  }, [series]);

  // Create event markers with their period keys for ReferenceLine positioning
  const eventMarkers = useMemo(() => {
    const markers: Array<{ period: string; event: PersonalEvent }> = [];
    
    series.forEach((item) => {
      item.events.forEach((event) => {
        markers.push({
          period: item.period,
          event,
        });
      });
    });
    
    return markers;
  }, [series]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      
      // Filter contacts for this period
      const periodContacts = contacts.filter((contact) => {
        if (!contact.date_added) return false;
        const contactDate = parseISO(contact.date_added);
        const periodStart = period === 'month' 
          ? startOfMonth(contactDate)
          : startOfQuarter(contactDate);
        const periodKey = format(periodStart, period === 'month' ? 'yyyy-MM' : 'yyyy-QQQ');
        return periodKey === data.period;
      });

      return (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 shadow-lg max-w-md max-h-96 overflow-y-auto">
          <p className="font-semibold text-[var(--accent-gold)] mb-2">{data.period}</p>
          <p className="text-sm text-[var(--foreground)] mb-3">
            Contacts: <span className="font-semibold">{data.contacts}</span>
          </p>
          
          {periodContacts.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-semibold text-[var(--accent-silver)] mb-2">Contact List:</p>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {periodContacts.slice(0, 10).map((contact) => (
                  <div
                    key={contact.id}
                    className="text-xs text-[var(--foreground)] py-1 px-2 rounded hover:bg-[var(--background)]"
                  >
                    <span className="font-medium">
                      {contact.first_name || ''} {contact.last_name || ''}
                    </span>
                    {contact.company && (
                      <span className="text-[var(--accent-silver)] ml-2">
                        @ {contact.company}
                      </span>
                    )}
                    {contact.title && (
                      <span className="text-[var(--accent-silver)] ml-2">
                        • {contact.title}
                      </span>
                    )}
                  </div>
                ))}
                {periodContacts.length > 10 && (
                  <div className="text-xs text-[var(--accent-silver)] italic pt-1">
                    + {periodContacts.length - 10} more contacts
                  </div>
                )}
              </div>
            </div>
          )}
          
          {data.events && data.events.length > 0 && (
            <div className="mt-2 pt-2 border-t border-[var(--border)]">
              <p className="text-sm font-semibold text-[var(--accent-silver)] mb-1">Events:</p>
              {data.events.map((event: PersonalEvent & { displayDate?: string }, idx: number) => (
                <div
                  key={idx}
                  className="text-sm cursor-pointer hover:text-[var(--accent-gold)]"
                  onClick={() => onEventClick?.(event)}
                >
                  {event.emoji} {event.label} ({event.displayDate})
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-[var(--accent-gold)]">Chronicle Visualization</h2>
        <div className="flex gap-2">
          <button
            onClick={() => onPeriodChange('month')}
            className={`px-4 py-2 rounded text-sm transition-colors ${
              period === 'month'
                ? 'bg-[var(--accent-gold)] text-[var(--background)]'
                : 'bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent-gold)]'
            }`}
          >
            Month
          </button>
          <button
            onClick={() => onPeriodChange('quarter')}
            className={`px-4 py-2 rounded text-sm transition-colors ${
              period === 'quarter'
                ? 'bg-[var(--accent-gold)] text-[var(--background)]'
                : 'bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent-gold)]'
            }`}
          >
            Quarter
          </button>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={chartData} margin={{ top: 40, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="period"
              stroke="var(--accent-silver)"
              tick={{ fill: 'var(--accent-silver)', fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              stroke="var(--accent-silver)" 
              tick={{ fill: 'var(--accent-silver)', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="contacts" fill="var(--accent-gold)" radius={[4, 4, 0, 0]} />
            {eventMarkers.map((marker, idx) => (
              <ReferenceLine
                key={`event-${marker.event.id || idx}`}
                x={marker.period}
                stroke="var(--accent-gold)"
                strokeWidth={2}
                strokeDasharray="5 5"
                opacity={0.7}
                label={{
                  value: marker.event.emoji || '📌',
                  position: 'top',
                  fill: 'var(--accent-gold)',
                  fontSize: 20,
                  fontWeight: 'bold',
                  offset: 15,
                }}
              />
            ))}
            <Brush
              dataKey="period"
              height={30}
              stroke="var(--accent-gold)"
              fill="var(--card)"
              tickFormatter={(value) => value}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Event markers */}
      <div className="space-y-2">
        {series.flatMap((item) =>
          item.events.map((event, idx) => (
            <div
              key={`${item.period}-${idx}`}
              className="flex items-center gap-2 text-sm text-[var(--accent-silver)]"
            >
              <span className="text-lg">{event.emoji}</span>
              <span>{event.label}</span>
              <span className="text-xs">({format(parseISO(event.date), 'MMM d, yyyy')})</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

