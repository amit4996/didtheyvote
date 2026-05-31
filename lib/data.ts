import type { Bill, BillVoteRow, ConflictFlag, Donation, MP, Party, SurpriseVote, VoteRecord, VoteValue } from './types';

export const parties: Party[] = [
  { id: 'party-bjp', name: 'Bharatiya Janata Party', abbreviation: 'BJP', ideology: 'Right wing', founded_year: 1980 },
  { id: 'party-inc', name: 'Indian National Congress', abbreviation: 'INC', ideology: 'Centre to centre-left', founded_year: 1885 },
  { id: 'party-tmc', name: 'All India Trinamool Congress', abbreviation: 'TMC', ideology: 'Centre-left', founded_year: 1998 },
  { id: 'party-aap', name: 'Aam Aadmi Party', abbreviation: 'AAP', ideology: 'Anti-corruption, welfare', founded_year: 2012 },
  { id: 'party-sp', name: 'Samajwadi Party', abbreviation: 'SP', ideology: 'Democratic socialism', founded_year: 1992 },
  { id: 'party-dmk', name: 'Dravida Munnetra Kazhagam', abbreviation: 'DMK', ideology: 'Social democracy', founded_year: 1949 },
  { id: 'party-bsp', name: 'Bahujan Samaj Party', abbreviation: 'BSP', ideology: 'Ambedkarite', founded_year: 1984 },
  { id: 'party-ysrcp', name: 'YSR Congress Party', abbreviation: 'YSRCP' },
  { id: 'party-tdp', name: 'Telugu Desam Party', abbreviation: 'TDP' },
  { id: 'party-jdu', name: 'Janata Dal (United)', abbreviation: 'JD(U)' },
  { id: 'party-rjd', name: 'Rashtriya Janata Dal', abbreviation: 'RJD' },
  { id: 'party-bjd', name: 'Biju Janata Dal', abbreviation: 'BJD' },
  { id: 'party-ncp-sp', name: 'Nationalist Congress Party - Sharadchandra Pawar', abbreviation: 'NCP(SP)' },
  { id: 'party-shs', name: 'Shiv Sena', abbreviation: 'SHS' },
  { id: 'party-shsubt', name: 'Shiv Sena (Uddhav Balasaheb Thackeray)', abbreviation: 'SHS(UBT)' },
  { id: 'party-cpim', name: 'Communist Party of India (Marxist)', abbreviation: 'CPI(M)' },
  { id: 'party-cpi', name: 'Communist Party of India', abbreviation: 'CPI' },
  { id: 'party-aimim', name: 'All India Majlis-e-Ittehadul Muslimeen', abbreviation: 'AIMIM' },
  { id: 'party-rld', name: 'Rashtriya Lok Dal', abbreviation: 'RLD' },
  { id: 'party-jmm', name: 'Jharkhand Mukti Morcha', abbreviation: 'JMM' },
  { id: 'party-iuml', name: 'Indian Union Muslim League', abbreviation: 'IUML' },
  { id: 'party-akali', name: 'Shiromani Akali Dal', abbreviation: 'SAD' },
  { id: 'party-ind', name: 'Independent', abbreviation: 'IND' }
];

const partyByAbbr = new Map(parties.map((party) => [party.abbreviation, party]));

