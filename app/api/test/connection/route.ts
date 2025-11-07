import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Test endpoint to verify Supabase connection
export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
    
    // Test basic connection with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    try {
      const { data, error } = await Promise.race([
        supabase
          .from('contacts')
          .select('count')
          .limit(0),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 3000)
        ),
      ]) as any;
      
      clearTimeout(timeoutId);
      
      if (error) {
        return NextResponse.json({
          connected: false,
          error: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint || 'Database tables may not exist. Run migrations: npx supabase db reset',
          supabaseUrl,
        }, { status: 200 });
      }
      
      // Check if table exists by trying to get count
      const { count } = await supabase
        .from('contacts')
        .select('*', { count: 'exact', head: true });
      
      return NextResponse.json({
        connected: true,
        tablesExist: true,
        contactCount: count || 0,
        supabaseUrl,
      });
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      
      // Network error - Supabase not running
      return NextResponse.json({
        connected: false,
        error: fetchError.message || 'Cannot connect to Supabase server',
        hint: 'Make sure Supabase is running: npx supabase start',
        supabaseUrl,
        details: fetchError.name === 'AbortError' || fetchError.message === 'Timeout'
          ? 'Connection timeout - Supabase server is not responding'
          : fetchError.message,
      }, { status: 200 });
    }
  } catch (error: any) {
    return NextResponse.json({
      connected: false,
      error: error.message || 'Unknown error',
      hint: 'Check server logs for details. Make sure Supabase is running: npx supabase start',
    }, { status: 200 });
  }
}

