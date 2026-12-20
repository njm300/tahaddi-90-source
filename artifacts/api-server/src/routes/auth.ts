import crypto from "node:crypto";
import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import {
  db,
  playersTable,
  soloGamesTable,
  roomParticipantsTable,
  competitionRoomsTable,
} from "@workspace/db";
import {
  RegisterPlayerBody,
  LoginPlayerBody,
  UpdateMyProfileBody,
  GetPlayerDetailParams,
} from "@workspace/api-zod";
import {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
  getPlayerRank,
  toPlayerProfile,
  formatAccuracy,
  requireAuth,
} from "../lib/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterPlayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى إدخال اسم مستعار مكون من حرفين على الأقل." });
    return;
  }

  const displayName = parsed.data.displayName.trim();
  const avatar = parsed.data.avatar?.trim() || "crown";

  if (displayName.length < 2) {
    res.status(400).json({ error: "الاسم المستعار يجب أن يكون حرفين على الأقل." });
    return;
  }

  const existing = await db
    .select()
    .from(playersTable)
    .where(sql`lower(${playersTable.displayName}) = lower(${displayName})`)
    .limit(1);

  if (existing.length > 0) {
    const existingPlayer = existing[0];
    if (existingPlayer.role === "admin") {
      res.status(403).json({ error: "هذا الاسم محجوز للمشرف، يرجى الدخول عبر بوابة المشرف." });
      return;
    }

    await createSession(existingPlayer.id, res);
    const rank = await getPlayerRank(existingPlayer.id, existingPlayer.totalPoints);
    res.status(200).json({ player: toPlayerProfile(existingPlayer, rank) });
    return;
  }

  const generatedUsername = `p_${crypto.randomBytes(6).toString("hex")}`;
  const randomPassword = crypto.randomBytes(16).toString("hex");

  const [created] = await db
    .insert(playersTable)
    .values({
      displayName,
      username: generatedUsername,
      passwordHash: hashPassword(randomPassword),
      avatar,
      role: "player",
    })
    .returning();

  await createSession(created.id, res);
  const rank = await getPlayerRank(created.id, created.totalPoints);
  res.status(201).json({ player: toPlayerProfile(created, rank) });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginPlayerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى إدخال اسم المستخدم وكلمة المرور." });
    return;
  }

  const username = parsed.data.username.trim().toLowerCase();
  const rows = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.username, username))
    .limit(1);

  if (rows.length === 0 || !verifyPassword(parsed.data.password, rows[0].passwordHash)) {
    res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة." });
    return;
  }

  const player = rows[0];
  await createSession(player.id, res);
  const rank = await getPlayerRank(player.id, player.totalPoints);
  res.json({ player: toPlayerProfile(player, rank) });
});

router.post("/auth/logout", async (req, res) => {
  await destroySession(req, res);
  res.json({ success: true });
});

router.get("/auth/me", async (req, res) => {
  if (!req.player) {
    res.json({ player: null });
    return;
  }
  const rank = await getPlayerRank(req.player.id, req.player.totalPoints);
  res.json({ player: toPlayerProfile(req.player, rank) });
});

router.patch("/profile", requireAuth, async (req, res) => {
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات التحديث غير صالحة." });
    return;
  }

  const updates: Partial<{ displayName: string; avatar: string }> = {};
  if (parsed.data.displayName !== undefined) {
    updates.displayName = parsed.data.displayName.trim();
  }
  if (parsed.data.avatar !== undefined) {
    updates.avatar = parsed.data.avatar.trim();
  }

  const [updated] = await db
    .update(playersTable)
    .set(updates)
    .where(eq(playersTable.id, req.player!.id))
    .returning();

  const rank = await getPlayerRank(updated.id, updated.totalPoints);
  res.json(toPlayerProfile(updated, rank));
});

router.get("/players/:id", async (req, res) => {
  const parsed = GetPlayerDetailParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "معرف اللاعب غير صالح." });
    return;
  }

  const rows = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.id, parsed.data.id))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: "اللاعب غير موجود." });
    return;
  }

  const player = rows[0];
  const rank = await getPlayerRank(player.id, player.totalPoints);

  const soloRows = await db
    .select()
    .from(soloGamesTable)
    .where(eq(soloGamesTable.playerId, player.id))
    .orderBy(desc(soloGamesTable.createdAt))
    .limit(10);

  const roomRows = await db
    .select({
      participant: roomParticipantsTable,
      room: competitionRoomsTable,
    })
    .from(roomParticipantsTable)
    .innerJoin(competitionRoomsTable, eq(roomParticipantsTable.roomId, competitionRoomsTable.id))
    .where(eq(roomParticipantsTable.playerId, player.id))
    .orderBy(desc(roomParticipantsTable.joinedAt))
    .limit(10);

  const recentGames = [
    ...soloRows
      .filter((g) => g.status === "completed")
      .map((g) => ({
        id: g.id,
        mode: "solo" as const,
        category: g.category,
        difficulty: g.difficulty,
        score: g.score,
        correctCount: g.correctCount,
        totalQuestions: g.questionIds.length,
        won: g.won,
        roomCode: null,
        createdAt: g.createdAt.toISOString(),
      })),
    ...roomRows
      .filter((r) => r.room.status === "finished" || r.participant.finished)
      .map((r) => ({
        id: r.room.id,
        mode: "room" as const,
        category: r.room.category,
        difficulty: r.room.difficulty,
        score: r.participant.score,
        correctCount: r.participant.correctCount,
        totalQuestions: r.room.questionCount,
        won: r.room.winnerPlayerId === player.id,
        roomCode: r.room.code,
        createdAt: r.participant.joinedAt.toISOString(),
      })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);

  const legacyEnglishAnswered = Math.max(
    0,
    player.englishAnswered - player.englishQuantAnswered - player.englishVerbalAnswered,
  );
  const legacyEnglishCorrect = Math.min(
    legacyEnglishAnswered,
    Math.max(0, player.englishCorrect - player.englishQuantCorrect - player.englishVerbalCorrect),
  );
  const categoryBreakdown: Array<{
    category: "quantitative" | "verbal" | "english_quantitative" | "english_verbal" | "english";
    answered: number;
    correct: number;
    accuracy: number;
  }> = [
    {
      category: "quantitative" as const,
      answered: player.quantAnswered,
      correct: player.quantCorrect,
      accuracy: formatAccuracy(player.quantCorrect, player.quantAnswered),
    },
    {
      category: "verbal" as const,
      answered: player.verbalAnswered,
      correct: player.verbalCorrect,
      accuracy: formatAccuracy(player.verbalCorrect, player.verbalAnswered),
    },
    {
      category: "english_quantitative" as const,
      answered: player.englishQuantAnswered,
      correct: player.englishQuantCorrect,
      accuracy: formatAccuracy(player.englishQuantCorrect, player.englishQuantAnswered),
    },
    {
      category: "english_verbal" as const,
      answered: player.englishVerbalAnswered,
      correct: player.englishVerbalCorrect,
      accuracy: formatAccuracy(player.englishVerbalCorrect, player.englishVerbalAnswered),
    },
  ];
  if (legacyEnglishAnswered > 0) {
    categoryBreakdown.push({
      category: "english" as const,
      answered: legacyEnglishAnswered,
      correct: legacyEnglishCorrect,
      accuracy: formatAccuracy(legacyEnglishCorrect, legacyEnglishAnswered),
    });
  }

  res.json({
    player: toPlayerProfile(player, rank),
    categoryBreakdown,
    recentGames,
  });
});

export default router;
