'use client';

import { Contact, ContactColumnMapping } from '@/types';

interface ColumnMapperProps {
  csvColumns: string[];
  mapping: ContactColumnMapping;
  onMappingChange: (mapping: ContactColumnMapping) => void;
}

const CONTACT_FIELDS: Array<{ key: keyof Contact | 'ignore'; label: string; required?: boolean }> = [
  { key: 'first_name', label: 'First Name', required: true },
  { key: 'last_name', label: 'Last Name', required: true },
  { key: 'email', label: 'Email', required: false },
  { key: 'phone', label: 'Phone', required: false },
  { key: 'linkedin_url', label: 'LinkedIn URL', required: false },
  { key: 'company', label: 'Company', required: false },
  { key: 'title', label: 'Title', required: false },
  { key: 'location', label: 'Location', required: false },
  { key: 'date_added', label: 'Date Added', required: false },
  { key: 'date_updated', label: 'Date Updated', required: false },
  { key: 'source', label: 'Source', required: false },
  { key: 'ignore', label: 'Ignore', required: false },
];

export default function ColumnMapper({ csvColumns, mapping, onMappingChange }: ColumnMapperProps) {
  const handleMappingChange = (csvCol: string, field: keyof Contact | 'ignore') => {
    const newMapping = { ...mapping, [csvCol]: field };
    onMappingChange(newMapping);
  };

  const requiredFields = CONTACT_FIELDS.filter((f) => f.required).map((f) => f.key);
  const mappedRequiredFields = csvColumns
    .filter((col) => requiredFields.includes(mapping[col] as keyof Contact))
    .map((col) => mapping[col]);

  const missingRequired = requiredFields.filter((field) => !mappedRequiredFields.includes(field));

  return (
    <div className="space-y-4">
      <div className="border border-[var(--border)] rounded-lg p-4 bg-[var(--card)]">
        <h3 className="text-lg font-semibold mb-4 text-[var(--accent-gold)]">
          Map CSV Columns to Contact Fields
        </h3>
        <div className="space-y-3">
          {csvColumns.map((col) => (
            <div key={col} className="flex items-center gap-4">
              <div className="w-48 text-sm font-medium text-[var(--foreground)]">
                {col}
              </div>
              <select
                value={mapping[col] || 'ignore'}
                onChange={(e) => handleMappingChange(col, e.target.value as keyof Contact | 'ignore')}
                className="flex-1 px-3 py-2 bg-[var(--background)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:border-[var(--accent-gold)]"
              >
                {CONTACT_FIELDS.map((field) => (
                  <option key={field.key} value={field.key}>
                    {field.label} {field.required && '*'}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
      
      {missingRequired.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4">
          <p className="text-yellow-400 text-sm">
            ⚠️ Missing required fields: {missingRequired.join(', ')}
          </p>
        </div>
      )}
    </div>
  );
}

