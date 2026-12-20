import { Router, type IRouter } from "express";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import {
  db,
  playersTable,
  questionsTable,
  competitionRoomsTable,
  roomParticipantsTable,
} from "@workspace/db";
import {
  AdminListQuestionsQueryParams,
  AdminCreateQuestionBody,
  AdminUpdateQuestionParams,
  AdminUpdateQuestionBody,
  AdminDeleteQuestionParams,
  AdminListPlayersQueryParams,
  AdminUpdatePlayerParams,
  AdminUpdatePlayerBody,
  AdminDeletePlayerParams,
} from "@workspace/api-zod";
import { requireAdmin, formatAccuracy } from "../lib/auth";

const router: IRouter = Router();

router.use("/admin", requireAdmin);

router.get("/admin/questions", async (req, res) => {
  const parsed = AdminListQuestionsQueryParams.safeParse(req.query);
  const category = parsed.success ? parsed.data.category : undefined;
  const difficulty = parsed.success ? parsed.data.difficulty : undefined;
  const search = parsed.success ? parsed.data.search?.trim() : undefined;

  const conditions = [];
  if (
    category &&
    ["quantitative", "verbal", "english", "english_quantitative", "english_verbal", "achievement_physics", "achievement_chemistry", "achievement_biology"].includes(category)
  ) {
    conditions.push(eq(questionsTable.category, category));
  }
  if (difficulty && (difficulty === "easy" || difficulty === "medium" || difficulty === "hard")) {
    conditions.push(eq(questionsTable.difficulty, difficulty));
  }
  if (search) {
    conditions.push(
      or(
        ilike(questionsTable.prompt, `%${search}%`),
        ilike(questionsTable.subcategory, `%${search}%`),
      ),
    );
  }

  const rows = await db
    .select()
    .from(questionsTable)
    .where(and(eq(questionsTable.isActive, true), ...(conditions.length > 0 ? conditions : [])))
    .orderBy(desc(questionsTable.id));

  res.json(
    rows.map((q) => ({
      id: q.id,
      category: q.category as "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology",
      subcategory: q.subcategory,
      difficulty: q.difficulty as "easy" | "medium" | "hard",
      prompt: q.prompt,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
      timeLimitSeconds: q.timeLimitSeconds,
      createdAt: q.createdAt.toISOString(),
    })),
  );
});

router.post("/admin/questions", async (req, res) => {
  const parsed = AdminCreateQuestionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات السؤال غير مكتملة أو غير صالحة." });
    return;
  }

  const [created] = await db
    .insert(questionsTable)
    .values({
      category: parsed.data.category,
      subcategory: parsed.data.subcategory.trim(),
      difficulty: parsed.data.difficulty,
      prompt: parsed.data.prompt.trim(),
      options: parsed.data.options.map((o) => o.trim()),
      correctOptionIndex: parsed.data.correctOptionIndex,
      explanation: parsed.data.explanation.trim(),
      timeLimitSeconds: parsed.data.timeLimitSeconds ?? 45,
    })
    .returning();

  res.status(201).json({
    id: created.id,
    category: created.category as "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology",
    subcategory: created.subcategory,
    difficulty: created.difficulty as "easy" | "medium" | "hard",
    prompt: created.prompt,
    options: created.options,
    correctOptionIndex: created.correctOptionIndex,
    explanation: created.explanation,
    timeLimitSeconds: created.timeLimitSeconds,
    createdAt: created.createdAt.toISOString(),
  });
});

router.patch("/admin/questions/:id", async (req, res) => {
  const paramsParsed = AdminUpdateQuestionParams.safeParse(req.params);
  const bodyParsed = AdminUpdateQuestionBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "بيانات التحديث غير صالحة." });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (bodyParsed.data.category !== undefined) updates.category = bodyParsed.data.category;
  if (bodyParsed.data.subcategory !== undefined)
    updates.subcategory = bodyParsed.data.subcategory.trim();
  if (bodyParsed.data.difficulty !== undefined) updates.difficulty = bodyParsed.data.difficulty;
  if (bodyParsed.data.prompt !== undefined) updates.prompt = bodyParsed.data.prompt.trim();
  if (bodyParsed.data.options !== undefined)
    updates.options = bodyParsed.data.options.map((o) => o.trim());
  if (bodyParsed.data.correctOptionIndex !== undefined)
    updates.correctOptionIndex = bodyParsed.data.correctOptionIndex;
  if (bodyParsed.data.explanation !== undefined)
    updates.explanation = bodyParsed.data.explanation.trim();
  if (bodyParsed.data.timeLimitSeconds !== undefined)
    updates.timeLimitSeconds = bodyParsed.data.timeLimitSeconds;

  const rows = await db
    .update(questionsTable)
    .set(updates)
    .where(eq(questionsTable.id, paramsParsed.data.id))
    .returning();

  if (rows.length === 0) {
    res.status(404).json({ error: "السؤال غير موجود." });
    return;
  }

  const updated = rows[0];
  res.json({
    id: updated.id,
    category: updated.category as "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology",
    subcategory: updated.subcategory,
    difficulty: updated.difficulty as "easy" | "medium" | "hard",
    prompt: updated.prompt,
    options: updated.options,
    correctOptionIndex: updated.correctOptionIndex,
    explanation: updated.explanation,
    timeLimitSeconds: updated.timeLimitSeconds,
    createdAt: updated.createdAt.toISOString(),
  });
});

