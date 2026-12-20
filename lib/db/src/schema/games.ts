import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { playersTable } from "./players";

export const soloGamesTable = pgTable("solo_games", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id")
    .notNull()
    .references(() => playersTable.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  status: text("status").notNull().default("in_progress"), // 'in_progress' | 'completed'
  questionIds: jsonb("question_ids").$type<number[]>().notNull(),
  answeredQuestionIds: jsonb("answered_question_ids").$type<number[]>().notNull().default([]),
  score: integer("score").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  streakCount: integer("streak_count").notNull().default(0),
  won: boolean("won").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const competitionRoomsTable = pgTable("competition_rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  hostPlayerId: integer("host_player_id")
    .notNull()
    .references(() => playersTable.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull(),
  questionCount: integer("question_count").notNull().default(8),
  status: text("status").notNull().default("waiting"), // 'waiting' | 'playing' | 'finished'
  questionIds: jsonb("question_ids").$type<number[]>().notNull().default([]),
  winnerPlayerId: integer("winner_player_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  startedAt: timestamp("started_at"),
  finishedAt: timestamp("finished_at"),
});

export const roomParticipantsTable = pgTable(
  "room_participants",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id")
      .notNull()
      .references(() => competitionRoomsTable.id, { onDelete: "cascade" }),
    playerId: integer("player_id")
      .notNull()
      .references(() => playersTable.id, { onDelete: "cascade" }),
    score: integer("score").notNull().default(0),
    correctCount: integer("correct_count").notNull().default(0),
    streakCount: integer("streak_count").notNull().default(0),
    answeredQuestionIds: jsonb("answered_question_ids").$type<number[]>().notNull().default([]),
    finished: boolean("finished").notNull().default(false),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("room_participants_room_player_idx").on(table.roomId, table.playerId),
  ],
);

export type SoloGame = typeof soloGamesTable.$inferSelect;
export type CompetitionRoom = typeof competitionRoomsTable.$inferSelect;
export type RoomParticipantRow = typeof roomParticipantsTable.$inferSelect;
