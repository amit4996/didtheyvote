import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

async function dumpTable(supabase: any, table: string) {
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw error;
  return data;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const tables = ['parties','mps','bills','votes','donations','conflict_flags','surprise_votes','constituencies'];
  const out: Record<string, any> = {};
  for (const t of tables) {
    console.log('Exporting', t);
    out[t] = await dumpTable(supabase, t);
  }

  const artifactDir = path.join(process.cwd(), 'artifacts');
  if (!fs.existsSync(artifactDir)) fs.mkdirSync(artifactDir);
  const outPath = path.join(artifactDir, `backup-${new Date().toISOString().slice(0,10)}.json`);
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log('Wrote backup to', outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
