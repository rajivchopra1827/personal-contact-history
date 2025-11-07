'use client';

import { useState, useEffect } from 'react';
import { PersonalEvent } from '@/types';

const EMOJI_PICKER = ['🍼', '🌴', '💼', '🎉', '🏠', '✈️', '🎓', '💑', '🎂', '🏥', '📱', '💡'];

interface EventsTableEditorProps {
  events: PersonalEvent[];
  onSave: (events: PersonalEvent[]) => Promise<void>;
}

export default function EventsTableEditor({ events: initialEvents, onSave }: EventsTableEditorProps) {
  const [events, setEvents] = useState<PersonalEvent[]>(initialEvents);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  const handleAdd = () => {
    const newEvent: PersonalEvent = {
      id: `new-${Date.now()}`,
      label: '',
      type: 'personal',
      date: new Date().toISOString().split('T')[0],
      emoji: null,
      notes: null,
    };
    setEvents([...events, newEvent]);
    setEditingId(newEvent.id);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
  };

  const handleDelete = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const handleUpdate = (id: string, field: keyof PersonalEvent, value: string | null) => {
    setEvents(
      events.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(events);
      setEditingId(null);
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save events');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-[var(--accent-gold)]">Personal Events</h2>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold"
        >
          + Add Event
        </button>
      </div>

      <div className="border border-[var(--border)] rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--card)] border-b border-[var(--border)]">
            <tr>
              <th className="px-4 py-2 text-left">Emoji</th>
              <th className="px-4 py-2 text-left">Label</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Notes</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--accent-silver)]">
                  No events yet. Add your first event!
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id} className="border-b border-[var(--border)] hover:bg-[var(--card)]">
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <div className="flex gap-2">
                        <select
                          value={event.emoji || ''}
                          onChange={(e) => handleUpdate(event.id, 'emoji', e.target.value || null)}
                          className="px-2 py-1 bg-[var(--background)] border border-[var(--border)] rounded text-lg"
                        >
                          <option value="">None</option>
                          {EMOJI_PICKER.map((emoji) => (
                            <option key={emoji} value={emoji}>
                              {emoji}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="text-2xl">{event.emoji || '—'}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <input
                        type="text"
                        value={event.label}
                        onChange={(e) => handleUpdate(event.id, 'label', e.target.value)}
                        className="w-full px-2 py-1 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)]"
                      />
                    ) : (
                      <span>{event.label || '—'}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <select
                        value={event.type}
                        onChange={(e) => handleUpdate(event.id, 'type', e.target.value)}
                        className="px-2 py-1 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)]"
                      >
                        <option value="personal">Personal</option>
                        <option value="geographic">Geographic</option>
                        <option value="professional">Professional</option>
                      </select>
                    ) : (
                      <span className="capitalize">{event.type}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <input
                        type="date"
                        value={event.date}
                        onChange={(e) => handleUpdate(event.id, 'date', e.target.value)}
                        className="px-2 py-1 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)]"
                      />
                    ) : (
                      <span>{event.date}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <input
                        type="text"
                        value={event.notes || ''}
                        onChange={(e) => handleUpdate(event.id, 'notes', e.target.value || null)}
                        className="w-full px-2 py-1 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)]"
                        placeholder="Optional notes"
                      />
                    ) : (
                      <span className="text-[var(--accent-silver)]">{event.notes || '—'}</span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === event.id ? (
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-sm text-[var(--accent-silver)] hover:text-[var(--foreground)]"
                      >
                        Cancel
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(event.id)}
                          className="text-sm text-blue-400 hover:text-blue-300"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
                          className="text-sm text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {events.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Confirm Timeline'}
          </button>
        </div>
      )}
    </div>
  );
}

