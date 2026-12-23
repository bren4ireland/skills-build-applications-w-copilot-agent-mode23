import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

function loadActivities() {
  return getJson<ActivitiesResponse>('/api/activities');
}

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      loadData={loadActivities}
      emptyMessage="No activities yet."
      hasItems={(data) => data.activities.length > 0}
    >
      {({ activities }) => (
        <ul className="list-group list-group-flush">
          {activities.map((activity, index) => (
            <li className="list-group-item" key={activity._id ?? `${activity.type}-${activity.minutes}-${index}`}>
              {activity.type} · {activity.minutes} min · {activity.points} points
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
