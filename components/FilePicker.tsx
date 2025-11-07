'use client';

interface FilePickerProps {
  onFileSelect: (file: File) => void;
}

export default function FilePicker({ onFileSelect }: FilePickerProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.name.endsWith('.csv')) {
      onFileSelect(file);
    } else {
      alert('Please select a CSV file');
    }
  };

  return (
    <div className="border-2 border-dashed border-[var(--border)] rounded-lg p-8 text-center hover:border-[var(--accent-gold)] transition-colors">
      <input
        type="file"
        accept=".csv"
        onChange={handleChange}
        className="hidden"
        id="csv-upload"
      />
      <label
        htmlFor="csv-upload"
        className="cursor-pointer block"
      >
        <div className="text-4xl mb-4">📄</div>
        <div className="text-lg font-semibold mb-2 text-[var(--accent-gold)]">
          Choose CSV File
        </div>
        <div className="text-sm text-[var(--accent-silver)]">
          Select a CSV file to import contacts
        </div>
      </label>
    </div>
  );
}

