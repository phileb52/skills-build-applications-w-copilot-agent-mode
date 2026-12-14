import { CapabilityCard } from './CapabilityCard.js';
import { getWorkoutSuggestions } from '../api/client.js';
import { useApiList } from '../hooks/useApiList.js';

const loadMonaSuggestions = () => getWorkoutSuggestions('mona@example.com');

export default function Workouts() {
  const state = useApiList(loadMonaSuggestions);
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyMessage="No workout suggestions yet."
      state={state}
      renderItem={(suggestion) => (
        <><strong>{suggestion.title}</strong> — {suggestion.reason}</>
      )}
    />
  );
}
