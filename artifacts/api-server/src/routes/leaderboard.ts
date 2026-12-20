import { Router, type IRouter } from "express";
import { and, count, desc, eq, gt, ilike, or, asc } from "drizzle-orm";
import {
  db,
  playersTable,
  questionsTable,
  soloGamesTable,
  competitionRoomsTable,
} from "@workspace/db";
import { GetLeaderboardQueryParams } from "@workspace/api-zod";
import { formatAccuracy, getPlayerRank } from "../lib/auth";

const router: IRouter = Router();

router.get("/stats/overview", async (_req, res) => {
  const [
    [{ value: totalRegisteredPlayers }],
    [{ value: activeLeaderboardPlayers }],
    [{ value: totalQuestions }],
    [{ value: quantitativeCount }],
    [{ value: verbalCount }],
    [{ value: englishQuantCount }],
    [{ value: englishVerbalCount }],
    [{ value: legacyEnglishCount }],
    [{ value: totalGamesCompleted }],
    [{ value: totalCompetitions }],
  ] = await Promise.all([
    db.select({ value: count() }).from(playersTable),
    db.select({ value: count() }).from(playersTable).where(gt(playersTable.totalPoints, 0)),
     db.select({ value: count() }).from(questionsTable).where(eq(questionsTable.isActive, true)),
    db
      .select({ value: count() })
      .from(questionsTable)
       .where(and(eq(questionsTable.category, "quantitative"), eq(questionsTable.isActive, true))),
     db.select({ value: count() }).from(questionsTable).where(and(eq(questionsTable.category, "verbal"), eq(questionsTable.isActive, true))),
     db.select({ value: count() }).from(questionsTable).where(and(eq(questionsTable.category, "english_quantitative"), eq(questionsTable.isActive, true))),
      db.select({ value: count() }).from(questionsTable).where(and(eq(questionsTable.category, "english_verbal"), eq(questionsTable.isActive, true))),
     db.select({ value: count() }).from(questionsTable).where(and(eq(questionsTable.category, "english"), eq(questionsTable.isActive, true))),
    db
      .select({ value: count() })
      .from(soloGamesTable)
      .where(eq(soloGamesTable.status, "completed")),
    db.select({ value: count() }).from(competitionRoomsTable),
  ]);

  res.json({
    totalRegisteredPlayers,
    activeLeaderboardPlayers,
    totalQuestions,
    quantitativeCount,
    verbalCount,
    englishCount: englishQuantCount + englishVerbalCount + legacyEnglishCount,
    englishQuantCount,
    englishVerbalCount,
    totalGamesCompleted,
    totalCompetitions,
  });
});

router.get("/leaderboard", async (req, res) => {
  const parsed = GetLeaderboardQueryParams.safeParse(req.query);
  const limit = Math.min(100, Math.max(1, parsed.success ? (parsed.data.limit ?? 50) : 50));
  const search = parsed.success ? parsed.data.search?.trim() : undefined;

  // All registered players who have earned their first points (real data only, never fake)
  const allRanked = await db
    .select()
    .from(playersTable)
    .where(gt(playersTable.totalPoints, 0))
    .orderBy(desc(playersTable.totalPoints), desc(playersTable.wins), asc(playersTable.id));

  const rankedEntries = allRanked.map((p, idx) => ({
    rank: idx + 1,
    playerId: p.id,
    displayName: p.displayName,
    username: p.username,
    avatar: p.avatar,
    totalPoints: p.totalPoints,
    wins: p.wins,
    gamesPlayed: p.gamesPlayed,
    accuracy: formatAccuracy(p.totalCorrect, p.totalAnswered),
  }));

  const filtered = search
    ? rankedEntries.filter(
        (e) =>
          e.displayName.toLowerCase().includes(search.toLowerCase()) ||
          e.username.toLowerCase().includes(search.toLowerCase()),
      )
    : rankedEntries;

  const currentPlayerRank = req.player
    ? await getPlayerRank(req.player.id, req.player.totalPoints)
    : null;

  res.json({
    entries: filtered.slice(0, limit),
    totalPlayers: rankedEntries.length,
    currentPlayerRank,
  });
});

export default router;