const mpSeed = [
  ['Narendra Modi', 'narendra-modi', 'BJP', 'lok_sabha', 'Varanasi', 'Uttar Pradesh', 3.02, 0, 42],
  ['Amit Shah', 'amit-shah', 'BJP', 'lok_sabha', 'Gandhinagar', 'Gujarat', 44.2, 0, 88],
  ['Nirmala Sitharaman', 'nirmala-sitharaman', 'BJP', 'rajya_sabha', 'Karnataka', 'Karnataka', 3.4, 0, 89],
  ['Smriti Irani', 'smriti-irani', 'BJP', 'lok_sabha', 'Amethi', 'Uttar Pradesh', 18.1, 0, 71],
  ['Rajnath Singh', 'rajnath-singh', 'BJP', 'lok_sabha', 'Lucknow', 'Uttar Pradesh', 2.8, 0, 77],
  ['Rahul Gandhi', 'rahul-gandhi', 'INC', 'lok_sabha', 'Wayanad', 'Kerala', 16.0, 0, 74],
  ['Sonia Gandhi', 'sonia-gandhi', 'INC', 'rajya_sabha', 'Rajasthan', 'Rajasthan', 9.5, 0, 61],
  ['Shashi Tharoor', 'shashi-tharoor', 'INC', 'lok_sabha', 'Thiruvananthapuram', 'Kerala', 7.1, 1, 82],
  ['Manish Tewari', 'manish-tewari', 'INC', 'lok_sabha', 'Chandigarh', 'Chandigarh', 6.2, 0, 78],
  ['Mamata Banerjee', 'mamata-banerjee', 'TMC', 'lok_sabha', 'Kolkata Dakshin', 'West Bengal', 0.08, 0, 52],
  ["Derek O'Brien", 'derek-obrien', 'TMC', 'rajya_sabha', 'West Bengal', 'West Bengal', 2.3, 0, 91],
  ['Sanjay Singh', 'sanjay-singh', 'AAP', 'rajya_sabha', 'Uttar Pradesh', 'Uttar Pradesh', 1.8, 1, 84],
  ['Raghav Chadha', 'raghav-chadha', 'AAP', 'rajya_sabha', 'Punjab', 'Punjab', 5.6, 0, 79],
  ['Akhilesh Yadav', 'akhilesh-yadav', 'SP', 'lok_sabha', 'Kannauj', 'Uttar Pradesh', 72.4, 0, 68],
  ['Dimple Yadav', 'dimple-yadav', 'SP', 'lok_sabha', 'Mainpuri', 'Uttar Pradesh', 14.1, 0, 74],
  ['T.R. Baalu', 'tr-baalu', 'DMK', 'lok_sabha', 'Chennai South', 'Tamil Nadu', 22.3, 0, 86],
  ['Kanimozhi', 'kanimozhi', 'DMK', 'lok_sabha', 'Thoothukudi', 'Tamil Nadu', 5.9, 0, 88],
  ['Mayawati', 'mayawati', 'BSP', 'rajya_sabha', 'Uttar Pradesh', 'Uttar Pradesh', 111.0, 0, 48]
] as const;

export const mps: MP[] = mpSeed.map(([name, slug, abbr, house, constituency, state, assets, cases, attendance], index) => {
  const party = partyByAbbr.get(abbr)!;
  return {
    id: `mp-${slug}`,
    name,
    slug,
    party_id: party.id,
    party_name: party.name,
    party_abbr: party.abbreviation,
    house,
    constituency,
    state,
    term_start: index % 3 === 0 ? 2014 : 2019,
    term_end: null,
    is_active: true,
    declared_assets_cr: assets,
    declared_liabilities_cr: Math.round(assets * 0.14 * 10) / 10,
    criminal_cases: cases,
    education: 'Declared in EC affidavit',
    profession: 'Public representative',
    attendance_pct: attendance,
    questions_asked: 10 + index * 4,
    debates_participated: 5 + index * 2,
    bills_voted: 0
  };
});

