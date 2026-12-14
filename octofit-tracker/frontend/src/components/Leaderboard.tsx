import { CapabilityCard } from './CapabilityCard.js';
import { getLeaderboard } from '../api/client.js';
import { useApiList } from '../hooks/useApiList.js';

export default function Leaderboard() {
  const state = useApiList(getLeaderboard);
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No rankings yet."
      state={state}
      renderItem={(entry) => (
        <><strong>#{entry.rank} {entry.teamName}</strong> — {entry.totalPoints} points</>
      )}
    />
  );
}
