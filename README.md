# Did They Vote For It?

Indian Parliament, made readable. Search any bill, see every vote.

This is a zero-cost community MVP for making Indian parliamentary data searchable and understandable. It uses Next.js, Tailwind CSS, Supabase PostgreSQL, and local seed fallbacks so the app can run immediately without paid APIs.

Important data note: the repository includes demo seed data so the UI works immediately. For complete MP, bill, party, vote, donation, and affidavit coverage, load the full public datasets into Supabase using the schema in `supabase/migrations/001_initial_schema.sql`. When Supabase env vars are configured, the bill and MP directories read from Supabase instead of the seed fallback.

## Tech Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Supabase Free Tier for PostgreSQL, Row Level Security, and full-text search
- No authentication required for public views
- No AI API, Redis, email service, analytics service, or paid dependency required for the MVP

## Local Setup

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Build for production:

```bash
npm run build
```

Run the production build:

```bash
npm run start
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the Supabase values when using a real Supabase project.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

The app has a local seed-data fallback. If Supabase variables are missing, `/api/search` still works against local in-repo data.

Removed/not needed in this version:

```env
ANTHROPIC_API_KEY=removed
UPSTASH_REDIS_REST_URL=removed
UPSTASH_REDIS_REST_TOKEN=removed
RESEND_API_KEY=removed
NEXT_PUBLIC_POSTHOG_KEY=removed
```

## App Routes

| Route | Purpose |
| --- | --- |
| `/` | Dashboard homepage with search, metrics, party landscape, trending bills, and surprise vote teasers |
| `/bills` | Supabase-backed bill directory with filters and newest-first default sorting |
| `/bills/[slug]` | Individual bill page with summary, vote bar, MP vote table, voice vote warning, conflict flags, and related bills |
| `/mp` | Supabase-backed MP directory with filters and sort controls |
| `/mp/[slug]` | Individual MP profile with attendance, assets, criminal cases, voting record, donor links, and disclaimers |
| `/compare` | Compare two MPs side by side |
| `/insights` | Computed insights from bills, MPs, votes, and surprise vote records |
| `/about` | Methodology, limitations, data sources, and legal framing |

## API Endpoints

### `POST /api/search`

Searches bills and MPs.

Request body:

```json
{
  "query": "farm laws",
  "type": "all"
}
```

`type` can be:

- `all`
- `bill`
- `mp`

Response shape:

```json
{
  "bills": [],
  "mps": []
}
```

When Supabase is configured, this endpoint uses Supabase/PostgreSQL search plus `ilike` fallback matching across common bill and MP fields. Without Supabase, it searches the local seed data in `lib/data.ts`.

Searchable bill fields:

- `name`
- `short_name`
- `summary`
- `status`
- `vote_type`
- `category`

Searchable MP fields:

- `name`
- `slug`
- `party_name`
- `party_abbr`
- `constituency`
- `state`
- `house`

## Database

The Supabase schema is in:

```text
supabase/migrations/001_initial_schema.sql
```

Main tables:

- `parties`
- `mps`
- `bills`
- `votes`
- `donations`
- `conflict_flags`
- `constituencies`
- `surprise_votes`

Views:

- `mp_stats`
- `bill_summary`

Row Level Security is enabled with public read policies for the read-only MVP.

Search indexes:

- `bills_search_idx`
- `mps_search_idx`

## Full Data Loading

The app is designed to display complete datasets once Supabase is populated.

Minimum full-data import order:

1. `parties`
2. `mps`
3. `bills`
4. `votes`
5. `donations`
6. `conflict_flags`
7. `surprise_votes`

Recommended source mapping:

| Target table | Primary source |
| --- | --- |
| `parties` | Election Commission of India and Sansad party records |
| `mps` | Sansad member pages plus MyNeta/ADR affidavit data |
| `bills` | PRS bill tracker plus Sansad bill text |
| `votes` | Sansad division lists and debate records |
| `donations` | ECI/SBI electoral bonds disclosures |
| `conflict_flags` | Project-maintained factual joins between bill categories, donations, parties, and dates |
| `surprise_votes` | Project-maintained computed insights |

The local seed data is intentionally small. It is useful for development, build verification, and UI demos; it is not a complete parliamentary dataset.

## Sorting and Filters

Default sorting:

- Bill directory: newest first by `year`, then `vote_date`
- MP voting record table: newest bills first
- Compare page vote history: newest bills first
- Related bills: newest first

Available bill filters:

- Text query
- Category
- Status
- Vote type
- Controversy level
- Sort by newest, oldest, controversy, support, or name

Available MP filters:

- Text query
- Party
- State
- House
- Has criminal cases
- Low attendance
- Sort by name, attendance, assets, cases, questions, or bills voted

Bill detail pages also include a "Did my MP vote for this bill?" lookup that searches MPs on that bill by name, party, constituency, or state.

## Seed Data

Seed and demo data live in:

```text
lib/data.ts
scripts/seed-bills.ts
scripts/seed-mps.ts
scripts/seed-bonds.ts
```

Print seed bills:

```bash
npm run seed:bills
```

Print seed MPs:

```bash
npm run seed:mps
```

Print seed votes, donations, conflict flags, and surprise votes:

```bash
npm run seed:bonds
```

The current demo seed data includes:

- Major bills such as Farm Laws 2020, CAA 2019, DPDP Act 2023, GST Amendment 2016, J&K Reorganisation 2019, and Forest Amendment 2023
- Sample MPs across BJP, INC, TMC, AAP, SP, DMK, and BSP
- Vote records for all seeded MPs across seeded bills
- Electoral bond-style donation records
- Conflict flag examples
- At least 5 surprise vote insights
- Expanded party metadata for common national and regional parties so filters are ready for full imports

## Data Sources

| Source | Provides | URL |
| --- | --- | --- |
| Sansad.in | Official vote records, attendance, bill text | `https://sansad.in` |
| PRS Legislative Research | Bill summaries, tracking, analysis | `https://prsindia.org` |
| MyNeta.info | MP assets and criminal cases from EC affidavits | `https://www.myneta.info` |
| Association for Democratic Reforms | Affidavit and electoral transparency data | `https://adrindia.org` |
| Election Commission of India | Electoral data and party finances | `https://www.eci.gov.in` |
| SBI Electoral Bonds 2024 | Donor-party match data from Supreme Court ordered disclosure | `https://www.eci.gov.in/electoral-bonds` |
| Census of India 2011 | Demographic context | `https://censusindia.gov.in` |