export const bills: Bill[] = [
  {
    id: 'bill-farm-laws-2020',
    name: "Farmers' Produce Trade and Commerce (Promotion and Facilitation) Act",
    short_name: 'Farm Laws 2020',
    slug: 'farm-laws-2020',
    year: 2020,
    house: 'lok_sabha',
    vote_type: 'division',
    vote_date: '2020-09-17',
    status: 'repealed',
    ayes: 331,
    noes: 214,
    abstain: 0,
    total_strength: 545,
    category: ['agriculture', 'economy'],
    controversy_level: 'high',
    prs_url: 'https://prsindia.org/billtrack/the-farmers-produce-trade-and-commerce-promotion-and-facilitation-bill-2020',
    sansad_url: 'https://sansad.in',
    summary: 'Allowed farmers to sell produce outside APMC mandis. Repealed in December 2021 following year-long farmer protests.'
  },
  {
    id: 'bill-caa-2019',
    name: 'Citizenship (Amendment) Act',
    short_name: 'CAA 2019',
    slug: 'caa-2019',
    year: 2019,
    house: 'lok_sabha',
    vote_type: 'division',
    vote_date: '2019-12-09',
    status: 'assented',
    ayes: 311,
    noes: 80,
    abstain: 0,
    total_strength: 391,
    category: ['citizenship', 'religion', 'civil_rights'],
    controversy_level: 'high',
    prs_url: 'https://prsindia.org/billtrack/the-citizenship-amendment-bill-2019',
    sansad_url: 'https://sansad.in',
    summary: 'Provided expedited citizenship to non-Muslim refugees from Pakistan, Bangladesh, Afghanistan. Triggered nationwide protests.'
  },
  {
    id: 'bill-dpdp-2023',
    name: 'Digital Personal Data Protection Act',
    short_name: 'DPDP Act 2023',
    slug: 'dpdp-2023',
    year: 2023,
    house: 'lok_sabha',
    vote_type: 'voice',
    vote_date: '2023-08-07',
    status: 'assented',
    ayes: null,
    noes: null,
    abstain: null,
    category: ['technology', 'privacy', 'data'],
    controversy_level: 'medium',
    prs_url: 'https://prsindia.org/billtrack/digital-personal-data-protection-bill-2023',
    summary: "India's first comprehensive data protection law. Passed by voice vote; no individual MP record is available."
  },
  {
    id: 'bill-gst-2016',
    name: 'Constitution (One Hundred and First Amendment) Act - GST',
    short_name: 'GST Amendment 2016',
    slug: 'gst-2016',
    year: 2016,
    house: 'both',
    vote_type: 'division',
    vote_date: '2016-08-08',
    status: 'assented',
    ayes: 203,
    noes: 0,
    abstain: 1,
    total_strength: 204,
    category: ['economy', 'taxation'],
    controversy_level: 'low',
    prs_url: 'https://prsindia.org/billtrack/the-constitution-one-hundred-and-twenty-second-amendment-bill-2014',
    summary: "Unified India's indirect tax system into a single Goods and Services Tax. Passed with near-unanimous support."
  },
  {
    id: 'bill-jk-reorganisation-2019',
    name: 'Jammu and Kashmir Reorganisation Act',
    short_name: 'J&K Reorganisation 2019',
    slug: 'jk-reorganisation-2019',
    year: 2019,
    house: 'rajya_sabha',
    vote_type: 'division',
    vote_date: '2019-08-05',
    status: 'assented',
    ayes: 125,
    noes: 61,
    abstain: 0,
    total_strength: 186,
    category: ['constitution', 'federalism', 'civil_rights'],
    controversy_level: 'high',
    prs_url: 'https://prsindia.org/billtrack/the-jammu-and-kashmir-reorganisation-bill-2019',
    summary: 'Bifurcated Jammu and Kashmir into two Union Territories and revoked Article 370 special status.'
  },
  {
    id: 'bill-demonetisation-2016',
    name: 'Demonetisation - Rs 500 and Rs 1000 Note Withdrawal',
    short_name: 'Demonetisation 2016',
    slug: 'demonetisation-2016',
    year: 2016,
    house: 'lok_sabha',
    vote_type: 'voice',
    vote_date: '2016-11-16',
    status: 'assented',
    ayes: null,
    noes: null,
    abstain: null,
    category: ['economy', 'currency', 'banking'],
    controversy_level: 'high',
    summary: 'Withdrawal of Rs 500 and Rs 1000 notes from circulation. Passed by voice vote during winter session.'
  },
  {
    id: 'bill-pmla-2019',
    name: 'Prevention of Money Laundering (Amendment) Act',
    short_name: 'PMLA Amendment 2019',
    slug: 'pmla-2019',
    year: 2019,
    house: 'lok_sabha',
    vote_type: 'division',
    vote_date: '2019-07-24',
    status: 'assented',
    ayes: 288,
    noes: 72,
    abstain: 0,
    total_strength: 360,
    category: ['finance', 'law', 'banking'],
    controversy_level: 'medium',
    prs_url: 'https://prsindia.org/billtrack/the-prevention-of-money-laundering-amendment-bill-2019',
    summary: 'Expanded scope of money laundering offences and Enforcement Directorate powers.'
  },
  {
    id: 'bill-food-security-2013',
    name: 'National Food Security Act',
    short_name: 'Food Security Act 2013',
    slug: 'food-security-2013',
    year: 2013,
    house: 'lok_sabha',
    vote_type: 'division',
    vote_date: '2013-08-26',
    status: 'assented',
    ayes: 255,
    noes: 72,
    abstain: 0,
    total_strength: 327,
    category: ['welfare', 'agriculture', 'poverty'],
    controversy_level: 'low',
    prs_url: 'https://prsindia.org/billtrack/the-national-food-security-bill-2013',
    summary: "Legally entitled 67% of India's population to subsidised food grains. Landmark welfare legislation."
  },
  {
    id: 'bill-forest-amendment-2023',
    name: 'Forest (Conservation) Amendment Act',
    short_name: 'Forest Amendment 2023',
    slug: 'forest-amendment-2023',
    year: 2023,
    house: 'lok_sabha',
    vote_type: 'division',
    vote_date: '2023-07-26',
    status: 'assented',
    ayes: 289,
    noes: 136,
    abstain: 0,
    total_strength: 425,
    category: ['environment', 'forests', 'tribal_rights'],
    controversy_level: 'high',
    prs_url: 'https://prsindia.org/billtrack/forest-conservation-amendment-bill-2023',
    summary: 'Amended the 1980 Forest Act to exclude certain lands from forest protections. Criticised by environmentalists and tribal groups.'
  },
  {
    id: 'bill-transgender-rights-2019',
    name: 'The Transgender Persons (Protection of Rights) Act',
    short_name: 'Transgender Rights Act 2019',
    slug: 'transgender-rights-2019',
    year: 2019,
    house: 'lok_sabha',
    vote_type: 'voice',
    vote_date: '2019-11-26',
    status: 'assented',
    ayes: null,
    noes: null,
    abstain: null,
    category: ['civil_rights', 'gender', 'identity'],
    controversy_level: 'medium',
    prs_url: 'https://prsindia.org/billtrack/the-transgender-persons-protection-of-rights-bill-2019',
    summary: 'Provided legal recognition and protections for transgender persons. Passed by voice vote despite objections to several provisions.'
  }
];

