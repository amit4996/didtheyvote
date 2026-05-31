import { DashboardMetrics } from '@/components/DashboardMetrics';
import { BillCard } from '@/components/BillCard';
import { SearchBar } from '@/components/SearchBar';
import { SourceBadge } from '@/components/SourceBadge';
import { surpriseVotes, votes } from '@/lib/data';
import { getAllBills, getAllMPs, getAllParties } from '@/lib/repository';

export default async function HomePage() {
  const [allBills, allMPs, allParties] = await Promise.all([getAllBills(), getAllMPs(), getAllParties()]);
  const trending = allBills.filter((bill) => bill.controversy_level === 'high').slice(0, 3);
  const teasers = surpriseVotes.slice(0, 2);

  return (
    <main>
      <section className="border-b bg-[radial-gradient(circle_at_12%_18%,rgba(245,158,11,0.20),transparent_26%),radial-gradient(circle_at_88%_12%,rgba(20,184,166,0.22),transparent_28%),linear-gradient(135deg,#f8fafc_0%,#ecfeff_42%,#fff7ed_100%)]">
        <div className="container-page grid gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
          <div>
            <p className="mb-4 w-fit rounded-md border border-amber-200 bg-white/80 px-3 py-1 text-sm font-semibold text-teal-900">Public data, searchable by citizen questions</p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-normal text-slate-950 sm:text-6xl">Know how power voted.</h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-700 sm:text-xl">Search any bill, find your MP, compare records, and spot transparency gaps in voice votes and political donations.</p>
            <div className="mt-6 grid max-w-2xl grid-cols-3 gap-3">
              <HeroStat label="Bills" value={allBills.length.toString()} />
              <HeroStat label="MPs" value={allMPs.length.toString()} />
              <HeroStat label="Parties" value={allParties.length.toString()} />
            </div>
          </div>
          <div className="rounded-lg border bg-white/88 p-4 shadow-xl backdrop-blur">
            <SearchBar autoFocus />
            <div className="mt-5 rounded-lg bg-slate-950 p-4 text-white">
              <p className="text-sm font-semibold text-amber-300">Fast question examples</p>
              <div className="mt-3 grid gap-2 text-sm">
                <span className="rounded-md bg-white/10 px-3 py-2">Did Rahul Gandhi vote on CAA?</span>
                <span className="rounded-md bg-white/10 px-3 py-2">Which bills were voice votes?</span>
                <span className="rounded-md bg-white/10 px-3 py-2">Show high controversy environment bills</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DashboardMetrics bills={allBills} mps={allMPs} votes={votes} />

      <section className="container-page pb-10">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Party landscape</h2>
              <p className="mt-1 text-sm text-slate-600">Party filters use this list plus every party abbreviation present in MP records.</p>
            </div>
            <a href="/mp" className="text-sm font-semibold text-teal-800 hover:underline">Browse MPs</a>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {allParties.slice(0, 24).map((party) => (
              <span key={party.id} className="rounded-md border bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700" title={party.name}>
                {party.abbreviation}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y bg-white py-10">
        <div className="container-page">
          <h2 className="text-2xl font-semibold">Trending this week</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {trending.map((bill) => <BillCard key={bill.id} bill={bill} />)}
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <h2 className="text-2xl font-semibold">Surprising votes</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {teasers.map((item) => (
            <article key={item.id} className="panel">
              <p className="font-medium">{item.surprise_reason}</p>
              <button className="mt-4 rounded-md bg-teal-800 px-4 py-2 text-sm font-medium text-white" type="button">Share</button>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t bg-white py-8">
        <div className="container-page flex flex-wrap gap-2">
          <SourceBadge label="Sansad.in" href="https://sansad.in" />
          <SourceBadge label="PRS Legislative Research" href="https://prsindia.org" />
          <SourceBadge label="MyNeta" href="https://www.myneta.info" />
          <SourceBadge label="ADR" href="https://adrindia.org" />
        </div>
      </footer>
    </main>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-white/80 p-3 shadow-sm">
      <p className="text-2xl font-bold text-slate-950">{value}</p>
      <p className="text-xs font-medium uppercase text-slate-600">{label}</p>
    </div>
  );
}
