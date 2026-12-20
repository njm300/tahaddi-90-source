# تحدي 90 (Tahaddi 90)

منصة ألعاب تعليمية عربية تفاعلية لتدريب ومنافسات اختبار القدرات العامة السعودي، مع قسم مستقل للتحصيلي العلمي في الفيزياء والكيمياء والأحياء، بأسلوب برامج المسابقات التلفزيونية.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push Drizzle schema changes to PostgreSQL

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + Framer Motion + TanStack Query + Wouter (`artifacts/tahaddi-90`, Arabic RTL)
- API: Express 5 (`artifacts/api-server`)
- DB: PostgreSQL + Drizzle ORM (`lib/db`)
- API contract: OpenAPI 3.1 + Orval codegen (`lib/api-spec`, `lib/api-client-react`, `lib/api-zod`)

## Where things live

- `artifacts/tahaddi-90/` — Arabic RTL React web app (TV quiz show UI, Web Audio API SFX, solo/room gameplay, leaderboard, profile, admin dashboard)
- `artifacts/api-server/src/routes/` — Express routes (`auth.ts`, `leaderboard.ts`, `games.ts`, `rooms.ts`, `admin.ts`)
- `artifacts/api-server/src/lib/` — Session auth (`auth.ts`), server-authoritative scoring (`scoring.ts`), idempotent aptitude, achievement, and verbal question seeds
- `lib/db/src/schema/` — PostgreSQL tables (`players.ts`, `questions.ts`, `games.ts`)
- `lib/api-spec/openapi.yaml` — Single source of truth for API contracts

## Architecture decisions

- **Server-authoritative scoring**: Correct answers and explanations are never sent to the client before submission; points (difficulty base + speed bonus + streak bonus) are calculated exclusively on the server.
- **No fake leaderboard data**: The leaderboard only lists real registered players who have earned points (`totalPoints > 0`). The seeded admin account (`admin` / `admin123`) starts with 0 points so it does not pollute the leaderboard.
- **Real-time multiplayer rooms**: Private rooms with 6-character invite codes synchronize live scores, progress, and final podium results via PostgreSQL + fast polling (`refetchInterval: 1500`).
