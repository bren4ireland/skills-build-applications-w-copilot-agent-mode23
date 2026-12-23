import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

function loadLeaderboard() {
  return getJson<LeaderboardResponse>('/api/leaderboard');
}

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse>
      title="Leaderboard"
      description="Compare team point totals."
      loadData={loadLeaderboard}
      emptyMessage="No leaderboard rankings yet."
      hasItems={(data) => data.leaderboard.length > 0}
    >
      {({ leaderboard }) => (
        <ol className="list-group list-group-numbered list-group-flush">
          {leaderboard.map((entry) => (
            <li className="list-group-item" key={entry.rank}>
              {entry.teamName} · {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
