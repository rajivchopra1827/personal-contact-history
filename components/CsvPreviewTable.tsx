'use client';

interface CsvPreviewTableProps {
  data: Record<string, string>[];
  maxRows?: number;
}

export default function CsvPreviewTable({ data, maxRows = 100 }: CsvPreviewTableProps) {
  const displayData = data.slice(0, maxRows);
  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  if (data.length === 0) {
    return <div className="text-[var(--accent-silver)]">No data to preview</div>;
  }

  return (
    <div className="overflow-x-auto border border-[var(--border)] rounded-lg">
      <div className="text-sm text-[var(--accent-silver)] p-2 bg-[var(--card)]">
        Showing {displayData.length} of {data.length} rows
      </div>
      <table className="w-full text-sm">
        <thead className="bg-[var(--card)] border-b border-[var(--border)]">
          <tr>
            {columns.map((col) => (
              <th key={col} className="px-4 py-2 text-left font-semibold text-[var(--accent-gold)]">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {displayData.map((row, idx) => (
            <tr key={idx} className="border-b border-[var(--border)] hover:bg-[var(--card)]">
              {columns.map((col) => (
                <td key={col} className="px-4 py-2">
                  {row[col] || ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

