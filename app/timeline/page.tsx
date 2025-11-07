'use client';

import { useState, useEffect } from 'react';
import EventsTableEditor from '@/components/EventsTableEditor';
import { PersonalEvent } from '@/types';

export default function TimelinePage() {
  const [events, setEvents] = useState<PersonalEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      const data = await response.json();
      setEvents(data.data || []);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (updatedEvents: PersonalEvent[]) => {
    // Delete removed events
    const removedIds = events
      .filter((e) => !updatedEvents.find((ue) => ue.id === e.id))
      .map((e) => e.id);

    for (const id of removedIds) {
      if (!id.startsWith('new-')) {
        await fetch(`/api/events/${id}`, { method: 'DELETE' });
      }
    }

    // Create/update events
    for (const event of updatedEvents) {
      if (event.id.startsWith('new-')) {
        // Create new
        const { id, ...newEvent } = event;
        await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newEvent),
        });
      } else {
        // Update existing
        await fetch(`/api/events/${event.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        });
      }
    }

    await fetchEvents();
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-lg text-[var(--accent-silver)]">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-[var(--accent-gold)]">Personal Timeline</h1>
      <EventsTableEditor events={events} onSave={handleSave} />
    </div>
  );
}

