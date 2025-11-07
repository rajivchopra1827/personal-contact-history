import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Contact } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const source = searchParams.get('source') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    
    let query = supabase
      .from('contacts')
      .select('*', { count: 'exact' });
    
    // Apply filters
    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,company.ilike.%${search}%,title.ilike.%${search}%`);
    }
    
    // Handle multiple sources (comma-separated)
    if (source) {
      const sources = source.split(',').map((s) => s.trim()).filter(Boolean);
      if (sources.length === 1) {
        query = query.eq('source', sources[0]);
      } else if (sources.length > 1) {
        query = query.in('source', sources);
      }
    }
    
    if (dateFrom) {
      query = query.gte('date_added', dateFrom);
    }
    
    if (dateTo) {
      query = query.lte('date_added', dateTo);
    }
    
    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    
    query = query.order('date_added', { ascending: false })
      .range(from, to);
    
    const { data, error, count } = await query;
    
    if (error) {
      console.error('Contacts query error:', error);
      throw error;
    }
    
    // Log for debugging
    console.log('Contacts fetched:', {
      count: data?.length || 0,
      total: count || 0,
      filters: { search, source, dateFrom, dateTo },
    });
    
    return NextResponse.json({
      data: data as Contact[],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Contacts fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

