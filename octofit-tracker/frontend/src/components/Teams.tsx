import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };
type TeamsResponse = { teams: Team[] };

function loadTeams() {
  return getJson<TeamsResponse>('/api/teams');
}

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      loadData={loadTeams}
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