router.delete("/admin/questions/:id", async (req, res) => {
  const parsed = AdminDeleteQuestionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "معرف السؤال غير صالح." });
    return;
  }

  await db.delete(questionsTable).where(eq(questionsTable.id, parsed.data.id));
  res.json({ success: true });
});

router.get("/admin/players", async (req, res) => {
  const parsed = AdminListPlayersQueryParams.safeParse(req.query);
  const search = parsed.success ? parsed.data.search?.trim() : undefined;

  const rows = await db
    .select()
    .from(playersTable)
    .where(
      search
        ? or(
            ilike(playersTable.displayName, `%${search}%`),
            ilike(playersTable.username, `%${search}%`),
          )
        : undefined,
    )
    .orderBy(desc(playersTable.totalPoints), desc(playersTable.createdAt));

  res.json(
    rows.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      username: p.username,
      avatar: p.avatar,
      role: p.role as "player" | "admin",
      totalPoints: p.totalPoints,
      wins: p.wins,
      gamesPlayed: p.gamesPlayed,
      accuracy: formatAccuracy(p.totalCorrect, p.totalAnswered),
      createdAt: p.createdAt.toISOString(),
    })),
  );
});

router.patch("/admin/players/:id", async (req, res) => {
  const paramsParsed = AdminUpdatePlayerParams.safeParse(req.params);
  const bodyParsed = AdminUpdatePlayerBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "بيانات التحديث غير صالحة." });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (bodyParsed.data.displayName !== undefined) {
    updates.displayName = bodyParsed.data.displayName.trim();
  }
  if (bodyParsed.data.role !== undefined) {
    updates.role = bodyParsed.data.role;
  }
  if (bodyParsed.data.resetStats) {
    updates.totalPoints = 0;
    updates.wins = 0;
    updates.gamesPlayed = 0;
    updates.totalAnswered = 0;
    updates.totalCorrect = 0;
    updates.quantAnswered = 0;
    updates.quantCorrect = 0;
    updates.verbalAnswered = 0;
    updates.verbalCorrect = 0;
    updates.bestStreak = 0;
  }

  const rows = await db
    .update(playersTable)
    .set(updates)
    .where(eq(playersTable.id, paramsParsed.data.id))
    .returning();

  if (rows.length === 0) {
    res.status(404).json({ error: "اللاعب غير موجود." });
    return;
  }

  const p = rows[0];
  res.json({
    id: p.id,
    displayName: p.displayName,
    username: p.username,
    avatar: p.avatar,
    role: p.role as "player" | "admin",
    totalPoints: p.totalPoints,
    wins: p.wins,
    gamesPlayed: p.gamesPlayed,
    accuracy: formatAccuracy(p.totalCorrect, p.totalAnswered),
    createdAt: p.createdAt.toISOString(),
  });
});

router.delete("/admin/players/:id", async (req, res) => {
  const parsed = AdminDeletePlayerParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "معرف اللاعب غير صالح." });
    return;
  }

  if (parsed.data.id === req.player!.id) {
    res.status(400).json({ error: "لا يمكنك حذف حسابك الشخصي أثناء تسجيل الدخول." });
    return;
  }

  await db.delete(playersTable).where(eq(playersTable.id, parsed.data.id));
  res.json({ success: true });
});

router.get("/admin/competitions", async (_req, res) => {
  const rooms = await db
    .select({
      room: competitionRoomsTable,
      host: playersTable,
    })
    .from(competitionRoomsTable)
    .innerJoin(playersTable, eq(competitionRoomsTable.hostPlayerId, playersTable.id))
    .orderBy(desc(competitionRoomsTable.createdAt))
    .limit(50);

  const roomIds = rooms.map((r) => r.room.id);
  const participantRows =
    roomIds.length > 0
      ? await db
          .select({
            participant: roomParticipantsTable,
            player: playersTable,
          })
          .from(roomParticipantsTable)
          .innerJoin(playersTable, eq(roomParticipantsTable.playerId, playersTable.id))
          .where(inArray(roomParticipantsTable.roomId, roomIds))
      : [];

  const byRoom = new Map<
    number,
    Array<{ playerId: number; displayName: string; score: number }>
  >();
  for (const row of participantRows) {
    const list = byRoom.get(row.participant.roomId) ?? [];
    list.push({
      playerId: row.player.id,
      displayName: row.player.displayName,
      score: row.participant.score,
    });
    byRoom.set(row.participant.roomId, list);
  }

  res.json(
    rooms.map(({ room, host }) => {
      const list = byRoom.get(room.id) ?? [];
      const sorted = [...list].sort((a, b) => b.score - a.score);
      const winner = room.winnerPlayerId
        ? list.find((p) => p.playerId === room.winnerPlayerId)
        : sorted[0];

      return {
        id: room.id,
        code: room.code,
        hostName: host.displayName,
        category: room.category,
        difficulty: room.difficulty,
        status: room.status,
        participantCount: list.length,
        winnerName: room.status === "finished" ? (winner?.displayName ?? null) : null,
        topScore: sorted[0]?.score ?? 0,
        createdAt: room.createdAt.toISOString(),
      };
    }),
  );
});

export default router;