## Important Legal and Editorial Notes

- Asset and criminal case data is self-declared in Election Commission affidavits.
- Donor conflict sections juxtapose public donation records with public voting records. They do not imply corruption, bribery, or wrongdoing.
- Voice votes are treated as a transparency issue because individual MP votes are not recorded.
- The MVP is read-only. There are no public comments, submissions, email delivery, or user accounts.

## Free-Tier Deployment

Recommended deployment:

- Vercel Hobby plan for the Next.js app
- Supabase Free Tier for PostgreSQL and public read APIs

Deployment checklist:

1. Create a GitHub repository for this project and push the current code.
2. Create a Supabase project on the free tier.
3. Run `supabase/migrations/001_initial_schema.sql` in your Supabase database.
4. Seed demo data locally or from the `scripts/seed-run.ts` script.
5. In Vercel, import the GitHub repository and deploy the app.
6. Add the required environment variables in Vercel.

### Vercel environment variables

Set these values in your Vercel project settings:

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your public Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (keep private; used for local scripts and GitHub Actions)

The app uses the anon key at runtime in the browser. The service role key is only needed for server-side seed/backup/insights scripts.

### Seed after deployment

After deploying, run the local seed script once with your `.env.local` values:

```bash
npm run seed:all
```

If you are using Supabase directly for production data, run the full import in this order:

1. `parties`
2. `mps`
3. `bills`
4. `votes`
5. `donations`
6. `conflict_flags`
7. `surprise_votes`

If you just want the demo experience, `npm run seed:all` is sufficient.

## GitHub Actions: scheduled insights & backups

This repository includes two scheduled workflows that run on GitHub Actions and upload JSON artifacts:

- `.github/workflows/cron-insights.yml` — runs `scripts/compute-insights.ts` daily and uploads `artifacts/insights-*.json`.
- `.github/workflows/backup.yml` — runs `scripts/export-backup.ts` weekly and uploads `artifacts/backup-*.json`.

Required repository secrets (set these in your GitHub repo Settings → Secrets → Actions):

- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (keep private)

The workflows run `npx tsx` to execute the TypeScript scripts. The scripts write JSON artifacts into the `artifacts/` folder which Actions uploads; you can download them from the workflow run or process them further in downstream jobs.

## What I added for you

- `scripts/compute-insights.ts` — scheduled insights generator (writes `artifacts/insights-*.json`).
- `scripts/export-backup.ts` — weekly JSON export of important tables (writes `artifacts/backup-*.json`).
- GitHub Actions workflows: `.github/workflows/cron-insights.yml` and `.github/workflows/backup.yml`.
- `.env.example` now includes an example `SUPABASE_DB_URL` for direct Postgres tools.

These are intended to be low-cost, free-tier-compatible automation steps. If you want, I can:

- Improve the `compute-insights.ts` script to directly upsert results into a database table (requires an updated schema migration).
- Add a CI workflow to run tests and `npm run build` on PRs.

---

Follow-up: set the GitHub repository secrets listed above, then enable the workflows by pushing these files to the `main` branch. After the first run you can download artifacts from the Actions run page.

## Verification

The production build has been verified locally with:

```bash
npm run build
```

Expected acceptance checks:

- Search `farm laws` and open the Farm Laws bill page.
- Open `/bills/dpdp-2023` and confirm the voice vote warning appears.
- Open `/mp/rahul-gandhi` and confirm attendance, assets, criminal cases, and vote history are shown.
- Open `/compare` and compare two MPs.
- Open `/insights` and confirm shareable computed insights are shown.
