import type { Donation } from '@/lib/types';
import { SourceBadge } from './SourceBadge';

export function DonorConflictAlert({ conflicts }: { conflicts: Array<{ conflict_description: string; confidence: string; donation: Donation }> }) {
  if (!conflicts.length) return null;

  return (
    <section className="panel space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Companies that donated to parties voting FOR this bill</h2>
        <p className="mt-2 text-sm text-slate-600">
          This juxtaposes publicly available donation data with voting records. It does not imply wrongdoing; that determination is for citizens and investigative journalists.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2">Company</th>
              <th>Sector</th>
              <th>Party</th>
              <th>Amount</th>
              <th>Bond date</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {conflicts.map((conflict) => (
              <tr key={conflict.donation.id}>
                <td className="py-3 font-medium">{conflict.donation.donor_company}</td>
                <td>{conflict.donation.donor_sector}</td>
                <td>{conflict.donation.party_abbr}</td>
                <td>Rs {conflict.donation.amount_cr} Cr</td>
                <td>{conflict.donation.bond_date}</td>
                <td>{conflict.confidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceBadge label="SBI electoral bonds disclosure, ordered by Supreme Court of India, 2024" href="https://www.eci.gov.in/electoral-bonds" />
    </section>
  );
}
