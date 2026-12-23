# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route-specific rendering in React components and use the shared API client for relative `/api` requests. Each capability should expose accessible loading, empty, success, and error states without embedding API or business logic in the UI.
- Logic tier decision: Keep HTTP parsing and status codes in Express routes, with validation and business behavior in explicit service functions. Reject malformed or missing references with deliberate 4xx responses rather than allowing Mongoose cast errors to become 500s.
- Data tier decision: Enforce required fields and sensible defaults in Mongoose schemas. Seed stable demo records with upserts, preserve unrelated records, and reconcile a seeded user's previous team membership when moving that fixture.
- Activity tracking approach: Validate the user and team IDs and confirm both records exist before creating an activity. Store the submitted references, type, and minutes; calculate points consistently in the service and set the occurrence time there.
- Team management approach: Require a non-empty name, preserve the submitted name and mascot, and default members to an empty array. Keep any member/reference updates consistent with the models.
- Leaderboard approach: Sum activity points per team, sort by total descending, and assign ranks starting at 1 in the service.
- Workout suggestions approach: Find the user by email, return a deliberate 4xx when no user matches, and order suggestions using recent activity with the user's fitness goal as a fallback. Include a short reason that explains the selected focus.

## Test plan

- Data tier: `npm run test:data --prefix octofit-tracker/backend` checks schema requirements/defaults and repeatable, non-destructive seeding. Failures point to model validation or seed behavior.
- API: `npm run test:api --prefix octofit-tracker/backend` checks activity/team creation and validation, leaderboard ordering/ranks, and personalized workout suggestions. Failures point to route/service behavior or response shape.
- Frontend: `npm test --prefix octofit-tracker/frontend` checks API-backed rendering, workout request selection, and accessible loading, empty, and error states. Failures point to component/API-client integration or user-visible state handling.
- Backend build: `npm run build --prefix octofit-tracker/backend` runs TypeScript type-checking; failures indicate backend type errors.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` runs TypeScript type-checking and the Vite production build; failures indicate frontend type or bundling errors.

Starter baseline observed on 2026-12-23: the data suite had 4 failures and 1 pass, the API suite had 4 failures, and the frontend suite had 15 failures. These are expected while the starter capabilities remain incomplete; rerun the targeted suite after each tier change. Build commands have not been run as part of this baseline.
