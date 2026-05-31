import { bills } from '../lib/data';

export const SEED_BILLS = bills.map(({ id: _id, ...bill }) => bill);

if (require.main === module) {
  console.log(JSON.stringify(SEED_BILLS, null, 2));
}
