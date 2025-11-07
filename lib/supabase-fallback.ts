import { Contact, PersonalEvent, Import } from '@/types';
import { 
  getContacts, 
  saveContacts, 
  insertContacts, 
  updateContact,
  getEvents,
  saveEvents,
  getImports,
  addImport
} from './storage';

// Fallback Supabase-like interface for file storage
export const supabaseFallback = {
  from: (table: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: any) => ({
        maybeSingle: async () => {
          if (table === 'contacts') {
            const contacts = getContacts();
            const contact = contacts.find((c: any) => c[column] === value);
            return { data: contact || null, error: null };
          }
          return { data: null, error: null };
        },
        single: async () => {
          if (table === 'contacts') {
            const contacts = getContacts();
            const contact = contacts.find((c: any) => c[column] === value);
            if (contact) {
              return { data: contact, error: null };
            }
            return { data: null, error: { message: 'Not found' } };
          }
          return { data: null, error: { message: 'Not found' } };
        },
      }),
      or: (query: string) => ({
        range: (from: number, to: number) => ({
          order: (column: string, options?: { ascending: boolean }) => ({
            then: (callback: any) => {
              // Simple filter implementation
              if (table === 'contacts') {
                const contacts = getContacts();
                const filtered = contacts.slice(from, to + 1);
                return Promise.resolve({ data: filtered, error: null, count: contacts.length });
              }
              return Promise.resolve({ data: [], error: null, count: 0 });
            },
          }),
        }),
      }),
      gte: (column: string, value: any) => ({
        lte: (column2: string, value2: any) => ({
          order: (col: string, opts?: any) => ({
            range: (from: number, to: number) => ({
              then: (callback: any) => {
                if (table === 'contacts') {
                  const contacts = getContacts();
                  const filtered = contacts.filter((c: any) => {
                    const date = c[column];
                    return (!value || date >= value) && (!value2 || date <= value2);
                  }).slice(from, to + 1);
                  return Promise.resolve({ data: filtered, error: null, count: filtered.length });
                }
                return Promise.resolve({ data: [], error: null, count: 0 });
              },
            }),
          }),
        }),
      }),
      limit: (num: number) => ({
        then: (callback: any) => {
          if (table === 'contacts') {
            const contacts = getContacts().slice(0, num);
            return Promise.resolve({ data: contacts, error: null });
          }
          if (table === 'personal_events') {
            const events = getEvents().slice(0, num);
            return Promise.resolve({ data: events, error: null });
          }
          return Promise.resolve({ data: [], error: null });
        },
      }),
      count: async (type?: string) => {
        if (table === 'contacts') {
          return { count: getContacts().length, error: null };
        }
        return { count: 0, error: null };
      },
    }),
    insert: (data: any) => ({
      select: () => {
        if (table === 'contacts') {
          const contacts = Array.isArray(data) ? data : [data];
          contacts.forEach((c) => {
            if (!c.id) c.id = `contact-${Date.now()}-${Math.random()}`;
          });
          insertContacts(contacts);
          return Promise.resolve({ data: contacts, error: null });
        }
        if (table === 'imports') {
          const importRecord = Array.isArray(data) ? data[0] : data;
          if (!importRecord.id) importRecord.id = `import-${Date.now()}`;
          addImport(importRecord);
          return Promise.resolve({ data: [importRecord], error: null });
        }
        return Promise.resolve({ data: [], error: null });
      },
    }),
    update: (updates: any) => ({
      eq: (column: string, value: any) => {
        if (table === 'contacts') {
          updateContact(value, updates);
          return Promise.resolve({ data: null, error: null });
        }
        return Promise.resolve({ data: null, error: null });
      },
      select: () => ({
        single: () => {
          return Promise.resolve({ data: updates, error: null });
        },
      }),
    }),
    delete: () => ({
      eq: (column: string, value: any) => {
        // Implement delete if needed
        return Promise.resolve({ error: null });
      },
    }),
  }),
  rpc: (name: string, params?: any) => {
    return Promise.resolve({ data: null, error: null });
  },
};

