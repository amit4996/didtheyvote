import { notFound } from 'next/navigation';
import { MPAvatar } from '@/components/MPAvatar';
import { MPVoteTable } from '@/components/MPVoteTable';
import { SourceBadge } from '@/components/SourceBadge';
import { donations, getSurprisesForMP, mps } from '@/lib/data';
import { getMPBySlug, getMPVoteRows } from '@/lib/repository';

export const revalidate = 3600;

export function generateStaticParams() {
  return mps.map((member) => ({ slug: member.slug }));
}

export default async function MPPage({ params }: { params: { slug: string } }) {
  const [member, rows] = await Promise.all([
    getMPBySlug(params.slug),
    getMPVoteRows(params.slug)
  ]);
  if (!member) notFound();

  const surprises = getSurprisesForMP(params.slug);
  const partyDonations = donations.filter((donation) => donation.party_id === member.party_id);

  return (
    <main className="container-page space-y-6 py-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <MPAvatar name={member.name} party={member.party_abbr} size="lg" />
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-orange-50 text-orange-800">{member.party_abbr}</span>
            <span className="badge bg-slate-50 text-slate-700">{member.house.replace('_', ' ')}</span>
          </div>
          <h1 className="mt-2 text-4xl font-bold">{member.name}</h1>
          <p className="mt-1 text-slate-600">{member.constituency}, {member.state} - active since {member.term_start}</p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Attendance" value={`${member.attendance_pct}%`} />
        <Stat label="Bills voted" value={member.bills_voted.toString()} />
        <Stat label="Assets" value={`Rs ${member.declared_assets_cr} Cr`} />
        <Stat label="Criminal cases" value={member.criminal_cases.toString()} />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Voting record</h2>
        <MPVoteTable votes={rows} />
      </section>

      {surprises.length ? (
        <section className="panel">
          <h2 className="text-xl font-semibold">Surprising votes</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {surprises.map((surprise) => (
              <article key={surprise.id} className="rounded-md border bg-white p-3">
                <p className="font-medium">{surprise.surprise_reason}</p>
                <p className="mt-1 text-sm text-slate-600">{surprise.bill.short_name}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel">
        <h2 className="text-xl font-semibold">Donor connections</h2>
        <p className="mt-2 text-sm text-slate-600">Party received donations from these sectors around the time major legislation was debated.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {partyDonations.length ? partyDonations.map((donation) => <span key={donation.id} className="badge bg-white">{donation.donor_sector}: Rs {donation.amount_cr} Cr</span>) : <span className="text-sm text-slate-600">No seeded donation records for this party.</span>}
        </div>
        <div className="mt-4">
          <SourceBadge label="SBI electoral bonds disclosure 2024" href="https://www.eci.gov.in/electoral-bonds" />
        </div>
      </section>

      <section className="rounded-lg border bg-slate-50 p-4 text-sm text-slate-700">
        Asset and criminal case data is self-declared in EC affidavits. Source: MyNeta.info / Association for Democratic Reforms.
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      <SourceBadge label="MyNeta / Sansad" href="https://www.myneta.info" />
    </div>
  );
}
