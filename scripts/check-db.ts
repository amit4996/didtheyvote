import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: process.env.DOTENV_PATH || '.env.local' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

async function counts() {
  try {
    const tables = ['parties','mps','bills','votes','donations','conflict_flags','surprise_votes'];
    for (const t of tables) {
      const { count, error } = await supabase.from(t).select('*', { count: 'exact', head: false });
      if (error) {
        console.error(`Error querying ${t}:`, error.message || error);
      } else {
        console.log(`${t}: ${Array.isArray(count) ? count.length : count}`);
      }
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

counts().then(() => process.exit(0));
