import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load .env.local when running scripts so developers don't need to export
// environment variables manually. If you prefer another path, set
// DOTENV_PATH before running the script.
dotenv.config({ path: process.env.DOTENV_PATH || '.env.local' });
import { parties, mps, bills, votes, donations, conflictFlags, surpriseVotes } from '../lib/data';

async function upsertAndReturn(table: string, rows: any[], onConflict?: string, preserveId = false) {
  if (!rows || rows.length === 0) return [];
  // Remove any fields that are not actual table columns.
  const sanitized = rows.map((r) => {
    const copy = { ...r } as any;
    if (!preserveId && copy.id) delete copy.id;
    delete copy.mpSlug;
    delete copy.billSlug;
    delete copy.original_mp_id;
    delete copy.original_bill_id;
    delete copy.original_donation_id;
    return copy;
  });

  const options: any = { returning: 'representation' };
  if (onConflict) options.onConflict = onConflict;

  const { data, error } = await supabase.from(table).upsert(sanitized, options);
  if (error) {
    console.error(`Error upserting ${table}:`, error.message || error);
    throw error;
  }
  console.log(`Upserted ${sanitized.length} rows into ${table}`);
  return data || [];
}

async function cleanupDuplicates(table: string, keyColumns: string[]) {
  const selectColumns = ['id', ...keyColumns].join(',');
  const { data, error } = await supabase.from(table).select(selectColumns).order('id', { ascending: true });
  if (error) {
    console.error(`Error reading ${table} for duplicate cleanup:`, error.message || error);
    throw error;
  }

  const duplicatesByKey = new Map<string, string[]>();
  for (const row of (data || []) as any[]) {
    const key = keyColumns.map((column) => `${row[column] ?? ''}`).join('||');
    const ids = duplicatesByKey.get(key) || [];
    ids.push(row.id);
    duplicatesByKey.set(key, ids);
  }

  const idsToDelete: string[] = [];
  for (const ids of duplicatesByKey.values()) {
    if (ids.length > 1) {
      idsToDelete.push(...ids.slice(1));
    }
  }

  if (idsToDelete.length === 0) {
    console.log(`No duplicate rows found in ${table}.`);
    return 0;
  }

  const { data: deleted, error: deleteError } = await supabase.from(table).delete().in('id', idsToDelete).select('id');
  if (deleteError) {
    console.error(`Error deleting duplicate rows from ${table}:`, deleteError.message || error);
    throw deleteError;
  }

  console.log(`Removed ${deleted?.length ?? idsToDelete.length} duplicate rows from ${table}.`);
  return deleted?.length ?? idsToDelete.length;
}

async function mergeDuplicateRows(table: string, keyColumns: string[], references: Array<{ table: string; column: string }>) {
  const selectColumns = ['id', ...keyColumns].join(',');
  const { data, error } = await supabase.from(table).select(selectColumns).order('id', { ascending: true });
  if (error) {
    console.error(`Error reading ${table} for duplicate merge:`, error.message || error);
    throw error;
  }

  const duplicatesByKey = new Map<string, string[]>();
  for (const row of (data || []) as any[]) {
    const key = keyColumns.map((column) => `${row[column] ?? ''}`).join('||');
    const ids = duplicatesByKey.get(key) || [];
    ids.push(row.id);
    duplicatesByKey.set(key, ids);
  }

  let totalMerged = 0;
  const idsToDelete: string[] = [];
  for (const ids of duplicatesByKey.values()) {
    if (ids.length <= 1) continue;
    const [keepId, ...duplicateIds] = ids;
    for (const duplicateId of duplicateIds) {
      for (const ref of references) {
        const { error: updateError } = await supabase
          .from(ref.table)
          .update({ [ref.column]: keepId })
          .eq(ref.column, duplicateId);
        if (updateError) {
          console.error(`Error updating references from ${ref.table}.${ref.column}:`, updateError.message || updateError);
          throw updateError;
        }
      }
    }
    idsToDelete.push(...duplicateIds);
    totalMerged += duplicateIds.length;
  }

  if (idsToDelete.length === 0) {
    console.log(`No duplicate rows found in ${table} for merge.`);
    return 0;
  }

  const { data: deleted, error: deleteError } = await supabase.from(table).delete().in('id', idsToDelete).select('id');
  if (deleteError) {
    console.error(`Error deleting duplicate rows from ${table}:`, deleteError.message || deleteError);
    throw deleteError;
  }

  console.log(`Merged ${totalMerged} duplicate rows in ${table} and deleted ${deleted?.length ?? idsToDelete.length} orphaned duplicates.`);
  return deleted?.length ?? idsToDelete.length;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment');
  process.exit(1);
}

