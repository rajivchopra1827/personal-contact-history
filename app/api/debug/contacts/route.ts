import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Debug endpoint to check if contacts exist
export async function GET() {
  try {
    // Get total count
    const { count, error: countError } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 500 });
    }
    
    // Get sample contacts
    const { data: sample, error: sampleError } = await supabase
      .from('contacts')
      .select('id, first_name, last_name, email, source, date_added')
      .limit(10);
    
    if (sampleError) {
      return NextResponse.json({ error: sampleError.message }, { status: 500 });
    }
    
    // Check table structure
    const { data: all, error: allError } = await supabase
      .from('contacts')
      .select('*')
      .limit(5);
    
    return NextResponse.json({
      totalCount: count || 0,
      sampleContacts: sample || [],
      sampleData: all || [],
      errors: {
        countError: countError ? (countError as any).message : null,
        sampleError: sampleError ? (sampleError as any).message : null,
        allError: allError ? (allError as any).message : null,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Unknown error' },
      { status: 500 }
    );
  }
}

