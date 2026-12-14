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

- Presentation tier decision: Use React route components for the four capabilities, the shared `getJson` API client for requests, and accessible loading, success, empty, and error states without moving data access into the page shell.
- Logic tier decision: Keep Express routes thin and put validation, ObjectId/reference checks, scoring, ranking, and recommendation logic in explicit backend service functions.
- Data tier decision: Enforce required Mongoose fields and reference types in the models, and preserve existing application data by using stable upserts and team-member reconciliation in seed logic.
- Activity tracking approach: POST accepts `userId`, `teamId`, `type`, and `minutes`; validate both IDs and existing references before creating, then calculate points and set `occurredAt`.
- Team management approach: Validate a submitted team name, preserve `name` and `mascot`, default members to an empty array, and expose member ObjectIds as strings in API responses.
- Leaderboard approach: Aggregate activity `points` by team, sort descending, break ties deterministically, and add 1-based ranks to each team entry.
- Workout suggestions approach: Resolve the seeded user by email, derive the primary focus from their recent activity or fitness goal, return matching workouts first, and return a deliberate 404 when the email is unknown.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`

Current Test Status and what to address:

- Data contract: 4 of 5 tests fail because `User`, `Team`, `Activity`, and `Workout` Mongoose schemas lack required fields/defaults.
- Seed contract: 1 of 5 data tests passes; the seed and idempotency test currently passes.
- API contract: all 4 tests fail. Activity/team POSTs return placeholder 501 responses, leaderboard returns an empty list, and workout suggestions ignore the requested user and return an arbitrary first workout.
- Frontend contract: all 15 tests fail because each page is a placeholder `CapabilityCard` pending implementation and fetches no capability data.
- Builds: backend and frontend builds pass.
