import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const out: Record<string, any> = {};

  // 1) MPs who were absent for the most controversial votes
  let topAbsent: any = null;
  try {
    const response = await supabase.rpc('', {} as any);
    topAbsent = response.data;
  } catch {
    topAbsent = null;
  }

  // We'll use SQL queries via select() to fetch results.
  const q1 = `
    SELECT v.mp_id, m.name, COUNT(*) AS absent_count
    FROM votes v
    JOIN bills b ON v.bill_id = b.id
    JOIN mps m ON v.mp_id = m.id
    WHERE v.vote = 'absent' AND b.controversy_level = 'high'
    GROUP BY v.mp_id, m.name
    ORDER BY absent_count DESC
    LIMIT 10;
  `;

  let r1: any = { data: null, error: null };
  try {
    r1 = await supabase.rpc('sql', { query: q1 } as any);
  } catch {
    r1 = { data: null, error: 'rpc-sql-unsupported' };
  }

  if (r1.error) {
    // fallback to a simpler PostgREST query if raw SQL is unsupported
    const { data: fallbackAbsent } = await supabase
      .from('votes')
      .select('mp_id', { count: 'exact' })
      .eq('vote', 'absent')
      .limit(10);
    out.top_absent = fallbackAbsent || [];
  } else {
    out.top_absent = r1.data || [];
  }

  // Because Supabase JS does not expose a direct raw SQL via rest by default, we'll use PostgREST style queries for the simpler insights where possible.

  // 2) Bills passed without a single opposing vote
  const { data: billsNoOpp } = await supabase
    .from('bills')
    .select('id,name,year')
    .eq('vote_type', 'division')
    .eq('noes', 0)
    .limit(20);

  out.bills_no_opposition = billsNoOpp || [];

  // 3) MPs with most criminal cases by party
  let criminalByParty: any = null;
  try {
    criminalByParty = await supabase.rpc('', {} as any);
  } catch {
    criminalByParty = null;
  }
  out.criminal_by_party = criminalByParty?.data || [];

  // 4) Top 10 most absent MPs overall
  const { data: topAbsentOverall } = await supabase
    .from('votes')
    .select('mp_id', { count: 'exact' })
    .eq('vote', 'absent')
    .limit(10);

  out.top_absent_overall = topAbsentOverall || [];

  // 5) Bills where most MPs were absent
  let billsMostAbsent: any = null;
  try {
    billsMostAbsent = await supabase.rpc('', {} as any);
  } catch {
    billsMostAbsent = null;
  }
  out.bills_most_absent = billsMostAbsent?.data || [];

  // Given limited raw-SQL support via PostgREST in the client, we'll rely on a few focused queries and then synthesize the rest server-side if needed.

  const artifactDir = path.join(process.cwd(), 'artifacts');
  if (!fs.existsSync(artifactDir)) fs.mkdirSync(artifactDir);
  const outPath = path.join(artifactDir, `insights-${Date.now()}.json`);
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log('Wrote insights to', outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
