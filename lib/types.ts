export type House = 'lok_sabha' | 'rajya_sabha' | 'both';
export type VoteType = 'division' | 'voice' | 'no_vote';
export type VoteValue = 'aye' | 'no' | 'abstain' | 'absent' | 'voice_only';
export type ControversyLevel = 'low' | 'medium' | 'high';

export type Party = {
  id: string;
  name: string;
  abbreviation: string;
  ideology?: string;
  founded_year?: number;
};

export type MP = {
  id: string;
  name: string;
  slug: string;
  photo_url?: string | null;
  party_id: string;
  party_name: string;
  party_abbr: string;
  house: Exclude<House, 'both'>;
  constituency: string;
  state: string;
  term_start: number;
  term_end?: number | null;
  is_active: boolean;
  declared_assets_cr: number;
  declared_liabilities_cr?: number | null;
  criminal_cases: number;
  education?: string;
  profession?: string;
  attendance_pct: number;
  questions_asked: number;
  debates_participated: number;
  bills_voted: number;
};

export type Bill = {
  id: string;
  name: string;
  slug: string;
  short_name: string;
  bill_number?: string;
  year: number;
  house: House;
  status: string;
  vote_type: VoteType;
  vote_date: string;
  category: string[];
  summary: string;
  full_text_url?: string;
  prs_url?: string;
  sansad_url?: string;
  controversy_level: ControversyLevel;
  ayes: number | null;
  noes: number | null;
  abstain: number | null;
  total_strength?: number | null;
};

export type VoteRecord = {
  id: string;
  mp_id: string;
  bill_id: string;
  vote: VoteValue;
  note?: string;
  source: string;
};

export type Donation = {
  id: string;
  donor_company: string;
  donor_sector: string;
  party_id: string;
  party_abbr: string;
  amount_cr: number;
  bond_date: string;
  redemption_date: string;
  source: string;
};

export type ConflictFlag = {
  id: string;
  bill_id: string;
  donation_id: string;
  mp_id?: string;
  conflict_description: string;
  confidence: 'high' | 'medium' | 'low';
};

export type SurpriseVote = {
  id: string;
  mp_id: string;
  bill_id: string;
  surprise_reason: string;
  severity: 'low' | 'medium' | 'high';
  share_text: string;
};

export type BillVoteRow = VoteRecord & {
  mp: MP;
  bill: Bill;
};
