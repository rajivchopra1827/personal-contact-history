-- Seed contacts
INSERT INTO contacts (first_name, last_name, email, phone, linkedin_url, source, company, title, location, date_added, date_updated, raw) VALUES
('John', 'Doe', 'john.doe@example.com', '+1-555-0101', 'https://linkedin.com/in/johndoe', 'LinkedIn', 'Acme Corp', 'Software Engineer', 'San Francisco, CA', '2023-01-15', '2023-01-15', '{"original": "data"}'),
('Jane', 'Smith', 'jane.smith@example.com', '+1-555-0102', 'https://linkedin.com/in/janesmith', 'Google Contacts', 'Tech Solutions Inc', 'Product Manager', 'New York, NY', '2023-02-20', '2023-02-20', '{"original": "data"}'),
('Bob', 'Johnson', 'bob.johnson@example.com', '+1-555-0103', NULL, 'CSV', 'StartupXYZ', 'CTO', 'Austin, TX', '2023-03-10', '2023-03-10', '{"original": "data"}'),
('Alice', 'Williams', 'alice.williams@example.com', '+1-555-0104', 'https://linkedin.com/in/alicewilliams', 'LinkedIn', 'BigTech Co', 'Engineering Manager', 'Seattle, WA', '2023-04-05', '2023-04-05', '{"original": "data"}'),
('Charlie', 'Brown', 'charlie.brown@example.com', '+1-555-0105', NULL, 'Google Contacts', 'Design Studio', 'UX Designer', 'Portland, OR', '2023-05-12', '2023-05-12', '{"original": "data"}'),
('Diana', 'Prince', 'diana.prince@example.com', '+1-555-0106', 'https://linkedin.com/in/dianaprince', 'LinkedIn', 'Finance Corp', 'Data Analyst', 'Boston, MA', '2023-06-18', '2023-06-18', '{"original": "data"}'),
('Edward', 'Norton', 'edward.norton@example.com', '+1-555-0107', NULL, 'CSV', 'Media Agency', 'Content Writer', 'Chicago, IL', '2023-07-22', '2023-07-22', '{"original": "data"}'),
('Fiona', 'Apple', 'fiona.apple@example.com', '+1-555-0108', 'https://linkedin.com/in/fionaapple', 'LinkedIn', 'Music Label', 'Marketing Manager', 'Los Angeles, CA', '2023-08-30', '2023-08-30', '{"original": "data"}')
ON CONFLICT DO NOTHING;

-- Seed personal events
INSERT INTO personal_events (label, type, date, emoji, notes) VALUES
('Had a baby', 'personal', '2023-03-15', '🍼', 'Welcome to the family!'),
('Moved to LA', 'geographic', '2023-06-01', '🌴', 'Relocated for new job opportunity'),
('Started new job', 'professional', '2023-08-01', '💼', 'Excited about the new role')
ON CONFLICT DO NOTHING;

-- Seed imports
INSERT INTO imports (source, uploaded_at, row_count, file_name) VALUES
('CSV', '2023-03-10 10:00:00+00', 3, 'contacts_export.csv'),
('LinkedIn', '2023-01-15 14:30:00+00', 5, NULL),
('Google Contacts', '2023-02-20 09:15:00+00', 2, NULL)
ON CONFLICT DO NOTHING;

