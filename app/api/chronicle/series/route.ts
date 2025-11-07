import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { aggregateByPeriod } from '@/lib/utils/timeseries';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const period = (searchParams.get('period') || 'month') as 'month' | 'quarter';
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    
    // Fetch contacts
    let contactsQuery = supabase.from('contacts').select('date_added');
    
    if (dateFrom) {
      contactsQuery = contactsQuery.gte('date_added', dateFrom);
    }
    if (dateTo) {
      contactsQuery = contactsQuery.lte('date_added', dateTo);
    }
    
    const { data: contacts } = await contactsQuery;
    
    // Fetch events
    let eventsQuery = supabase.from('personal_events').select('*');
    
    if (dateFrom) {
      eventsQuery = eventsQuery.gte('date', dateFrom);
    }
    if (dateTo) {
      eventsQuery = eventsQuery.lte('date', dateTo);
    }
    
    const { data: events } = await eventsQuery;
    
    const series = aggregateByPeriod(
      (contacts || []) as any[],
      (events || []) as any[],
      period
    );
    
    return NextResponse.json({ series });
  } catch (error) {
    console.error('Chronicle series error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chronicle series' },
      { status: 500 }
    );
  }
}

