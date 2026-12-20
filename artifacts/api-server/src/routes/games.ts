import { Router, type IRouter } from "express";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import {
  db,
  playersTable,
  questionsTable,
  soloGamesTable,
  roomParticipantsTable,
  competitionRoomsTable,
  type Question,
} from "@workspace/db";
import {
  StartSoloGameBody,
  GetSoloGameParams,
  SubmitSoloAnswerParams,
  SubmitSoloAnswerBody,
} from "@workspace/api-zod";
import { requireAuth, getPlayerRank } from "../lib/auth";
import { calculateAnswerPoints } from "../lib/scoring";

const router: IRouter = Router();

function toPlayableQuestion(q: Question) {
  return {
    id: q.id,
    category: q.category as "quantitative" | "verbal" | "english" | "english_quantitative" | "english_verbal" | "achievement_physics" | "achievement_chemistry" | "achievement_biology",
    subcategory: q.subcategory,
    difficulty: q.difficulty as "easy" | "medium" | "hard",
    prompt: q.prompt,
    options: q.options,
    timeLimitSeconds: q.timeLimitSeconds,
  };
}

export async function pickRandomQuestions(
  category: string,
  difficulty: string,
  countNeeded: number,
): Promise<Question[]> {
  const categoryPools: Record<string, string[]> = {
    english: ["english", "english_quantitative", "english_verbal"],
    mixed: ["quantitative", "verbal", "english_quantitative", "english_verbal"],
    mixed_arabic: ["quantitative", "verbal"],
    mixed_english: ["english_quantitative", "english_verbal"],
    achievement_mixed: ["achievement_physics", "achievement_chemistry", "achievement_biology"],
  };
  const categoryPool = categoryPools[category];
  const exactCategory = [
    "quantitative", "verbal", "english_quantitative", "english_verbal",
    "achievement_physics", "achievement_chemistry", "achievement_biology",
  ].includes(category)
    ? category
    : undefined;
  if (!categoryPool && !exactCategory) return [];
  const conditions = [eq(questionsTable.isActive, true)];
  if (categoryPool) conditions.push(inArray(questionsTable.category, categoryPool));
  else if (exactCategory) conditions.push(eq(questionsTable.category, exactCategory));
  if (difficulty === "easy" || difficulty === "medium" || difficulty === "hard") {
    conditions.push(eq(questionsTable.difficulty, difficulty));
  }

  let picked = await db
    .select()
    .from(questionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`random()`)
    .limit(countNeeded);

  // If difficulty returned too few, top up only within the requested category or track.
  if (picked.length < countNeeded) {
    const existingIds = new Set(picked.map((q) => q.id));
    const fallbackConditions = [
      eq(questionsTable.isActive, true),
      ...(categoryPool
        ? [inArray(questionsTable.category, categoryPool)]
        : exactCategory
          ? [eq(questionsTable.category, exactCategory)]
          : []),
    ];
    const more = await db
      .select()
      .from(questionsTable)
      .where(fallbackConditions.length > 0 ? and(...fallbackConditions) : undefined)
      .orderBy(sql`random()`)
      .limit(countNeeded * 2);

    for (const q of more) {
      if (!existingIds.has(q.id) && picked.length < countNeeded) {
        picked.push(q);
        existingIds.add(q.id);
      }
    }
  }

  return picked;
}

router.post("/games/solo/start", requireAuth, async (req, res) => {
  const parsed = StartSoloGameBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "إعدادات الجولة غير صالحة." });
    return;
  }

  const { category, difficulty } = parsed.data;
  const questionCount = parsed.data.questionCount ?? 10;

  const picked = await pickRandomQuestions(category, difficulty, questionCount);
  if (picked.length === 0) {
    res.status(400).json({ error: "لا توجد أسئلة متاحة حالياً في بنك الأسئلة." });
    return;
  }

  const [session] = await db
    .insert(soloGamesTable)
    .values({
      playerId: req.player!.id,
      category,
      difficulty,
      status: "in_progress",
      questionIds: picked.map((q) => q.id),
      answeredQuestionIds: [],
      score: 0,
      correctCount: 0,
      streakCount: 0,
      won: false,
    })
    .returning();

  res.status(201).json({
    sessionId: session.id,
    category: session.category,
    difficulty: session.difficulty,
    status: session.status,
    totalQuestions: picked.length,
    answeredCount: 0,
    correctCount: 0,
    score: 0,
    streakCount: 0,
    questions: picked.map(toPlayableQuestion),
    answeredQuestionIds: [],
  });
});

