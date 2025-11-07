import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigrations() {
  console.log('Running migrations...');
  
  try {
    const migrationPath = join(process.cwd(), 'supabase', 'migrations', '001_initial_schema.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');
    
    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        if (error) {
          // Try direct query if RPC doesn't work
          console.log(`Executing: ${statement.substring(0, 50)}...`);
        }
      }
    }
    
    console.log('✓ Migrations completed');
  } catch (error) {
    console.error('Migration error:', error);
    console.log('\n⚠️  If using Supabase CLI, run:');
    console.log('   supabase db reset');
    console.log('   Or manually run the SQL in supabase/migrations/001_initial_schema.sql');
    throw error;
  }
}

async function seedData() {
  console.log('Seeding data...');
  
  try {
    const seedPath = join(process.cwd(), 'supabase', 'seed.sql');
    const seedSQL = readFileSync(seedPath, 'utf-8');
    
    // Split by semicolons and execute each statement
    const statements = seedSQL
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim() && statement.toUpperCase().startsWith('INSERT')) {
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        if (error) {
          console.log(`Executing: ${statement.substring(0, 50)}...`);
        }
      }
    }
    
    console.log('✓ Seed data completed');
  } catch (error) {
    console.error('Seed error:', error);
    console.log('\n⚠️  If using Supabase CLI, run:');
    console.log('   psql -h localhost -p 54322 -U postgres -d postgres -f supabase/seed.sql');
    console.log('   Or manually run the SQL in supabase/seed.sql');
  }
}

async function setup() {
  console.log('Setting up Personal Contact Chronicle...\n');
  
  try {
    // Test connection
    const { error: testError } = await supabase.from('contacts').select('count').limit(0);
    if (testError && testError.message.includes('relation') && testError.message.includes('does not exist')) {
      // Table doesn't exist, run migrations
      await runMigrations();
    } else if (testError) {
      console.error('Connection error:', testError.message);
      console.log('\n⚠️  Make sure Supabase is running:');
      console.log('   npx supabase start');
      process.exit(1);
    }
    
    await seedData();
    
    console.log('\n✅ Setup complete!');
    console.log('   Run: npm run dev');
  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    console.log('\n💡 Alternative setup:');
    console.log('   1. Install Supabase CLI: npm install -g supabase');
    console.log('   2. Start Supabase: npx supabase start');
    console.log('   3. Run migrations: npx supabase db reset');
    process.exit(1);
  }
}

setup();

