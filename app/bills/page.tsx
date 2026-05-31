import { BillDirectoryClient } from '@/components/BillDirectoryClient';
import { SearchBar } from '@/components/SearchBar';
import { getAllBills } from '@/lib/repository';

export const revalidate = 3600;

export default async function BillsPage() {
  const allBills = await getAllBills();

  return (
    <main className="container-page py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Bills</h1>
        <p className="mt-2 text-slate-600">Search legislation by topic, status, year, or controversy level.</p>
      </div>
      <SearchBar compact />
      <div className="mt-8">
        <BillDirectoryClient bills={allBills} />
      </div>
    </main>
  );
}
