import { CapabilityCard } from './CapabilityCard.js';
import { getActivities } from '../api/client.js';
import { useApiList } from '../hooks/useApiList.js';

export default function Activities() {
  const state = useApiList(getActivities);
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyMessage="No activities yet."
      state={state}
      renderItem={(activity) => (
        <><strong>{activity.type}</strong> — {activity.minutes} minutes, {activity.points} points</>
      )}
    />
  );
}
