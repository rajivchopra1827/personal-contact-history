import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Contact, ContactColumnMapping } from '@/types';
import { normalizeContact } from '@/lib/utils/csv-mapping';

export async function POST(request: NextRequest) {
  try {
    console.log('=== Import API Called ===');
    const body = await request.json();
    const { rows, mapping, source, fileName } = body;
    
    console.log('Request body:', {
      rowCount: rows?.length || 0,
      mappingKeys: Object.keys(mapping || {}),
      source,
      fileName,
    });
    
    if (!rows || !Array.isArray(rows) || !mapping) {
      console.error('Invalid request - missing rows or mapping');
      return NextResponse.json(
        { error: 'Invalid request: rows and mapping required' },
        { status: 400 }
      );
    }
    
    // Test Supabase connection first
    const { error: testError } = await supabase
      .from('contacts')
      .select('count')
      .limit(0);
    
    if (testError) {
      console.error('Supabase connection error:', testError);
      return NextResponse.json(
        { 
          error: 'Database connection failed',
          details: testError.message,
          code: testError.code,
        },
        { status: 500 }
      );
    }
    
    console.log('Supabase connection OK');
    
    const contacts: Partial<Contact>[] = [];
    const seen = new Set<string>();
    
    console.log(`Processing ${rows.length} CSV rows...`);
    
    // Normalize contacts and deduplicate by email or name
    for (const row of rows) {
      const contact = normalizeContact(row, mapping as ContactColumnMapping, source || 'CSV');
      
      // Create unique key for deduplication
      const key = contact.email || `${contact.first_name}_${contact.last_name}` || JSON.stringify(row);
      if (seen.has(key)) continue;
      seen.add(key);
      
      if (contact.email || contact.first_name || contact.last_name) {
        contacts.push(contact);
      }
    }
    
    console.log(`Normalized ${contacts.length} valid contacts from ${rows.length} rows`);
    
    // Upsert contacts - batch insert for better performance
    let created = 0;
    let updated = 0;
    const toInsert: Partial<Contact>[] = [];
    const toUpdate: Array<{ id: string; data: Partial<Contact> }> = [];
    
    for (const contact of contacts) {
      // Try to find existing by email or name
      let existingId: string | null = null;
      
      if (contact.email) {
        const { data: existing, error } = await supabase
          .from('contacts')
          .select('id')
          .eq('email', contact.email)
          .maybeSingle();
        
        if (error) {
          console.error('Error checking existing contact:', error);
        } else {
          existingId = existing?.id || null;
        }
      } else if (contact.first_name && contact.last_name) {
        const { data: existing, error } = await supabase
          .from('contacts')
          .select('id')
          .eq('first_name', contact.first_name)
          .eq('last_name', contact.last_name)
          .maybeSingle();
        
        if (error) {
          console.error('Error checking existing contact:', error);
        } else {
          existingId = existing?.id || null;
        }
      }
      
      const contactData = {
        ...contact,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        date_updated: contact.date_updated || new Date().toISOString().split('T')[0],
      };
      
      if (existingId) {
        toUpdate.push({ id: existingId, data: contactData });
      } else {
        toInsert.push(contactData);
      }
    }
    
    // Batch insert new contacts
    if (toInsert.length > 0) {
      console.log(`Attempting to insert ${toInsert.length} contacts...`);
      console.log('Sample contact to insert:', JSON.stringify(toInsert[0], null, 2));
      
      const { data, error } = await supabase
        .from('contacts')
        .insert(toInsert)
        .select();
      
      if (error) {
        console.error('❌ Error inserting contacts:', error);
        console.error('Error details:', {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
        });
        console.error('First failed contact:', JSON.stringify(toInsert[0], null, 2));
        
        // Return error with details
        return NextResponse.json(
          { 
            error: 'Failed to insert contacts',
            details: error.message,
            code: error.code,
            hint: error.hint,
          },
          { status: 500 }
        );
      } else {
        created = data?.length || 0;
        console.log(`✅ Successfully inserted ${created} contacts`);
      }
    }
    
    // Update existing contacts
    for (const { id, data: updateData } of toUpdate) {
      const { error } = await supabase
        .from('contacts')
        .update(updateData)
        .eq('id', id);
      
      if (error) {
        console.error('Error updating contact:', error, id);
      } else {
        updated++;
      }
    }
    
    // Create import record
    const { error: importError } = await supabase.from('imports').insert({
      source: source || 'CSV',
      row_count: rows.length,
      file_name: fileName || null,
    });
    
    if (importError) {
      console.error('Error creating import record:', importError);
    }
    
    // Log summary for debugging
    console.log('Import summary:', {
      total: rows.length,
      created,
      updated,
      ignored: rows.length - contacts.length,
      contactsProcessed: contacts.length,
    });
    
    return NextResponse.json({
      success: true,
      total: rows.length,
      created,
      updated,
      ignored: rows.length - contacts.length,
    });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json(
      { error: 'Failed to import contacts' },
      { status: 500 }
    );
  }
}

