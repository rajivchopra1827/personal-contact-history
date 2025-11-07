import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="border-b border-[var(--border)] bg-[var(--card)]">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-[var(--accent-gold)] hover:text-[var(--accent-gold-muted)] transition-colors">
            Chronicle of Connections
          </Link>
          <div className="flex gap-6">
            <Link href="/upload" className="text-[var(--accent-silver)] hover:text-[var(--foreground)] transition-colors">
              Upload
            </Link>
            <Link href="/timeline" className="text-[var(--accent-silver)] hover:text-[var(--foreground)] transition-colors">
              Timeline
            </Link>
            <Link href="/chronicle" className="text-[var(--accent-silver)] hover:text-[var(--foreground)] transition-colors">
              Chronicle
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

