import { CapabilityCard } from './CapabilityCard.js';
import { getTeams } from '../api/client.js';
import { useApiList } from '../hooks/useApiList.js';

export default function Teams() {
  const state = useApiList(getTeams);
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyMessage="No teams yet."
      state={state}
      renderItem={(team) => (
        <><strong>{team.name}</strong> — Members: {team.members.join(', ') || 'None'}</>
      )}
    />
  );
}
