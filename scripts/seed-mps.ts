import { mps } from '../lib/data';

export const SEED_MPS = mps.map(({ id: _id, party_id: _partyId, party_name: _partyName, party_abbr: party, ...member }) => ({
  ...member,
  party
}));

if (require.main === module) {
  console.log(JSON.stringify(SEED_MPS, null, 2));
}