router.get("/games/solo/:sessionId", requireAuth, async (req, res) => {
  const parsed = GetSoloGameParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "معرف الجولة غير صالح." });
    return;
  }

  const rows = await db
    .select()
    .from(soloGamesTable)
    .where(
      and(
        eq(soloGamesTable.id, parsed.data.sessionId),
        eq(soloGamesTable.playerId, req.player!.id),
      ),
    )
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: "لم يتم العثور على هذه الجولة." });
    return;
  }

  const session = rows[0];
  const qRows =
    session.questionIds.length > 0
      ? await db
          .select()
          .from(questionsTable)
          .where(inArray(questionsTable.id, session.questionIds))
      : [];
  const qMap = new Map(qRows.map((q) => [q.id, q]));
  const orderedQuestions = session.questionIds
    .map((id) => qMap.get(id))
    .filter((q): q is Question => Boolean(q))
    .map(toPlayableQuestion);

  res.json({
    sessionId: session.id,
    category: session.category,
    difficulty: session.difficulty,
    status: session.status,
    totalQuestions: orderedQuestions.length,
    answeredCount: session.answeredQuestionIds.length,
    correctCount: session.correctCount,
    score: session.score,
    streakCount: session.streakCount,
    questions: orderedQuestions,
    answeredQuestionIds: session.answeredQuestionIds,
  });
});

router.post("/games/solo/:sessionId/answer", requireAuth, async (req, res) => {
  const paramsParsed = SubmitSoloAnswerParams.safeParse(req.params);
  const bodyParsed = SubmitSoloAnswerBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "بيانات الإجابة غير صالحة." });
    return;
  }

  const { sessionId } = paramsParsed.data;
  const { questionId, selectedOptionIndex, timeSpentMs } = bodyParsed.data;

  const sessionRows = await db
    .select()
    .from(soloGamesTable)
    .where(and(eq(soloGamesTable.id, sessionId), eq(soloGamesTable.playerId, req.player!.id)))
    .limit(1);

  if (sessionRows.length === 0) {
    res.status(404).json({ error: "الجولة غير موجودة." });
    return;
  }

  const session = sessionRows[0];
  if (session.status === "completed") {
    res.status(400).json({ error: "انتهت هذه الجولة بالفعل." });
    return;
  }

  if (!session.questionIds.includes(questionId)) {
    res.status(400).json({ error: "هذا السؤال لا ينتمي إلى هذه الجولة." });
    return;
  }

  if (session.answeredQuestionIds.includes(questionId)) {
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
  const nextStreak = isCorrect ? session.streakCount + 1 : 0;
  const pointsEarned = calculateAnswerPoints({
    isCorrect,
    difficulty: question.difficulty,
    timeSpentMs,
    timeLimitSeconds: question.timeLimitSeconds,
    nextStreak,
  });

  const nextAnsweredIds = [...session.answeredQuestionIds, questionId];
  const nextScore = session.score + pointsEarned;
  const nextCorrectCount = session.correctCount + (isCorrect ? 1 : 0);
  const isGameComplete = nextAnsweredIds.length >= session.questionIds.length;
  const wonRound = isGameComplete && nextCorrectCount >= Math.ceil(session.questionIds.length * 0.6);

  await db
    .update(soloGamesTable)
    .set({
      answeredQuestionIds: nextAnsweredIds,
      score: nextScore,
      correctCount: nextCorrectCount,
      streakCount: nextStreak,
      status: isGameComplete ? "completed" : "in_progress",
      won: wonRound,
      completedAt: isGameComplete ? new Date() : null,
    })
    .where(eq(soloGamesTable.id, session.id));

  // Atomically update player stats and leaderboard score on every answer (server-side protected)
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
      gamesPlayed: player.gamesPlayed + (isGameComplete ? 1 : 0),
      wins: player.wins + (wonRound ? 1 : 0),
    })
    .where(eq(playersTable.id, player.id))
    .returning();

  const newRank = await getPlayerRank(updatedPlayer.id, updatedPlayer.totalPoints);

  res.json({
    isCorrect,
    correctOptionIndex: question.correctOptionIndex,
    explanation: question.explanation,
    pointsEarned,
    streakCount: nextStreak,
    totalScore: nextScore,
    isGameComplete,
    newRank,
    totalPlayerPoints: updatedPlayer.totalPoints,
  });
});

router.get("/games/history", requireAuth, async (req, res) => {
  const playerId = req.player!.id;

  const soloRows = await db
    .select()
    .from(soloGamesTable)
    .where(and(eq(soloGamesTable.playerId, playerId), eq(soloGamesTable.status, "completed")))
    .orderBy(desc(soloGamesTable.createdAt))
    .limit(15);

  const roomRows = await db
    .select({
      participant: roomParticipantsTable,
      room: competitionRoomsTable,
    })
    .from(roomParticipantsTable)
    .innerJoin(competitionRoomsTable, eq(roomParticipantsTable.roomId, competitionRoomsTable.id))
    .where(eq(roomParticipantsTable.playerId, playerId))
    .orderBy(desc(roomParticipantsTable.joinedAt))
    .limit(15);

  const combined = [
    ...soloRows.map((g) => ({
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
        won: r.room.winnerPlayerId === playerId,
        roomCode: r.room.code,
        createdAt: r.participant.joinedAt.toISOString(),
      })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20);

  res.json(combined);
});

export default router;
