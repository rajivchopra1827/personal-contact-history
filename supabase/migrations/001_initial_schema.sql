-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  linkedin_url TEXT,
  source TEXT,
  company TEXT,
  title TEXT,
  location TEXT,
  date_added DATE,
  date_updated DATE,
  raw JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for contacts
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts (last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_contacts_date_added ON contacts (date_added);
CREATE INDEX IF NOT EXISTS idx_contacts_source ON contacts (source);

-- Create personal_events table
CREATE TABLE IF NOT EXISTS personal_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('personal', 'geographic', 'professional')),
  date DATE NOT NULL,
  emoji TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_personal_events_date ON personal_events (date);

-- Create imports table
CREATE TABLE IF NOT EXISTS imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  row_count INTEGER NOT NULL,
  file_name TEXT
);

CREATE INDEX IF NOT EXISTS idx_imports_uploaded_at ON imports (uploaded_at);

