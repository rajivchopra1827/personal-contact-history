#!/usr/bin/env node

/**
 * Simple setup script for Personal Contact Chronicle
 * 
 * This script provides instructions for setting up Supabase locally.
 * For full automation, install Supabase CLI and run: npx supabase start
 */

const fs = require('fs');
const path = require('path');

console.log('📦 Personal Contact Chronicle - Setup\n');

const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '001_initial_schema.sql');
const seedPath = path.join(__dirname, '..', 'supabase', 'seed.sql');

if (!fs.existsSync(migrationPath)) {
  console.error('❌ Migration file not found:', migrationPath);
  process.exit(1);
}

if (!fs.existsSync(seedPath)) {
  console.error('❌ Seed file not found:', seedPath);
  process.exit(1);
}

console.log('✅ Migration and seed files found\n');

console.log('📋 Setup Instructions:\n');

console.log('Option 1: Using Supabase CLI (Recommended)');
console.log('  npm install -g supabase');
console.log('  npx supabase start');
console.log('  npx supabase db reset\n');

console.log('Option 2: Manual Database Setup');
console.log('  1. Create a PostgreSQL database');
console.log('  2. Run: supabase/migrations/001_initial_schema.sql');
console.log('  3. Run: supabase/seed.sql\n');

console.log('Option 3: Using Docker');
console.log('  docker run -d --name supabase \\');
console.log('    -p 54321:54321 \\');
console.log('    -p 54322:54322 \\');
console.log('    supabase/postgres:latest\n');

console.log('After setup, run: npm run dev\n');

console.log('📝 Environment Variables:');
console.log('  NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321');
console.log('  NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0\n');

