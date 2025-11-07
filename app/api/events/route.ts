import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PersonalEvent } from '@/types';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('personal_events')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json({ data: data as PersonalEvent[] });
  } catch (error) {
    console.error('Events fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { label, type, date, emoji, notes } = body;
    
    if (!label || !type || !date) {
      return NextResponse.json(
        { error: 'label, type, and date are required' },
        { status: 400 }
      );
    }
    
    const { data, error } = await supabase
      .from('personal_events')
      .insert({
        label,
        type,
        date,
        emoji: emoji || null,
        notes: notes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    return NextResponse.json({ data: data as PersonalEvent });
  } catch (error) {
    console.error('Event create error:', error);
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    );
  }
}

