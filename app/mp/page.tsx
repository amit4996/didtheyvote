import { MPDirectoryClient } from '@/components/MPDirectoryClient';
import { SearchBar } from '@/components/SearchBar';
import { getAllMPs, getAllParties } from '@/lib/repository';

export const revalidate = 3600;

export default async function MPsPage() {
  const [allMPs, allParties] = await Promise.all([getAllMPs(), getAllParties()]);

  return (
    <main className="container-page py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">MP Directory</h1>
        <p className="mt-2 text-slate-600">Find MPs by name, party, constituency, or state.</p>
      </div>
      <SearchBar compact />
      <div className="mt-8">
        <MPDirectoryClient mps={allMPs} parties={allParties} />
      </div>
    </main>
  );
}
