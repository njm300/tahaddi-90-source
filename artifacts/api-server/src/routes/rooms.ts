import crypto from "node:crypto";
import { Router, type IRouter } from "express";
import { and, desc, eq, inArray } from "drizzle-orm";
import {
  db,
  playersTable,
  questionsTable,
  competitionRoomsTable,
  roomParticipantsTable,
  type Question,
} from "@workspace/db";
import {
  CreateRoomBody,
  JoinRoomBody,
  GetRoomStateParams,
  StartRoomParams,
  SubmitRoomAnswerParams,
  SubmitRoomAnswerBody,
  LeaveRoomParams,
} from "@workspace/api-zod";
import { requireAuth, getPlayerRank } from "../lib/auth";
import { calculateAnswerPoints } from "../lib/scoring";
import { pickRandomQuestions } from "./games";

const router: IRouter = Router();

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

async function buildRoomState(code: string, viewerPlayerId: number | null) {
  const roomRows = await db
    .select()
    .from(competitionRoomsTable)
    .where(eq(competitionRoomsTable.code, code.toUpperCase()))
    .limit(1);

  if (roomRows.length === 0) return null;
  const room = roomRows[0];

  const participantRows = await db
    .select({
      participant: roomParticipantsTable,
      player: playersTable,
    })
    .from(roomParticipantsTable)
    .innerJoin(playersTable, eq(roomParticipantsTable.playerId, playersTable.id))
    .where(eq(roomParticipantsTable.roomId, room.id));

  const participants = participantRows
    .map(({ participant, player }) => ({
      playerId: player.id,
      displayName: player.displayName,
      avatar: player.avatar,
      score: participant.score,
      correctCount: participant.correctCount,
      answeredCount: participant.answeredQuestionIds.length,
      finished: participant.finished,
      isHost: room.hostPlayerId === player.id,
    }))
    .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount);

  let orderedQuestions: Array<{
    id: number;
    category: "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology";
    subcategory: string;
    difficulty: "easy" | "medium" | "hard";
    prompt: string;
    options: string[];
    timeLimitSeconds: number;
  }> = [];

  if (room.status !== "waiting" && room.questionIds.length > 0) {
    const qRows = await db
      .select()
      .from(questionsTable)
      .where(inArray(questionsTable.id, room.questionIds));
    const qMap = new Map(qRows.map((q) => [q.id, q]));
    orderedQuestions = room.questionIds
      .map((id) => qMap.get(id))
      .filter((q): q is Question => Boolean(q))
      .map((q) => ({
        id: q.id,
        category: q.category as "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology",
        subcategory: q.subcategory,
        difficulty: q.difficulty as "easy" | "medium" | "hard",
        prompt: q.prompt,
        options: q.options,
        timeLimitSeconds: q.timeLimitSeconds,
      }));
  }

  const myRow = viewerPlayerId
    ? participantRows.find((r) => r.participant.playerId === viewerPlayerId)
    : undefined;

  return {
    id: room.id,
    code: room.code,
    hostPlayerId: room.hostPlayerId,
    category: room.category,
    difficulty: room.difficulty,
    questionCount: room.questionCount,
    status: room.status as "waiting" | "playing" | "finished",
    participants,
    questions: orderedQuestions,
    myAnsweredQuestionIds: myRow?.participant.answeredQuestionIds ?? [],
    winnerPlayerId: room.winnerPlayerId ?? null,
    createdAt: room.createdAt.toISOString(),
  };
}