const supabase = createSupabaseClient(url, key, { auth: { persistSession: false } });

async function main() {
  try {
    console.log('Seeding parties...');
    const partyAbbreviations = parties.map((p) => p.abbreviation).filter(Boolean);
    const existingParties = await supabase
      .from('parties')
      .select('id,abbreviation')
      .in('abbreviation', partyAbbreviations);
    if (existingParties.error) throw existingParties.error;
    const partyByAbbr = new Map<string, string>();
    for (const p of existingParties.data || []) {
      if (p.abbreviation) partyByAbbr.set(p.abbreviation, p.id);
    }

    const missingParties = (parties as any[]).filter((party) => !partyByAbbr.has(party.abbreviation));
    if (missingParties.length > 0) {
      await upsertAndReturn('parties', missingParties);
    }

    const refreshedParties = await supabase
      .from('parties')
      .select('id,abbreviation')
      .in('abbreviation', partyAbbreviations);
    if (refreshedParties.error) throw refreshedParties.error;
    partyByAbbr.clear();
    for (const p of refreshedParties.data || []) {
      if (p.abbreviation) partyByAbbr.set(p.abbreviation, p.id);
    }

    console.log('Seeding mps...');
    const mpsToInsert = (mps as any[]).map((member) => {
      const { id, party_id, party_name, party_abbr, ...rest } = member;
      return {
        ...rest,
        party_id: partyByAbbr.get(member.party_abbr) || null,
        slug: member.slug
      };
    });
    await upsertAndReturn('mps', mpsToInsert, 'slug');
    const mpsResult = await supabase
      .from('mps')
      .select('id,slug')
      .in('slug', mpsToInsert.map((member) => member.slug));
    if (mpsResult.error) throw mpsResult.error;
    const mpBySlug = new Map<string, string>();
    for (const m of mpsResult.data || []) {
      if (m.slug && m.id) mpBySlug.set(m.slug, m.id);
    }
    console.log(`mpsInserted=${mpsToInsert.length} mpBySlug=${mpBySlug.size}`);

    console.log('Seeding bills...');
    const billsToInsert = (bills as any[]).map((b) => {
      const { id, ...rest } = b;
      return { ...rest, slug: b.slug };
    });
    await upsertAndReturn('bills', billsToInsert, 'slug');
    const billsResult = await supabase
      .from('bills')
      .select('id,slug')
      .in('slug', billsToInsert.map((bill) => bill.slug));
    if (billsResult.error) throw billsResult.error;
    const billBySlug = new Map<string, string>();
    for (const b of billsResult.data || []) {
      if (b.slug && b.id) billBySlug.set(b.slug, b.id);
    }
    console.log(`billsInserted=${billsToInsert.length} billBySlug=${billBySlug.size}`);

    console.log('Seeding votes...');
    const votesToInsert = (votes as any[]).map((v) => {
      const mpSlug = (v.mp_id || '').replace(/^mp-/, '');
      const billSlug = (v.bill_id || '').replace(/^bill-/, '');
      return {
        vote: v.vote,
        note: v.note,
        source: v.source,
        mp_id: mpBySlug.get(mpSlug) || null,
        bill_id: billBySlug.get(billSlug) || null,
        original_mp_id: v.mp_id,
        original_bill_id: v.bill_id,
        mpSlug,
        billSlug
      };
    });
    const votesFiltered = votesToInsert.filter((r) => r.mp_id && r.bill_id);
    console.log(`votesToInsert total=${votesToInsert.length} filtered=${votesFiltered.length}`);
    if (votesFiltered.length === 0) {
      console.log('Sample missing mapping rows:', votesToInsert.slice(0, 10));
    }
    await upsertAndReturn('votes', votesFiltered, 'mp_id,bill_id');

    console.log('Seeding donations...');
    const donationsToInsert = (donations as any[]).map((d) => {
      const { id, party_id, party_abbr, ...rest } = d;
      return { ...rest, party_id: partyByAbbr.get(d.party_abbr) || null, donor_company: d.donor_company };
    });

    const existingDonations = await supabase
      .from('donations')
      .select('id,donor_company')
      .in('donor_company', donationsToInsert.map((donation) => donation.donor_company));
    if (existingDonations.error) throw existingDonations.error;
    const donationByKey = new Map<string, string>();
    for (const d of existingDonations.data || []) {
      if (d.donor_company && d.id) donationByKey.set(d.donor_company, d.id);
    }

    const missingDonations = donationsToInsert.filter((donation) => !donationByKey.has(donation.donor_company));
    if (missingDonations.length > 0) {
      await upsertAndReturn('donations', missingDonations, 'donor_company', true);
      const refreshedDonations = await supabase
        .from('donations')
        .select('id,donor_company')
        .in('donor_company', donationsToInsert.map((donation) => donation.donor_company));
      if (refreshedDonations.error) throw refreshedDonations.error;
      donationByKey.clear();
      for (const d of refreshedDonations.data || []) {
        if (d.donor_company && d.id) donationByKey.set(d.donor_company, d.id);
      }
    }

    console.log('Seeding conflict_flags...');
    const conflictsToInsert = (conflictFlags as any[]).map((c) => {
      const mpSlug = (c.mp_id || '').replace(/^mp-/, '');
      const billSlug = (c.bill_id || '').replace(/^bill-/, '');
      // try to map donation by donor_company if available, else skip
      const donation = donations.find((dd) => dd.id === c.donation_id) || null;
      const donationId = donation ? donationByKey.get(donation.donor_company) : null;
      return {
        conflict_description: c.conflict_description,
        confidence: c.confidence,
        mp_id: mpBySlug.get(mpSlug) || null,
        bill_id: billBySlug.get(billSlug) || null,
        donation_id: donationId,
        original_mp_id: c.mp_id,
        original_bill_id: c.bill_id,
        original_donation_id: c.donation_id,
        mpSlug,
        billSlug
      };
    });
    const conflictsFiltered = conflictsToInsert.filter((r) => r.mp_id && r.bill_id);
    console.log(`conflictsToInsert total=${conflictsToInsert.length} filtered=${conflictsFiltered.length}`);
    if (conflictsFiltered.length === 0) {
      console.log('Sample missing conflict mapping rows:', conflictsToInsert.slice(0, 10));
    }
    await upsertAndReturn('conflict_flags', conflictsFiltered, 'id', true);

    console.log('Seeding surprise_votes...');
    const surprisesToInsert = (surpriseVotes as any[]).map((s) => {
      const mpSlug = (s.mp_id || '').replace(/^mp-/, '');
      const billSlug = (s.bill_id || '').replace(/^bill-/, '');
      return {
        surprise_reason: s.surprise_reason,
        severity: s.severity,
        share_text: s.share_text,
        mp_id: mpBySlug.get(mpSlug) || null,
        bill_id: billBySlug.get(billSlug) || null,
        original_mp_id: s.mp_id,
        original_bill_id: s.bill_id,
        mpSlug,
        billSlug
      };
    });
    const surprisesFiltered = surprisesToInsert.filter((r) => r.mp_id && r.bill_id);
    console.log(`surprisesToInsert total=${surprisesToInsert.length} filtered=${surprisesFiltered.length}`);
    if (surprisesFiltered.length === 0) {
      console.log('Sample missing surprise mapping rows:', surprisesToInsert.slice(0, 10));
    }
    await upsertAndReturn('surprise_votes', surprisesFiltered, 'id', true);

    console.log('Cleaning up duplicate rows from duplicate-prone tables...');
    await mergeDuplicateRows('parties', ['abbreviation'], [
      { table: 'mps', column: 'party_id' },
      { table: 'donations', column: 'party_id' }
    ]);
    await mergeDuplicateRows('donations', ['donor_company'], [
      { table: 'conflict_flags', column: 'donation_id' }
    ]);
    await cleanupDuplicates('conflict_flags', ['bill_id', 'mp_id', 'donation_id']);
    await cleanupDuplicates('surprise_votes', ['mp_id', 'bill_id']);

    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

main();
