import { CompareClient } from '@/components/CompareClient';
import { bills, mps, votes } from '@/lib/data';

export const revalidate = 3600;

export default function ComparePage() {
  return (
    <main className="container-page space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-bold">Compare MPs</h1>
        <p className="mt-2 text-slate-600">Choose two MPs to compare attendance, assets, voting alignment, and major bill history.</p>
      </div>
      <CompareClient mps={mps} bills={bills} votes={votes} />
    </main>
  );
}