router.post("/rooms", requireAuth, async (req, res) => {
  const parsed = CreateRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "إعدادات الغرفة غير صالحة." });
    return;
  }

  const { category, difficulty } = parsed.data;
  const questionCount = parsed.data.questionCount ?? 8;

  let code = generateRoomCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const exists = await db
      .select({ id: competitionRoomsTable.id })
      .from(competitionRoomsTable)
      .where(eq(competitionRoomsTable.code, code))
      .limit(1);
    if (exists.length === 0) break;
    code = generateRoomCode();
  }

  const [room] = await db
    .insert(competitionRoomsTable)
    .values({
      code,
      hostPlayerId: req.player!.id,
      category,
      difficulty,
      questionCount,
      status: "waiting",
      questionIds: [],
    })
    .returning();

  await db.insert(roomParticipantsTable).values({
    roomId: room.id,
    playerId: req.player!.id,
  });

  const state = await buildRoomState(room.code, req.player!.id);
  res.status(201).json(state);
});

router.get("/rooms/active", async (_req, res) => {
  const rooms = await db
    .select({
      room: competitionRoomsTable,
      host: playersTable,
    })
    .from(competitionRoomsTable)
    .innerJoin(playersTable, eq(competitionRoomsTable.hostPlayerId, playersTable.id))
    .orderBy(desc(competitionRoomsTable.createdAt))
    .limit(15);

  const roomIds = rooms.map((r) => r.room.id);
  const participantRows =
    roomIds.length > 0
      ? await db
          .select({ roomId: roomParticipantsTable.roomId })
          .from(roomParticipantsTable)
          .where(inArray(roomParticipantsTable.roomId, roomIds))
      : [];

  const countsByRoom = new Map<number, number>();
  for (const row of participantRows) {
    countsByRoom.set(row.roomId, (countsByRoom.get(row.roomId) ?? 0) + 1);
  }

  res.json(
    rooms.map(({ room, host }) => ({
      id: room.id,
      code: room.code,
      hostName: host.displayName,
      category: room.category,
      difficulty: room.difficulty,
      questionCount: room.questionCount,
      status: room.status as "waiting" | "playing" | "finished",
      participantCount: countsByRoom.get(room.id) ?? 0,
      createdAt: room.createdAt.toISOString(),
    })),
  );
});

router.post("/rooms/join", requireAuth, async (req, res) => {
  const parsed = JoinRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "يرجى إدخال رمز الغرفة بشكل صحيح." });
    return;
  }

  const code = parsed.data.code.trim().toUpperCase();
  const roomRows = await db
    .select()
    .from(competitionRoomsTable)
    .where(eq(competitionRoomsTable.code, code))
    .limit(1);

  if (roomRows.length === 0) {
    res.status(404).json({ error: "لم يتم العثور على غرفة بهذا الرمز." });
    return;
  }

  const room = roomRows[0];
  const existing = await db
    .select()
    .from(roomParticipantsTable)
    .where(
      and(
        eq(roomParticipantsTable.roomId, room.id),
        eq(roomParticipantsTable.playerId, req.player!.id),
      ),
    )
    .limit(1);

  if (existing.length === 0) {
    if (room.status === "finished") {
      res.status(400).json({ error: "هذه المنافسة قد انتهت بالفعل." });
      return;
    }
    await db.insert(roomParticipantsTable).values({
      roomId: room.id,
      playerId: req.player!.id,
    });
  }

  const state = await buildRoomState(room.code, req.player!.id);
  res.json(state);
});

router.get("/rooms/:code", async (req, res) => {
  const parsed = GetRoomStateParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "رمز الغرفة غير صالح." });
    return;
  }

  const state = await buildRoomState(parsed.data.code, req.player?.id ?? null);
  if (!state) {
    res.status(404).json({ error: "الغرفة غير موجودة." });
    return;
  }

  res.json(state);
});