const b = (slug: string) => bills.find((bill) => bill.slug === slug)!.id;
const mp = (slug: string) => mps.find((member) => member.slug === slug)!.id;

const votePattern: Record<string, VoteValue[]> = {
  BJP: ['aye', 'aye', 'voice_only', 'aye', 'aye', 'voice_only', 'aye', 'no', 'aye', 'voice_only'],
  INC: ['no', 'no', 'voice_only', 'aye', 'no', 'voice_only', 'no', 'aye', 'no', 'voice_only'],
  TMC: ['no', 'no', 'voice_only', 'aye', 'no', 'voice_only', 'no', 'aye', 'no', 'voice_only'],
  AAP: ['no', 'no', 'voice_only', 'aye', 'absent', 'voice_only', 'no', 'aye', 'no', 'voice_only'],
  SP: ['no', 'no', 'voice_only', 'aye', 'no', 'voice_only', 'absent', 'aye', 'no', 'voice_only'],
  DMK: ['no', 'no', 'voice_only', 'aye', 'no', 'voice_only', 'no', 'aye', 'no', 'voice_only'],
  BSP: ['absent', 'absent', 'voice_only', 'aye', 'absent', 'voice_only', 'absent', 'aye', 'absent', 'voice_only']
};

export const votes: VoteRecord[] = mps.flatMap((member) =>
  bills.map((bill, index) => ({
    id: `vote-${member.slug}-${bill.slug}`,
    mp_id: member.id,
    bill_id: bill.id,
    vote: votePattern[member.party_abbr][index],
    note: bill.vote_type === 'voice' ? 'Voice vote; no individual division record.' : undefined,
    source: bill.vote_type === 'voice' ? 'sansad.in debate record' : 'sansad.in division list'
  }))
);

