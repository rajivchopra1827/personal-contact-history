import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { StatsOverview } from '@/types';

export async function GET() {
  try {
    // Total contacts
    const { count: totalContacts } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true });
    
    // Get all contacts with dates
    const { data: contacts } = await supabase
      .from('contacts')
      .select('date_added, source')
      .not('date_added', 'is', null);
    
    if (!contacts || contacts.length === 0) {
      return NextResponse.json({
        totalContacts: 0,
        avgContactsPerMonth: 0,
        mostActiveMonth: null,
        topSourcePercent: 0,
      } as StatsOverview);
    }
    
    // Calculate average per month
    const months = new Set(contacts.map((c) => c.date_added?.substring(0, 7)).filter(Boolean));
    const avgContactsPerMonth = months.size > 0 ? contacts.length / months.size : 0;
    
    // Find most active month
    const monthCounts = new Map<string, number>();
    contacts.forEach((c) => {
      if (c.date_added) {
        const month = c.date_added.substring(0, 7);
        monthCounts.set(month, (monthCounts.get(month) || 0) + 1);
      }
    });
    
    let mostActiveMonth: string | null = null;
    let maxCount = 0;
    monthCounts.forEach((count, month) => {
      if (count > maxCount) {
        maxCount = count;
        mostActiveMonth = month;
      }
    });
    
    // Top 2 sources percentage
    const sourceCounts = new Map<string, number>();
    contacts.forEach((c) => {
      if (c.source) {
        sourceCounts.set(c.source, (sourceCounts.get(c.source) || 0) + 1);
      }
    });
    
    const sortedSources = Array.from(sourceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);
    
    const top2Count = sortedSources.reduce((sum, [, count]) => sum + count, 0);
    const topSourcePercent = contacts.length > 0 
      ? (top2Count / contacts.length) * 100 
      : 0;
    
    return NextResponse.json({
      totalContacts: totalContacts || 0,
      avgContactsPerMonth: Math.round(avgContactsPerMonth * 10) / 10,
      mostActiveMonth,
      topSourcePercent: Math.round(topSourcePercent * 10) / 10,
    } as StatsOverview);
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

