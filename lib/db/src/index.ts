import path from "node:path";
import { drizzle as drizzleNode, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

// Idempotent bootstrap for embedded PGlite mode (used when DATABASE_URL is not
// set). Mirrors the Drizzle schema in ./schema exactly.
const BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS "players" (
  "id" serial PRIMARY KEY,
  "display_name" text NOT NULL,
  "username" text NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "avatar" text NOT NULL DEFAULT 'crown',
  "role" text NOT NULL DEFAULT 'player',
  "total_points" integer NOT NULL DEFAULT 0,
  "wins" integer NOT NULL DEFAULT 0,
  "games_played" integer NOT NULL DEFAULT 0,
  "total_answered" integer NOT NULL DEFAULT 0,
  "total_correct" integer NOT NULL DEFAULT 0,
  "quant_answered" integer NOT NULL DEFAULT 0,
  "quant_correct" integer NOT NULL DEFAULT 0,
  "verbal_answered" integer NOT NULL DEFAULT 0,
  "verbal_correct" integer NOT NULL DEFAULT 0,
  "english_answered" integer NOT NULL DEFAULT 0,
  "english_correct" integer NOT NULL DEFAULT 0,
  "english_quant_answered" integer NOT NULL DEFAULT 0,
  "english_quant_correct" integer NOT NULL DEFAULT 0,
  "english_verbal_answered" integer NOT NULL DEFAULT 0,
  "english_verbal_correct" integer NOT NULL DEFAULT 0,
  "best_streak" integer NOT NULL DEFAULT 0,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE IF NOT EXISTS "player_sessions" (
  "id" text PRIMARY KEY,
  "player_id" integer NOT NULL REFERENCES "players"("id") ON DELETE CASCADE,
  "expires_at" timestamp NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE IF NOT EXISTS "questions" (
  "id" serial PRIMARY KEY,
  "category" text NOT NULL,
  "subcategory" text NOT NULL,
  "difficulty" text NOT NULL,
  "prompt" text NOT NULL,
  "options" jsonb NOT NULL,
  "correct_option_index" integer NOT NULL,
  "explanation" text NOT NULL,
  "time_limit_seconds" integer NOT NULL DEFAULT 45,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE IF NOT EXISTS "solo_games" (
  "id" serial PRIMARY KEY,
  "player_id" integer NOT NULL REFERENCES "players"("id") ON DELETE CASCADE,
  "category" text NOT NULL,
  "difficulty" text NOT NULL,
  "status" text NOT NULL DEFAULT 'in_progress',
  "question_ids" jsonb NOT NULL,
  "answered_question_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "score" integer NOT NULL DEFAULT 0,
  "correct_count" integer NOT NULL DEFAULT 0,
  "streak_count" integer NOT NULL DEFAULT 0,
  "won" boolean NOT NULL DEFAULT false,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "completed_at" timestamp
);
CREATE TABLE IF NOT EXISTS "competition_rooms" (
  "id" serial PRIMARY KEY,
  "code" text NOT NULL UNIQUE,
  "host_player_id" integer NOT NULL REFERENCES "players"("id") ON DELETE CASCADE,
  "category" text NOT NULL,
  "difficulty" text NOT NULL,
  "question_count" integer NOT NULL DEFAULT 8,
  "status" text NOT NULL DEFAULT 'waiting',
  "question_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "winner_player_id" integer,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "started_at" timestamp,
  "finished_at" timestamp
);
CREATE TABLE IF NOT EXISTS "room_participants" (
  "id" serial PRIMARY KEY,
  "room_id" integer NOT NULL REFERENCES "competition_rooms"("id") ON DELETE CASCADE,
  "player_id" integer NOT NULL REFERENCES "players"("id") ON DELETE CASCADE,
  "score" integer NOT NULL DEFAULT 0,
  "correct_count" integer NOT NULL DEFAULT 0,
  "streak_count" integer NOT NULL DEFAULT 0,
  "answered_question_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "finished" boolean NOT NULL DEFAULT false,
  "joined_at" timestamp DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "room_participants_room_player_idx"
  ON "room_participants" ("room_id","player_id");
`;

export type Database = NodePgDatabase<typeof schema>;

async function createDatabase(): Promise<Database> {
  const connectionString = process.env.DATABASE_URL;

  if (connectionString) {
    const { Pool } = pg;
    const pool = new Pool({ connectionString });
    return drizzleNode(pool, { schema });
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dataDir = process.env.PGLITE_DATA_DIR ?? path.resolve(".pgdata");
  const client = new PGlite(dataDir);
  await client.exec(BOOTSTRAP_SQL);
  return drizzle(client, { schema }) as unknown as Database;
}

export const db: Database = await createDatabase();

export * from "./schema";