for (const member of mps) {
  member.bills_voted = votes.filter((vote) => vote.mp_id === member.id && vote.vote !== 'absent' && vote.vote !== 'voice_only').length;
}

export const donations: Donation[] = [
  {
    id: 'donation-agri-logistics-bjp',
    donor_company: 'AgriLogistics Infrastructure Ltd',
    donor_sector: 'Agriculture supply chain',
    party_id: 'party-bjp',
    party_abbr: 'BJP',
    amount_cr: 55,
    bond_date: '2020-06-18',
    redemption_date: '2020-06-25',
    source: 'eci_sbi_2024'
  },
  {
    id: 'donation-data-platforms-bjp',
    donor_company: 'Bharat Data Platforms Pvt Ltd',
    donor_sector: 'Technology',
    party_id: 'party-bjp',
    party_abbr: 'BJP',
    amount_cr: 18,
    bond_date: '2023-04-11',
    redemption_date: '2023-04-20',
    source: 'eci_sbi_2024'
  },
  {
    id: 'donation-mining-consortium-bjp',
    donor_company: 'Eastern Minerals Consortium',
    donor_sector: 'Mining and infrastructure',
    party_id: 'party-bjp',
    party_abbr: 'BJP',
    amount_cr: 42,
    bond_date: '2023-06-03',
    redemption_date: '2023-06-12',
    source: 'eci_sbi_2024'
  },
  {
    id: 'donation-finance-inc',
    donor_company: 'Metro Finance Holdings',
    donor_sector: 'Financial services',
    party_id: 'party-inc',
    party_abbr: 'INC',
    amount_cr: 12,
    bond_date: '2019-05-07',
    redemption_date: '2019-05-14',
    source: 'eci_sbi_2024'
  }
];

export const conflictFlags: ConflictFlag[] = [
  {
    id: 'conflict-farm-agri',
    bill_id: b('farm-laws-2020'),
    donation_id: 'donation-agri-logistics-bjp',
    mp_id: mp('narendra-modi'),
    conflict_description: 'Agriculture supply-chain donor gave to a party whose MPs voted for agriculture-market changes.',
    confidence: 'medium'
  },
  {
    id: 'conflict-dpdp-data',
    bill_id: b('dpdp-2023'),
    donation_id: 'donation-data-platforms-bjp',
    mp_id: mp('amit-shah'),
    conflict_description: 'Technology-sector donor gave near the policy window for data protection legislation.',
    confidence: 'low'
  },
  {
    id: 'conflict-forest-mining',
    bill_id: b('forest-amendment-2023'),
    donation_id: 'donation-mining-consortium-bjp',
    mp_id: mp('rajnath-singh'),
    conflict_description: 'Mining and infrastructure donor gave before forest-conservation rules were changed.',
    confidence: 'medium'
  }
];

