import { Contact, PersonalEvent, ChronicleSeries } from '@/types';
import { format, startOfMonth, startOfQuarter, parseISO } from 'date-fns';

export function aggregateByPeriod(
  contacts: Contact[],
  events: PersonalEvent[],
  period: 'month' | 'quarter' = 'month'
): ChronicleSeries[] {
  const grouped = new Map<string, { contacts: number; events: PersonalEvent[] }>();
  
  // Group contacts
  contacts.forEach((contact) => {
    if (!contact.date_added) return;
    
    const date = parseISO(contact.date_added);
    const periodStart = period === 'month' 
      ? startOfMonth(date)
      : startOfQuarter(date);
    const key = format(periodStart, period === 'month' ? 'yyyy-MM' : 'yyyy-QQQ');
    
    const current = grouped.get(key) || { contacts: 0, events: [] };
    current.contacts += 1;
    grouped.set(key, current);
  });
  
  // Group events
  events.forEach((event) => {
    const date = parseISO(event.date);
    const periodStart = period === 'month'
      ? startOfMonth(date)
      : startOfQuarter(date);
    const key = format(periodStart, period === 'month' ? 'yyyy-MM' : 'yyyy-QQQ');
    
    const current = grouped.get(key) || { contacts: 0, events: [] };
    current.events.push(event);
    grouped.set(key, current);
  });
  
  // Convert to array and sort
  return Array.from(grouped.entries())
    .map(([period, data]) => ({
      period,
      contacts: data.contacts,
      events: data.events,
    }))
    .sort((a, b) => a.period.localeCompare(b.period));
}

