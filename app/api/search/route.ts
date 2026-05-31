import { NextResponse } from 'next/server';
import { searchLocal } from '@/lib/data';
import { createClient } from '@/lib/supabase';

export async function POST(req: Request) {
  const { query, type = 'all' } = await req.json();

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ bills: [], mps: [] });
  }

  const supabase = createClient();
  if (!supabase) {
    return NextResponse.json(searchLocal(query, type));
  }

  const results: { bills: unknown[]; mps: unknown[] } = { bills: [], mps: [] };

  if (type === 'all' || type === 'bill') {
    const { data: bills } = await supabase
      .from('bills')
      .select('id, name, short_name, slug, year, status, vote_type, controversy_level, category, summary')
      .textSearch('name', query, { type: 'websearch', config: 'english' })
      .limit(10);

    const safeQuery = String(query).replace(/[%,]/g, '');
    const { data: byText } = await supabase
      .from('bills')
      .select('id, name, short_name, slug, year, status, vote_type, controversy_level, category, summary')
      .or(`name.ilike.%${safeQuery}%,short_name.ilike.%${safeQuery}%,summary.ilike.%${safeQuery}%,status.ilike.%${safeQuery}%,vote_type.ilike.%${safeQuery}%`)
      .limit(10);

    const { data: byCategory } = await supabase
      .from('bills')
      .select('id, name, short_name, slug, year, status, vote_type, controversy_level, category, summary')
      .contains('category', [query.toLowerCase().replace(/\s+/g, '_')])
      .limit(5);

    const seen = new Set();
    results.bills = [...(bills || []), ...(byText || []), ...(byCategory || [])].filter((bill: any) => {
      if (seen.has(bill.id)) return false;
      seen.add(bill.id);
      return true;
    });
  }

  if (type === 'all' || type === 'mp') {
    const safeQuery = String(query).replace(/[%,]/g, '');
    const { data: mps } = await supabase
      .from('mp_stats')
      .select('id, name, slug, party_name, party_abbr, house, constituency, state, attendance_pct')
      .or(`name.ilike.%${safeQuery}%,slug.ilike.%${safeQuery}%,party_name.ilike.%${safeQuery}%,party_abbr.ilike.%${safeQuery}%,constituency.ilike.%${safeQuery}%,state.ilike.%${safeQuery}%,house.ilike.%${safeQuery}%`)
      .limit(10);

    results.mps = mps || [];
  }

  return NextResponse.json(results);
}