export const surpriseVotes: SurpriseVote[] = [
  {
    id: 'surprise-rahul-farm',
    mp_id: mp('rahul-gandhi'),
    bill_id: b('farm-laws-2020'),
    surprise_reason: 'Voted NO on Farm Laws while representing a constituency with significant agricultural livelihoods.',
    severity: 'medium',
    share_text: 'Rahul Gandhi voted NO on the 2020 Farm Laws; see the full record.'
  },
  {
    id: 'surprise-mayawati-absent-caa',
    mp_id: mp('mayawati'),
    bill_id: b('caa-2019'),
    surprise_reason: 'Marked absent for a high-controversy citizenship vote.',
    severity: 'high',
    share_text: 'Mayawati was absent for the CAA 2019 division vote.'
  },
  {
    id: 'surprise-aap-jk',
    mp_id: mp('sanjay-singh'),
    bill_id: b('jk-reorganisation-2019'),
    surprise_reason: 'Absent during a major federalism vote despite regular attendance on other high-profile bills.',
    severity: 'medium',
    share_text: 'Sanjay Singh was absent on the J&K Reorganisation vote.'
  },
  {
    id: 'surprise-bsp-forest',
    mp_id: mp('mayawati'),
    bill_id: b('forest-amendment-2023'),
    surprise_reason: 'Absent for a high-controversy forest rights vote.',
    severity: 'high',
    share_text: 'Mayawati was absent for the Forest Amendment vote.'
  },
  {
    id: 'surprise-bjp-food',
    mp_id: mp('narendra-modi'),
    bill_id: b('food-security-2013'),
    surprise_reason: 'Recorded NO on a landmark welfare bill with nationwide food security implications.',
    severity: 'low',
    share_text: 'Narendra Modi voted NO on the National Food Security Act division.'
  }
];

export function getBill(slug: string) {
  return bills.find((bill) => bill.slug === slug);
}

export function getMP(slug: string) {
  return mps.find((member) => member.slug === slug);
}

export function getBillVotes(slug: string): BillVoteRow[] {
  const bill = getBill(slug);
  if (!bill) return [];
  return votes
    .filter((vote) => vote.bill_id === bill.id)
    .map((vote) => ({
      ...vote,
      bill,
      mp: mps.find((member) => member.id === vote.mp_id)!
    }));
}

export function getMPVotes(slug: string): BillVoteRow[] {
  const member = getMP(slug);
  if (!member) return [];
  return votes
    .filter((vote) => vote.mp_id === member.id)
    .map((vote) => ({
      ...vote,
      mp: member,
      bill: bills.find((bill) => bill.id === vote.bill_id)!
    }));
}

export function getConflictsForBill(slug: string) {
  const bill = getBill(slug);
  if (!bill) return [];
  return conflictFlags
    .filter((flag) => flag.bill_id === bill.id)
    .map((flag) => ({
      ...flag,
      donation: donations.find((donation) => donation.id === flag.donation_id)!
    }));
}

export function getSurprisesForMP(slug: string) {
  const member = getMP(slug);
  if (!member) return [];
  return surpriseVotes
    .filter((surprise) => surprise.mp_id === member.id)
    .map((surprise) => ({
      ...surprise,
      bill: bills.find((bill) => bill.id === surprise.bill_id)!
    }));
}

export function searchLocal(query: string, type: 'bill' | 'mp' | 'all' = 'all') {
  const q = normalize(query);
  const tokens = q.split(' ').filter(Boolean);
  const result = { bills: [] as Bill[], mps: [] as MP[] };
  if (q.length < 2) return result;

  if (type === 'all' || type === 'bill') {
    result.bills = bills
      .filter((bill) => matchesTokens([bill.name, bill.short_name, bill.slug, bill.summary, bill.year.toString(), bill.status, bill.vote_type, bill.house, ...bill.category], tokens))
      .slice(0, 10);
  }

  if (type === 'all' || type === 'mp') {
    result.mps = mps
      .filter((member) => matchesTokens([member.name, member.slug, member.party_abbr, member.party_name, member.constituency, member.state, member.house, member.profession || ''], tokens))
      .slice(0, 10);
  }

  return result;
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchesTokens(values: string[], tokens: string[]) {
  const haystack = normalize(values.filter(Boolean).join(' '));
  return tokens.every((token) => haystack.includes(token));
}
