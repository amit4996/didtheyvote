import { bills, mps, surpriseVotes, votes } from '@/lib/data';

export const revalidate = 3600;

export default function InsightsPage() {
  const highBillIds = bills.filter((bill) => bill.controversy_level === 'high').map((bill) => bill.id);
  const absentHigh = votes.filter((vote) => vote.vote === 'absent' && highBillIds.includes(vote.bill_id));
  const absentCounts = mps
    .map((member) => ({ member, count: absentHigh.filter((vote) => vote.mp_id === member.id).length }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const noOpposition = bills.filter((bill) => bill.vote_type === 'division' && bill.noes === 0);
  const mostAbsentByBill = bills
    .map((bill) => ({ bill, count: votes.filter((vote) => vote.bill_id === bill.id && vote.vote === 'absent').length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const criminalByParty = [...new Set(mps.map((member) => member.party_abbr))].map((party) => ({
    party,
    cases: mps.filter((member) => member.party_abbr === party).reduce((sum, member) => sum + member.criminal_cases, 0)
  })).sort((a, b) => b.cases - a.cases);

  const cards = [
    ...absentCounts.map((row) => `${row.member.name} was absent for ${row.count} high-controversy vote(s).`),
    ...noOpposition.map((bill) => `${bill.short_name} passed without a recorded opposing vote.`),
    ...criminalByParty.slice(0, 3).map((row) => `${row.party} MPs in seed data have ${row.cases} declared criminal case(s).`),
    ...mostAbsentByBill.map((row) => `${row.bill.short_name} had ${row.count} absent MP(s) in the seed record.`),
    ...surpriseVotes.map((item) => item.share_text)
  ].slice(0, 12);

  return (
    <main className="container-page space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-bold">Insights</h1>
        <p className="mt-2 text-slate-600">Notable patterns computed from vote, bill, party, and affidavit data. No AI API is used.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((text) => {
          const shareText = `${text} - Check your MP's record: https://yourdomain.in`;
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
          return (
            <article key={text} className="panel">
              <p className="font-medium">{text}</p>
              <div className="mt-4 flex gap-2">
                <a className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white" href={twitterUrl} target="_blank" rel="noreferrer">Share on X</a>
                <a className="rounded-md border bg-white px-3 py-2 text-sm" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
