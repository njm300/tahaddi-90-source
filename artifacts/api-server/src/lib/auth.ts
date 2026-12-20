import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { eq, gt, sql } from "drizzle-orm";
import { db, playersTable, sessionsTable, type Player } from "@workspace/db";

export const SESSION_COOKIE_NAME = "tahaddi_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export async function createSession(playerId: number, res: Response): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessionsTable).values({
    id: token,
    playerId,
    expiresAt,
  });

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });

  return token;
}

export async function destroySession(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof token === "string" && token.length > 0) {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, token));
  }
  res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
}

export async function getPlayerRank(playerId: number, totalPoints: number): Promise<number | null> {
  if (totalPoints <= 0) return null;
  const result = await db
    .select({
      higherCount: sql<number>`count(*)::int`,
    })
    .from(playersTable)
    .where(
      sql`${playersTable.totalPoints} > ${totalPoints} OR (${playersTable.totalPoints} = ${totalPoints} AND ${playersTable.id} < ${playerId})`,
    );
  const higher = result[0]?.higherCount ?? 0;
  return higher + 1;
}

export function formatAccuracy(correct: number, answered: number): number {
  if (answered <= 0) return 0;
  return Math.round((correct / answered) * 1000) / 10;
}

export function toPlayerProfile(player: Player, rank: number | null) {
  return {
    id: player.id,
    displayName: player.displayName,
    username: player.username,
    avatar: player.avatar,
    role: player.role as "player" | "admin",
    totalPoints: player.totalPoints,
    wins: player.wins,
    gamesPlayed: player.gamesPlayed,
    totalAnswered: player.totalAnswered,
    totalCorrect: player.totalCorrect,
    accuracy: formatAccuracy(player.totalCorrect, player.totalAnswered),
    bestStreak: player.bestStreak,
    rank,
    createdAt: player.createdAt.toISOString(),
  };
}

declare global {
  namespace Express {
    interface Request {
      player?: Player | null;
    }
  }
}

export async function attachPlayer(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (typeof token !== "string" || !token) {
      req.player = null;
      return next();
    }

    const now = new Date();
    const rows = await db
      .select({ player: playersTable })
      .from(sessionsTable)
      .innerJoin(playersTable, eq(sessionsTable.playerId, playersTable.id))
      .where(eq(sessionsTable.id, token))
      .limit(1);

    if (rows.length === 0) {
      req.player = null;
      return next();
    }

    const sessionRow = await db
      .select({ expiresAt: sessionsTable.expiresAt })
      .from(sessionsTable)
      .where(eq(sessionsTable.id, token))
      .limit(1);

    if (sessionRow.length === 0 || sessionRow[0].expiresAt <= now) {
      await db.delete(sessionsTable).where(eq(sessionsTable.id, token));
      req.player = null;
      return next();
    }

    req.player = rows[0].player;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.player) {
    res.status(401).json({ error: "يجب تسجيل الدخول أو إنشاء حساب لاعب أولاً للمشاركة." });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.player) {
    res.status(401).json({ error: "يجب تسجيل الدخول أولاً." });
    return;
  }
  if (req.player.role !== "admin") {
    res.status(403).json({ error: "هذه الصفحة مخصصة لمشرفي المنصة فقط." });
    return;
  }
  next();
}
