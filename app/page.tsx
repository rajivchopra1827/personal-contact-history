'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Home() {
  const [connectionStatus, setConnectionStatus] = useState<{
    connected?: boolean;
    error?: string;
    loading: boolean;
  }>({ loading: true });

  useEffect(() => {
    // Test database connection on mount with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      setConnectionStatus({
        connected: false,
        error: 'Connection test timed out',
        loading: false,
      });
    }, 5000); // 5 second timeout
    
    fetch('/api/test/connection', { signal: controller.signal })
      .then((res) => {
        clearTimeout(timeoutId);
        // Always try to parse JSON, even if status is not 200
        return res.json().then((data) => {
          setConnectionStatus({
            connected: data.connected || false,
            error: data.error || data.details || null,
            loading: false,
          });
          if (!data.connected) {
            console.error('Database connection failed:', data);
          }
        }).catch((parseError) => {
          setConnectionStatus({
            connected: false,
            error: 'Failed to parse response',
            loading: false,
          });
        });
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
          // Already handled by timeout
          return;
        }
        setConnectionStatus({
          connected: false,
          error: error.message || 'Failed to test connection',
          loading: false,
        });
        console.error('Connection test failed:', error);
      });
    
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto text-center">
      <h1 className="text-4xl font-bold mb-4 text-[var(--accent-gold)]">
        Chronicle of Connections
      </h1>
      <p className="text-xl mb-8 text-[var(--accent-silver)]">
        Upload historic contacts, add personal timeline events, and explore both on a single interactive Chronicle visualization.
      </p>
      
      {connectionStatus.loading && (
        <div className="mb-4 text-sm text-[var(--accent-silver)]">Checking database connection...</div>
      )}
      
      {!connectionStatus.loading && !connectionStatus.connected && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg">
          <p className="text-red-400 font-semibold mb-2 flex items-center gap-2">
            <span>⚠️</span>
            <span>Database Connection Issue</span>
          </p>
          <p className="text-sm text-red-300 mb-3">
            {connectionStatus.error || 'Unable to connect to database'}
          </p>
          <div className="space-y-2 text-xs text-red-400/80">
            <p className="font-semibold">To fix this:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Install Docker Desktop from <a href="https://www.docker.com/products/docker-desktop/" target="_blank" rel="noopener noreferrer" className="underline">docker.com</a></li>
              <li>Start Docker Desktop</li>
              <li>Run this command in your terminal:</li>
            </ol>
            <div className="bg-[var(--card)] border border-[var(--border)] rounded p-3 mt-2">
              <code className="text-green-400">npx supabase start</code>
            </div>
            <p className="text-xs text-red-300/80 mt-2">
              This will start Supabase locally and create the database tables.
            </p>
          </div>
        </div>
      )}
      
      {!connectionStatus.loading && connectionStatus.connected && (
        <div className="mb-4 text-sm text-green-400">✓ Database connected</div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <Link href="/upload" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-lg hover:border-[var(--accent-gold)] transition-colors">
          <h2 className="text-xl font-semibold mb-2 text-[var(--accent-gold)]">Upload</h2>
          <p className="text-[var(--accent-silver)]">Import contacts from CSV with column mapping</p>
        </Link>
        <Link href="/timeline" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-lg hover:border-[var(--accent-gold)] transition-colors">
          <h2 className="text-xl font-semibold mb-2 text-[var(--accent-gold)]">Timeline</h2>
          <p className="text-[var(--accent-silver)]">Manage personal events and milestones</p>
        </Link>
        <Link href="/chronicle" className="p-6 bg-[var(--card)] border border-[var(--border)] rounded-lg hover:border-[var(--accent-gold)] transition-colors">
          <h2 className="text-xl font-semibold mb-2 text-[var(--accent-gold)]">Chronicle</h2>
          <p className="text-[var(--accent-silver)]">Explore your contact history visually</p>
        </Link>
      </div>
    </div>
  );
}
