'use client';

import { useState, useMemo } from 'react';
import { Contact } from '@/types';
import Papa from 'papaparse';

interface ContactsTableProps {
  contacts: Contact[];
  loading?: boolean;
  onEventFilter?: (eventDate: string) => void;
}

export default function ContactsTable({ contacts, loading, onEventFilter }: ContactsTableProps) {
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const paginatedContacts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return contacts.slice(start, start + pageSize);
  }, [contacts, page]);

  const handleExport = () => {
    const csv = Papa.unparse(contacts.map((c) => ({
      Name: `${c.first_name || ''} ${c.last_name || ''}`.trim(),
      Company: c.company || '',
      Title: c.title || '',
      Email: c.email || '',
      Source: c.source || '',
      'Date Added': c.date_added || '',
    })));

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contacts-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">⏳</div>
        <p className="text-lg text-[var(--accent-silver)]">Loading contacts...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-[var(--accent-gold)]">
          Contacts ({contacts.length})
        </h2>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold text-sm"
        >
          Export CSV
        </button>
      </div>

      <div className="border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--card)] border-b border-[var(--border)] sticky top-0">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Name</th>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Company</th>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Title</th>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Email</th>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Source</th>
                <th className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">Date Added</th>
              </tr>
            </thead>
            <tbody>
              {paginatedContacts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--accent-silver)]">
                    No contacts found
                  </td>
                </tr>
              ) : (
                paginatedContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="border-b border-[var(--border)] hover:bg-[var(--card)]"
                  >
                    <td className="px-4 py-2">
                      {`${contact.first_name || ''} ${contact.last_name || ''}`.trim() || '—'}
                    </td>
                    <td className="px-4 py-2">{contact.company || '—'}</td>
                    <td className="px-4 py-2">{contact.title || '—'}</td>
                    <td className="px-4 py-2">{contact.email || '—'}</td>
                    <td className="px-4 py-2">
                      <span className="px-2 py-1 bg-[var(--card)] border border-[var(--border)] rounded text-xs">
                        {contact.source || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-2">{contact.date_added || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {contacts.length > pageSize && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-[var(--accent-silver)]">
            Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, contacts.length)} of {contacts.length}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--card)] transition-colors disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page * pageSize >= contacts.length}
              className="px-4 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--card)] transition-colors disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