router.post("/rooms/:code/start", requireAuth, async (req, res) => {
  const parsed = StartRoomParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "رمز الغرفة غير صالح." });
    return;
  }

  const code = parsed.data.code.toUpperCase();
  const roomRows = await db
    .select()
    .from(competitionRoomsTable)
    .where(eq(competitionRoomsTable.code, code))
    .limit(1);

  if (roomRows.length === 0) {
    res.status(404).json({ error: "الغرفة غير موجودة." });
    return;
  }

  const room = roomRows[0];
  if (room.hostPlayerId !== req.player!.id) {
    res.status(403).json({ error: "فقط منشئ الغرفة يمكنه بدء المنافسة." });
    return;
  }

  if (room.status !== "waiting") {
    const state = await buildRoomState(room.code, req.player!.id);
    res.json(state);
    return;
  }

  const picked = await pickRandomQuestions(room.category, room.difficulty, room.questionCount);
  if (picked.length === 0) {
    res.status(400).json({ error: "لا توجد أسئلة متاحة لبدء المنافسة." });
    return;
  }

  await db
    .update(competitionRoomsTable)
    .set({
      status: "playing",
      questionIds: picked.map((q) => q.id),
      questionCount: picked.length,
      startedAt: new Date(),
    })
    .where(eq(competitionRoomsTable.id, room.id));

  const state = await buildRoomState(room.code, req.player!.id);
  res.json(state);
});

