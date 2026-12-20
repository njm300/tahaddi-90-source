import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playersTable = pgTable("players", {
  id: serial("id").primaryKey(),
  displayName: text("display_name").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatar: text("avatar").notNull().default("crown"),
  role: text("role").notNull().default("player"),
  totalPoints: integer("total_points").notNull().default(0),
  wins: integer("wins").notNull().default(0),
  gamesPlayed: integer("games_played").notNull().default(0),
  totalAnswered: integer("total_answered").notNull().default(0),
  totalCorrect: integer("total_correct").notNull().default(0),
  quantAnswered: integer("quant_answered").notNull().default(0),
  quantCorrect: integer("quant_correct").notNull().default(0),
  verbalAnswered: integer("verbal_answered").notNull().default(0),
  verbalCorrect: integer("verbal_correct").notNull().default(0),
  englishAnswered: integer("english_answered").notNull().default(0),
  englishCorrect: integer("english_correct").notNull().default(0),
  englishQuantAnswered: integer("english_quant_answered").notNull().default(0),
  englishQuantCorrect: integer("english_quant_correct").notNull().default(0),
  englishVerbalAnswered: integer("english_verbal_answered").notNull().default(0),
  englishVerbalCorrect: integer("english_verbal_correct").notNull().default(0),
  bestStreak: integer("best_streak").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessionsTable = pgTable("player_sessions", {
  id: text("id").primaryKey(),
  playerId: integer("player_id")
    .notNull()
    .references(() => playersTable.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPlayerSchema = createInsertSchema(playersTable).omit({
  id: true,
  createdAt: true,
});
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof playersTable.$inferSelect;
