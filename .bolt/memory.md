# Project memory

## Product intent & audience

- "تحدي 90" (Tahaddi 90): Arabic-language quiz/challenge web app for students preparing for GAT (تحصيلي) — question categories: كمي (quantitative), لفظي (verbal), إنجليزي (English), تحصيلي.
- Features: user registration/login, solo game rounds (start → fetch questions → submit answers → server-side scoring with Arabic explanations), leaderboard, rooms (multiplayer), general stats, admin account.
- Question bank: 396 seeded questions.

## Brand personality & voice

- Arabic UI, RTL layout; educational and competitive tone.

## Visual design & UX direction

- Frontend (artifacts/tahaddi-90) has an established design that must be preserved as-is; changes should be limited to functionality/infra, not aesthetics.

## Decisions, constraints & rationale

- pnpm monorepo: `artifacts/tahaddi-90` (frontend) + `artifacts/api-server` (Express API).
- App migrated from Replit; originally required external PostgreSQL via `DATABASE_URL`. No reachable direct connection string available in this environment (Supabase only manageable via dashboard).
- Fallback implemented: when `DATABASE_URL` is absent, API runs embedded Postgres (PGlite + drizzle-orm), persisting to `.pgdata` (gitignored). Schema/data identical; auto-switches to real DB if `DATABASE_URL` is provided later — no code changes needed.
- PGlite must be excluded from esbuild bundling (like native modules); Node resolves it from node_modules at runtime.
- Networking: API on internal port 5001; frontend dev server on preview port 3000 proxying `/api` requests.
- Server-side answer evaluation (points + explanation); API schema validates `questionCount` with min/max limits.
- Admin account exists with default credentials (values omitted — stored securely in seed, not in memory).
- User constraints: no public deployment, no paid services, no account/permission changes; never fabricate credentials — request env vars/DB URLs from user when needed.
- Deployment build failure fixed (2025): Bolt's deployment pnpm doesn't support `catalog:` protocol or newer lockfile format. Removed all `catalog:` references (replaced with explicit versions), removed `catalogs` from workspace config, regenerated lockfile, and pinned the packageManager pnpm version in root package.json. Verify deployments by running the same build commands locally (`pnpm install --frozen-lockfile; typecheck; pnpm -r build`).

## Open questions & assumptions

- Real deployment will need a `DATABASE_URL` (e.g., `SUPABASE_DB_URL` from Supabase dashboard) as env var.
- `.pgdata` persistence is environment-local; data may not survive environment resets.
- Deployment environment's pnpm version may change; pinned packageManager should keep it consistent, but future package features must stay compatible with it.