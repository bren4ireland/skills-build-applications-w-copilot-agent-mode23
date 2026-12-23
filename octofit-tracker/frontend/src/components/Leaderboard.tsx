import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse>
      title="Leaderboard"
      description="Compare team point totals."
      endpoint="/api/leaderboard"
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
