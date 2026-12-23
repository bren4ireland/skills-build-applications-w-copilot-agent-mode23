import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      emptyMessage="No teams yet."
      hasItems={(data) => data.teams.length > 0}
    >
      {({ teams }) => (
        <ul className="list-group list-group-flush">
          {teams.map((team) => (
            <li className="list-group-item" key={team.name}>
              <strong>{team.name}</strong>
              {team.mascot ? ` · ${team.mascot}` : ''}
              {` · ${team.members.length} members`}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