router.post("/rooms/:code/answer", requireAuth, async (req, res) => {
  const paramsParsed = SubmitRoomAnswerParams.safeParse(req.params);
  const bodyParsed = SubmitRoomAnswerBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "بيانات الإجابة غير صالحة." });
    return;
  }

  const code = paramsParsed.data.code.toUpperCase();
  const { questionId, selectedOptionIndex, timeSpentMs } = bodyParsed.data;

  const roomRows = await db
    .select()
    .from(competitionRoomsTable)
    .where(eq(competitionRoomsTable.code, code))
    .limit(1);

  if (roomRows.length === 0) {
    res.status(404).json({ error: "الغرفة غير موجودة." });
    return;
  }

  const room = roomRows[0];
  if (room.status !== "playing") {
    res.status(400).json({ error: "المنافسة غير نشطة حالياً." });
    return;
  }

  if (!room.questionIds.includes(questionId)) {
    res.status(400).json({ error: "السؤال لا ينتمي لهذه المنافسة." });
    return;
  }

  const participantRows = await db
    .select()
    .from(roomParticipantsTable)
    .where(
      and(
        eq(roomParticipantsTable.roomId, room.id),
        eq(roomParticipantsTable.playerId, req.player!.id),
      ),
    )
    .limit(1);

  if (participantRows.length === 0) {
    res.status(403).json({ error: "أنت لست مشاركاً في هذه الغرفة." });
    return;
  }

  const participant = participantRows[0];
  if (participant.answeredQuestionIds.includes(questionId)) {
    res.status(400).json({ error: "تمت الإجابة على هذا السؤال مسبقاً." });
    return;
  }

  const qRows = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.id, questionId))
    .limit(1);

  if (qRows.length === 0) {
    res.status(404).json({ error: "السؤال غير موجود." });
    return;
  }

  const question = qRows[0];
  const isCorrect = selectedOptionIndex === question.correctOptionIndex;
  const nextStreak = isCorrect ? participant.streakCount + 1 : 0;
  const pointsEarned = calculateAnswerPoints({
    isCorrect,
    difficulty: question.difficulty,
    timeSpentMs,
    timeLimitSeconds: question.timeLimitSeconds,
    nextStreak,
  });

  const nextAnsweredIds = [...participant.answeredQuestionIds, questionId];
  const nextScore = participant.score + pointsEarned;
  const nextCorrectCount = participant.correctCount + (isCorrect ? 1 : 0);
  const playerFinished = nextAnsweredIds.length >= room.questionIds.length;

  await db
    .update(roomParticipantsTable)
    .set({
      answeredQuestionIds: nextAnsweredIds,
      score: nextScore,
      correctCount: nextCorrectCount,
      streakCount: nextStreak,
      finished: playerFinished,
    })
    .where(eq(roomParticipantsTable.id, participant.id));

  // Update player global stats immediately
  const player = req.player!;
  const isQuant = question.category === "quantitative";
  const isVerbal = question.category === "verbal";
  const isEnglishQuant = question.category === "english_quantitative";
  const isEnglishVerbal = question.category === "english_verbal";
  const isEnglish = isEnglishQuant || isEnglishVerbal || question.category === "english";

  const [updatedPlayer] = await db
    .update(playersTable)
    .set({
      totalPoints: player.totalPoints + pointsEarned,
      totalAnswered: player.totalAnswered + 1,
      totalCorrect: player.totalCorrect + (isCorrect ? 1 : 0),
      quantAnswered: player.quantAnswered + (isQuant ? 1 : 0),
      quantCorrect: player.quantCorrect + (isQuant && isCorrect ? 1 : 0),
      verbalAnswered: player.verbalAnswered + (isVerbal ? 1 : 0),
      verbalCorrect: player.verbalCorrect + (isVerbal && isCorrect ? 1 : 0),
      englishAnswered: player.englishAnswered + (isEnglish ? 1 : 0),
      englishCorrect: player.englishCorrect + (isEnglish && isCorrect ? 1 : 0),
      englishQuantAnswered: player.englishQuantAnswered + (isEnglishQuant ? 1 : 0),
      englishQuantCorrect: player.englishQuantCorrect + (isEnglishQuant && isCorrect ? 1 : 0),
      englishVerbalAnswered: player.englishVerbalAnswered + (isEnglishVerbal ? 1 : 0),
      englishVerbalCorrect: player.englishVerbalCorrect + (isEnglishVerbal && isCorrect ? 1 : 0),
      bestStreak: Math.max(player.bestStreak, nextStreak),
      gamesPlayed: player.gamesPlayed + (playerFinished ? 1 : 0),
    })
    .where(eq(playersTable.id, player.id))
    .returning();

  // Check if all participants have finished the room
  if (playerFinished) {
    const allParticipants = await db
      .select()
      .from(roomParticipantsTable)
      .where(eq(roomParticipantsTable.roomId, room.id));

    const everyoneFinished = allParticipants.every((p) => p.finished);
    if (everyoneFinished) {
      const sorted = [...allParticipants].sort(
        (a, b) => b.score - a.score || b.correctCount - a.correctCount,
      );
      const winner = sorted[0];
      if (winner) {
        await db
          .update(competitionRoomsTable)
          .set({
            status: "finished",
            winnerPlayerId: winner.playerId,
            finishedAt: new Date(),
          })
          .where(eq(competitionRoomsTable.id, room.id));

        // Award a win to the room champion
        const winnerRows = await db
          .select()
          .from(playersTable)
          .where(eq(playersTable.id, winner.playerId))
          .limit(1);
        if (winnerRows.length > 0) {
          await db
            .update(playersTable)
            .set({ wins: winnerRows[0].wins + 1 })
            .where(eq(playersTable.id, winner.playerId));
        }
      }
    }
  }

  const newRank = await getPlayerRank(updatedPlayer.id, updatedPlayer.totalPoints);

  res.json({
    isCorrect,
    correctOptionIndex: question.correctOptionIndex,
    explanation: question.explanation,
    pointsEarned,
    streakCount: nextStreak,
    totalScore: nextScore,
    isGameComplete: playerFinished,
    newRank,
    totalPlayerPoints: updatedPlayer.totalPoints,
  });
});

router.post("/rooms/:code/leave", requireAuth, async (req, res) => {
  const parsed = LeaveRoomParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "رمز الغرفة غير صالح." });
    return;
  }

  const code = parsed.data.code.toUpperCase();
  const roomRows = await db
    .select()
    .from(competitionRoomsTable)
    .where(eq(competitionRoomsTable.code, code))
    .limit(1);

  if (roomRows.length > 0 && roomRows[0].status === "waiting") {
    await db
      .delete(roomParticipantsTable)
      .where(
        and(
          eq(roomParticipantsTable.roomId, roomRows[0].id),
          eq(roomParticipantsTable.playerId, req.player!.id),
        ),
      );
  }

  res.json({ success: true });
});

export default router;
