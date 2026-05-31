import { bills, getBill, getBillVotes, getMP, getMPVotes, mps, parties } from './data';
import { createClient } from './supabase';
import type { Bill, BillVoteRow, MP, Party } from './types';

export async function getAllBills(): Promise<Bill[]> {
  const supabase = createClient();
  if (!supabase) return [...bills].sort(sortBillsNewestFirst);

  const { data, error } = await supabase
    .from('bills')
    .select('*')
    .order('year', { ascending: false })
    .order('vote_date', { ascending: false });

  if (error || !data) return [...bills].sort(sortBillsNewestFirst);
  return data as Bill[];
}

export async function getAllMPs(): Promise<MP[]> {
  const supabase = createClient();
  if (!supabase) return [...mps].sort((a, b) => a.name.localeCompare(b.name));

  const { data, error } = await supabase
    .from('mp_stats')
    .select('id, name, slug, photo_url, party_name, party_abbr, house, constituency, state, declared_assets_cr, criminal_cases, attendance_pct, questions_asked, bills_voted')
    .order('name', { ascending: true });

  if (error || !data) return [...mps].sort((a, b) => a.name.localeCompare(b.name));

  return data.map(mapMPStatsRow);
}

export async function getAllParties(): Promise<Party[]> {
  const supabase = createClient();
  if (!supabase) return parties;

  const { data, error } = await supabase
    .from('parties')
    .select('id, name, abbreviation, ideology, founded_year')
    .order('abbreviation', { ascending: true });

  if (error || !data) return parties;
  return data as Party[];
}

export async function getBillBySlug(slug: string): Promise<Bill | undefined> {
  const supabase = createClient();
  if (!supabase) return getBill(slug);

  const { data, error } = await supabase
    .from('bills')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) return getBill(slug);
  return data as Bill;
}

export async function getMPBySlug(slug: string): Promise<MP | undefined> {
  const supabase = createClient();
  if (!supabase) return getMP(slug);

  const { data, error } = await supabase
    .from('mp_stats')
    .select('id, name, slug, photo_url, party_name, party_abbr, house, constituency, state, declared_assets_cr, criminal_cases, attendance_pct, questions_asked, bills_voted')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) return getMP(slug);
  return mapMPStatsRow(data);
}

export async function getBillVoteRows(slug: string): Promise<BillVoteRow[]> {
  const bill = await getBillBySlug(slug);
  if (!bill) return [];

  const supabase = createClient();
  if (!supabase) return getBillVotes(slug);

  const { data, error } = await supabase
    .from('votes')
    .select('id, mp_id, bill_id, vote, note, source, mps(id, name, slug, photo_url, party_id, house, constituency, state, term_start, term_end, is_active, declared_assets_cr, declared_liabilities_cr, criminal_cases, education, profession, attendance_pct, questions_asked, debates_participated, bills_voted, parties(id, name, abbreviation))')
    .eq('bill_id', bill.id);

  if (error || !data) return getBillVotes(slug);

  return data.map((row: any) => ({
    id: row.id,
    mp_id: row.mp_id,
    bill_id: row.bill_id,
    vote: row.vote,
    note: row.note,
    source: row.source,
    bill,
    mp: mapMPJoinedRow(row.mps)
  }));
}

export async function getMPVoteRows(slug: string): Promise<BillVoteRow[]> {
  const member = await getMPBySlug(slug);
  if (!member) return [];

  const supabase = createClient();
  if (!supabase) return getMPVotes(slug);

  const { data, error } = await supabase
    .from('votes')
    .select('id, mp_id, bill_id, vote, note, source, bills(*)')
    .eq('mp_id', member.id);

  if (error || !data) return getMPVotes(slug);

  return data.map((row: any) => ({
    id: row.id,
    mp_id: row.mp_id,
    bill_id: row.bill_id,
    vote: row.vote,
    note: row.note,
    source: row.source,
    mp: member,
    bill: row.bills as Bill
  }));
}

export function sortBillsNewestFirst(a: Bill, b: Bill) {
  if (b.year !== a.year) return b.year - a.year;
  return (b.vote_date || '').localeCompare(a.vote_date || '');
}

function mapMPStatsRow(row: any): MP {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    photo_url: row.photo_url,
    party_id: '',
    party_name: row.party_name || row.party_abbr || 'Unknown',
    party_abbr: row.party_abbr || 'IND',
    house: row.house,
    constituency: row.constituency || '',
    state: row.state || '',
    term_start: 0,
    term_end: null,
    is_active: true,
    declared_assets_cr: Number(row.declared_assets_cr || 0),
    declared_liabilities_cr: null,
    criminal_cases: Number(row.criminal_cases || 0),
    attendance_pct: Number(row.attendance_pct || 0),
    questions_asked: Number(row.questions_asked || 0),
    debates_participated: 0,
    bills_voted: Number(row.bills_voted || 0)
  };
}

function mapMPJoinedRow(row: any): MP {
  const party = Array.isArray(row?.parties) ? row.parties[0] : row?.parties;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    photo_url: row.photo_url,
    party_id: row.party_id || '',
    party_name: party?.name || party?.abbreviation || 'Unknown',
    party_abbr: party?.abbreviation || 'IND',
    house: row.house,
    constituency: row.constituency || '',
    state: row.state || '',
    term_start: Number(row.term_start || 0),
    term_end: row.term_end,
    is_active: Boolean(row.is_active ?? true),
    declared_assets_cr: Number(row.declared_assets_cr || 0),
    declared_liabilities_cr: Number(row.declared_liabilities_cr || 0),
    criminal_cases: Number(row.criminal_cases || 0),
    education: row.education,
    profession: row.profession,
    attendance_pct: Number(row.attendance_pct || 0),
    questions_asked: Number(row.questions_asked || 0),
    debates_participated: Number(row.debates_participated || 0),
    bills_voted: Number(row.bills_voted || 0)
  };
}
