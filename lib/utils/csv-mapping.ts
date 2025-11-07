import { Contact, ContactColumnMapping } from '@/types';

export const COMMON_FIELD_PATTERNS: Record<string, string[]> = {
  first_name: ['first name', 'firstname', 'fname', 'given name', 'first'],
  last_name: ['last name', 'lastname', 'lname', 'family name', 'surname', 'last'],
  email: ['email', 'e-mail', 'email address', 'mail'],
  phone: ['phone', 'telephone', 'mobile', 'cell', 'phone number'],
  linkedin_url: ['linkedin', 'linkedin url', 'linkedin profile', 'linkedin.com'],
  company: ['company', 'organization', 'org', 'employer', 'workplace'],
  title: ['title', 'job title', 'position', 'role'],
  location: ['location', 'city', 'address', 'place'],
  date_added: ['date added', 'added', 'created', 'date created', 'import date'],
  date_updated: ['date updated', 'updated', 'modified', 'date modified'],
  source: ['source', 'origin', 'where from'],
};

export function autoDetectColumnMapping(csvColumns: string[]): ContactColumnMapping {
  const mapping: ContactColumnMapping = {};
  
  csvColumns.forEach((col) => {
    const normalized = col.toLowerCase().trim();
    let mapped = false;
    
    for (const [field, patterns] of Object.entries(COMMON_FIELD_PATTERNS)) {
      if (patterns.some((pattern) => normalized.includes(pattern))) {
        mapping[col] = field as keyof Contact;
        mapped = true;
        break;
      }
    }
    
    if (!mapped) {
      mapping[col] = 'ignore';
    }
  });
  
  return mapping;
}

export function normalizeContact(
  row: Record<string, string>,
  mapping: ContactColumnMapping,
  defaultSource?: string
): Partial<Contact> {
  const contact: Partial<Contact> = {
    raw: row,
  };
  
  Object.entries(mapping).forEach(([csvCol, field]) => {
    if (field !== 'ignore' && row[csvCol] !== undefined && row[csvCol] !== '') {
      (contact as any)[field] = row[csvCol].trim();
    }
  });
  
  // Set defaults
  if (!contact.date_added) {
    contact.date_added = new Date().toISOString().split('T')[0];
  }
  if (!contact.date_updated) {
    contact.date_updated = contact.date_added;
  }
  
  // Set default source if not provided
  if (!contact.source && defaultSource) {
    contact.source = defaultSource;
  }
  
  return contact;
}

