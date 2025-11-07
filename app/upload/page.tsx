'use client';

import { useState } from 'react';
import Papa from 'papaparse';
import FilePicker from '@/components/FilePicker';
import CsvPreviewTable from '@/components/CsvPreviewTable';
import ColumnMapper from '@/components/ColumnMapper';
import { ContactColumnMapping } from '@/types';
import { autoDetectColumnMapping } from '@/lib/utils/csv-mapping';

type Step = 'upload' | 'preview' | 'mapping' | 'importing' | 'complete';

interface ImportResult {
  total: number;
  created: number;
  updated: number;
  ignored: number;
}

export default function UploadPage() {
  const [step, setStep] = useState<Step>('upload');
  const [csvData, setCsvData] = useState<Record<string, string>[]>([]);
  const [csvColumns, setCsvColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ContactColumnMapping>({});
  const [fileName, setFileName] = useState<string>('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const handleFileSelect = (file: File) => {
    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string>[];
        const columns = data.length > 0 ? Object.keys(data[0]) : [];
        
        setCsvData(data);
        setCsvColumns(columns);
        
        // Auto-detect mapping
        const autoMapping = autoDetectColumnMapping(columns);
        setMapping(autoMapping);
        
        setStep('preview');
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        alert('Failed to parse CSV file');
      },
    });
  };

  const handleImport = async () => {
    setStep('importing');
    
    try {
      console.log('Starting import...', { rowCount: csvData.length, mapping });
      
      const response = await fetch('/api/imports/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rows: csvData,
          mapping,
          source: 'CSV',
          fileName,
        }),
      });
      
      const result = await response.json();
      
      console.log('Import response:', result);
      
      if (!response.ok) {
        throw new Error(result.error || 'Import failed');
      }
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      setImportResult(result);
      setStep('complete');
      
      // Log success
      console.log('Import successful:', {
        total: result.total,
        created: result.created,
        updated: result.updated,
        ignored: result.ignored,
      });
    } catch (error: any) {
      console.error('Import error:', error);
      const errorMessage = error.message || 'Failed to import contacts. Check server logs for details.';
      alert(`Import failed: ${errorMessage}`);
      setStep('mapping');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-[var(--accent-gold)]">Import Contacts</h1>
      
      {step === 'upload' && (
        <div>
          <FilePicker onFileSelect={handleFileSelect} />
        </div>
      )}
      
      {step === 'preview' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">CSV Preview</h2>
            <CsvPreviewTable data={csvData} />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setStep('mapping')}
              className="px-6 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold"
            >
              Continue to Mapping
            </button>
            <button
              onClick={() => {
                setStep('upload');
                setCsvData([]);
                setCsvColumns([]);
                setMapping({});
              }}
              className="px-6 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--card)] transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>
      )}
      
      {step === 'mapping' && (
        <div className="space-y-6">
          <ColumnMapper
            csvColumns={csvColumns}
            mapping={mapping}
            onMappingChange={setMapping}
          />
          <div className="flex gap-4">
            <button
              onClick={handleImport}
              className="px-6 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold"
            >
              Import Contacts
            </button>
            <button
              onClick={() => setStep('preview')}
              className="px-6 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--card)] transition-colors"
            >
              Back to Preview
            </button>
          </div>
        </div>
      )}
      
      {step === 'importing' && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-lg text-[var(--accent-silver)]">Importing contacts...</p>
        </div>
      )}
      
      {step === 'complete' && importResult && (
        <div className="space-y-6">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-[var(--accent-gold)]">
              Import Complete!
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-[var(--accent-silver)]">Total Rows</div>
                <div className="text-2xl font-bold">{importResult.total}</div>
              </div>
              <div>
                <div className="text-sm text-[var(--accent-silver)]">Created</div>
                <div className="text-2xl font-bold text-green-400">{importResult.created}</div>
              </div>
              <div>
                <div className="text-sm text-[var(--accent-silver)]">Updated</div>
                <div className="text-2xl font-bold text-blue-400">{importResult.updated}</div>
              </div>
              <div>
                <div className="text-sm text-[var(--accent-silver)]">Ignored</div>
                <div className="text-2xl font-bold text-gray-400">{importResult.ignored}</div>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => {
                setStep('upload');
                setCsvData([]);
                setCsvColumns([]);
                setMapping({});
                setImportResult(null);
              }}
              className="px-6 py-2 bg-[var(--accent-gold)] text-[var(--background)] rounded-lg hover:bg-[var(--accent-gold-muted)] transition-colors font-semibold"
            >
              Import Another File
            </button>
            <a
              href="/chronicle"
              className="px-6 py-2 border border-[var(--border)] rounded-lg hover:bg-[var(--card)] transition-colors text-center"
            >
              View Chronicle
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

