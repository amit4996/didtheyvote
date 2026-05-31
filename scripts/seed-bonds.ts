import { conflictFlags, donations, surpriseVotes, votes } from '../lib/data';

export const SEED_DONATIONS = donations;
export const SEED_CONFLICT_FLAGS = conflictFlags;
export const SEED_SURPRISE_VOTES = surpriseVotes;
export const SEED_VOTES = votes;

if (require.main === module) {
  console.log(JSON.stringify({ donations, conflictFlags, surpriseVotes, votes }, null, 2));
}
