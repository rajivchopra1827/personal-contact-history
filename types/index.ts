export interface Contact {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  source: string | null;
  company: string | null;
  title: string | null;
  location: string | null;
  date_added: string | null;
  date_updated: string | null;
  raw: Record<string, unknown> | null;
}

export interface PersonalEvent {
  id: string;
  label: string;
  type: 'personal' | 'geographic' | 'professional';
  date: string;
  emoji: string | null;
  notes: string | null;
}

export interface Import {
  id: string;
  source: string;
  uploaded_at: string;
  row_count: number;
  file_name: string | null;
}

export interface ContactColumnMapping {
  [csvColumn: string]: keyof Contact | 'ignore';
}

export interface ChronicleSeries {
  period: string;
  contacts: number;
  events: PersonalEvent[];
}

export interface StatsOverview {
  totalContacts: number;
  avgContactsPerMonth: number;
  mostActiveMonth: string | null;
  topSourcePercent: number;
}

