import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; focus?: string; minutes?: number; reason: string };
type WorkoutsResponse = { suggestions: WorkoutSuggestion[] };

function loadWorkouts() {
  const userEmail = encodeURIComponent('mona@example.com');
  return getJson<WorkoutsResponse>(`/api/workouts/suggestions/${userEmail}`);
}

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadData={loadWorkouts}
      emptyMessage="No workout suggestions available."
      hasItems={(data) => data.suggestions.length > 0}
    >
      {({ suggestions }) => (
        <ul className="list-group list-group-flush">
          {suggestions.map((suggestion) => (
            <li className="list-group-item" key={suggestion.title}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus ? ` · ${suggestion.focus}` : ''}
              {suggestion.minutes ? ` · ${suggestion.minutes} min` : ''}
              <p className="mb-0">{suggestion.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
