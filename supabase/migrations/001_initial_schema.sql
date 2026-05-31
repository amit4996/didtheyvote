CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE parties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  abbreviation TEXT,
  ideology TEXT,
  founded_year INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE mps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  photo_url TEXT,
  party_id UUID REFERENCES parties(id),
  house TEXT CHECK (house IN ('lok_sabha', 'rajya_sabha')),
  constituency TEXT,
  state TEXT,
  term_start INT,
  term_end INT,
  is_active BOOLEAN DEFAULT TRUE,
  declared_assets_cr NUMERIC,
  declared_liabilities_cr NUMERIC,
  criminal_cases INT DEFAULT 0,
  education TEXT,
  profession TEXT,
  attendance_pct NUMERIC,
  questions_asked INT DEFAULT 0,
  debates_participated INT DEFAULT 0,
  bills_voted INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_name TEXT,
  bill_number TEXT,
  year INT,
  house TEXT CHECK (house IN ('lok_sabha', 'rajya_sabha', 'both')),
  status TEXT CHECK (status IN ('introduced', 'passed_ls', 'passed_rs', 'passed_both', 'assented', 'repealed', 'lapsed')),
  vote_type TEXT CHECK (vote_type IN ('division', 'voice', 'no_vote')),
  vote_date DATE,
  category TEXT[],
  summary TEXT,
  full_text_url TEXT,
  prs_url TEXT,
  sansad_url TEXT,
  controversy_level TEXT CHECK (controversy_level IN ('low','medium','high')),
  ayes INT,
  noes INT,
  abstain INT,
  total_strength INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mp_id UUID REFERENCES mps(id) ON DELETE CASCADE,
  bill_id UUID REFERENCES bills(id) ON DELETE CASCADE,
  vote TEXT CHECK (vote IN ('aye', 'no', 'abstain', 'absent', 'voice_only')),
  note TEXT,
  source TEXT DEFAULT 'sansad.in',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(mp_id, bill_id)
);

CREATE TABLE donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_company TEXT NOT NULL,
  donor_sector TEXT,
  party_id UUID REFERENCES parties(id),
  amount_cr NUMERIC NOT NULL,
  bond_date DATE,
  redemption_date DATE,
  source TEXT DEFAULT 'eci_sbi_2024',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE conflict_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES bills(id),
  donation_id UUID REFERENCES donations(id),
  mp_id UUID REFERENCES mps(id),
  conflict_description TEXT,
  confidence TEXT CHECK (confidence IN ('high','medium','low')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE constituencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  type TEXT CHECK (type IN ('general','sc','st')),
  population INT,
  literacy_pct NUMERIC,
  muslim_pct NUMERIC,
  sc_pct NUMERIC,
  st_pct NUMERIC,
  urban_pct NUMERIC,
  primary_occupation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE surprise_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mp_id UUID REFERENCES mps(id),
  bill_id UUID REFERENCES bills(id),
  surprise_reason TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('low','medium','high')),
  share_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE VIEW mp_stats AS
SELECT
  m.id, m.name, m.slug, m.photo_url,
  p.name AS party_name,
  p.abbreviation AS party_abbr,
  m.house, m.constituency, m.state,
  m.declared_assets_cr, m.criminal_cases,
  m.attendance_pct, m.questions_asked, m.bills_voted,
  COUNT(v.id) FILTER (WHERE v.vote = 'aye') AS total_ayes,
  COUNT(v.id) FILTER (WHERE v.vote = 'no') AS total_noes,
  COUNT(v.id) FILTER (WHERE v.vote = 'absent') AS total_absent
FROM mps m
LEFT JOIN parties p ON m.party_id = p.id
LEFT JOIN votes v ON v.mp_id = m.id
GROUP BY m.id, p.name, p.abbreviation;

CREATE VIEW bill_summary AS
SELECT
  b.*,
  COUNT(v.id) FILTER (WHERE v.vote = 'aye') AS recorded_ayes,
  COUNT(v.id) FILTER (WHERE v.vote = 'no') AS recorded_noes,
  COUNT(v.id) FILTER (WHERE v.vote = 'absent') AS recorded_absent,
  COUNT(cf.id) AS conflict_count
FROM bills b
LEFT JOIN votes v ON v.bill_id = b.id
LEFT JOIN conflict_flags cf ON cf.bill_id = b.id
GROUP BY b.id;

ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE mps ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conflict_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE surprise_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read parties" ON parties FOR SELECT USING (true);
CREATE POLICY "Public read mps" ON mps FOR SELECT USING (true);
CREATE POLICY "Public read bills" ON bills FOR SELECT USING (true);
CREATE POLICY "Public read votes" ON votes FOR SELECT USING (true);
CREATE POLICY "Public read donations" ON donations FOR SELECT USING (true);
CREATE POLICY "Public read conflict flags" ON conflict_flags FOR SELECT USING (true);
CREATE POLICY "Public read surprise votes" ON surprise_votes FOR SELECT USING (true);

-- Some Postgres builds mark full-text functions as non-IMMUTABLE which
-- prevents using them in generation expressions. Instead we add a
-- regular `tsvector` column and maintain it with a trigger that runs
-- `to_tsvector(...)` on INSERT/UPDATE. This is compatible and performant.

ALTER TABLE bills
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION bills_search_vector_trigger() RETURNS trigger AS $$
begin
  new.search_vector := to_tsvector('english',
    coalesce(new.name,'') || ' ' || coalesce(new.short_name,'') || ' ' || coalesce(new.summary,'') || ' ' || coalesce(array_to_string(new.category,' '), '')
  );
  return new;
end
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS bills_search_vector_update ON bills;
CREATE TRIGGER bills_search_vector_update
BEFORE INSERT OR UPDATE ON bills
FOR EACH ROW EXECUTE FUNCTION bills_search_vector_trigger();

CREATE INDEX IF NOT EXISTS bills_search_idx ON bills USING GIN (search_vector);

ALTER TABLE mps
  ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION mps_search_vector_trigger() RETURNS trigger AS $$
begin
  new.search_vector := to_tsvector('english',
    coalesce(new.name,'') || ' ' || coalesce(new.constituency,'') || ' ' || coalesce(new.state,'')
  );
  return new;
end
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS mps_search_vector_update ON mps;
CREATE TRIGGER mps_search_vector_update
BEFORE INSERT OR UPDATE ON mps
FOR EACH ROW EXECUTE FUNCTION mps_search_vector_trigger();

CREATE INDEX IF NOT EXISTS mps_search_idx ON mps USING GIN (search_vector);

CREATE INDEX votes_mp_id_idx ON votes(mp_id);
CREATE INDEX votes_bill_id_idx ON votes(bill_id);
CREATE INDEX mps_party_id_idx ON mps(party_id);
CREATE INDEX mps_state_idx ON mps(state);
CREATE INDEX bills_year_idx ON bills(year);
CREATE INDEX bills_category_idx ON bills USING GIN(category);
