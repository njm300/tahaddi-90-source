import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import leaderboardRouter from "./leaderboard";
import gamesRouter from "./games";
import roomsRouter from "./rooms";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(leaderboardRouter);
router.use(gamesRouter);
router.use(roomsRouter);
router.use(adminRouter);

export default router;
