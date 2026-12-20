export function calculateAnswerPoints(params: {
  isCorrect: boolean;
  difficulty: string;
  timeSpentMs: number;
  timeLimitSeconds: number;
  nextStreak: number;
}): number {
  if (!params.isCorrect) return 0;

  const baseByDifficulty: Record<string, number> = {
    easy: 100,
    medium: 150,
    hard: 220,
  };
  const base = baseByDifficulty[params.difficulty] ?? 120;

  const limitMs = Math.max(15000, params.timeLimitSeconds * 1000);
  const clampedSpent = Math.max(0, Math.min(limitMs, params.timeSpentMs));
  const speedRatio = (limitMs - clampedSpent) / limitMs;
  const speedBonus = Math.round(speedRatio * 50);

  const streakBonus = Math.min(Math.max(0, params.nextStreak - 1), 5) * 20;

  return base + speedBonus + streakBonus;
}
