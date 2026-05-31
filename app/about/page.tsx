import { SourceBadge } from '@/components/SourceBadge';
import type { ReactNode } from 'react';

export const revalidate = 3600;

const sources = [
  ['Sansad.in', 'Official vote records, attendance, bill text', 'Government of India', 'https://sansad.in'],
  ['PRS Legislative Research', 'Bill summaries, tracking, analysis', 'Independent civil society', 'https://prsindia.org'],
  ['MyNeta.info', 'MP assets, criminal cases from EC affidavits', 'EC-mandated, run by ADR', 'https://www.myneta.info'],
  ['Election Commission of India', 'Electoral data and party finances', 'Constitutional body', 'https://www.eci.gov.in'],
  ['SBI Electoral Bonds 2024', 'Donor-party match data', 'Supreme Court ordered disclosure', 'https://www.eci.gov.in/electoral-bonds'],
  ['Census of India 2011', 'Constituency demographics', 'Government of India', 'https://censusindia.gov.in']
];

export default function AboutPage() {
  return (
    <main className="container-page space-y-6 py-8">
      <h1 className="text-3xl font-bold">Methodology</h1>
      <Section title="What this is and what it is not">
        This is a read-only public-interest transparency tracker. It presents official and self-declared public data in a searchable format; it does not make allegations or legal conclusions.
      </Section>
      <Section title="How votes are matched to MPs">
        Division votes are matched by MP name, house, party, and constituency where official records provide individual votes. Voice votes are marked separately because Parliament does not record individual positions.
      </Section>
      <Section title="What voice vote means">
        A voice vote records the presiding officer&apos;s judgment of the chamber&apos;s response. It creates a democratic visibility problem because citizens cannot verify how an individual MP voted.
      </Section>
      <Section title="Electoral bonds">
        Donor connections juxtapose Supreme Court ordered SBI electoral bond disclosures with voting records. The app presents facts, timing, sector, and party; it does not imply wrongdoing.
      </Section>
      <section className="panel overflow-x-auto">
        <h2 className="text-xl font-semibold">Data sources</h2>
        <table className="mt-4 w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr><th className="py-2">Source</th><th>What it provides</th><th>Credibility</th><th>URL</th></tr>
          </thead>
          <tbody className="divide-y">
            {sources.map(([name, provides, credibility, href]) => (
              <tr key={name}>
                <td className="py-3 font-medium">{name}</td>
                <td>{provides}</td>
                <td>{credibility}</td>
                <td><SourceBadge label={name} href={href} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Section title="Limitations">
        Asset and criminal case figures are self-declared in election affidavits. Historical records can be incomplete, party names can change, and voice votes do not provide individual MP-level accountability.
      </Section>
      <Section title="Contribute or report errors">
        Open a GitHub issue with the source URL, the affected MP or bill, and a short correction note. The contact form is intentionally a console-only scaffold in the zero-cost MVP.
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-slate-700">{children}</p>
    </section>
  );
}
