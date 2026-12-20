import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Play, RotateCcw, Trophy as TrophyIcon, Target, Flame, Medal } from "lucide-react";
import {
  useStartSoloGame, useSubmitSoloAnswer, useGetSoloGame, getGetSoloGameQueryKey,
  getGetCurrentPlayerQueryKey, getGetMyGameHistoryQueryKey, getGetLeaderboardQueryKey, getGetPlatformOverviewQueryKey,
  type AnswerFeedback,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AuthPrompt, PageHeader, Skel, ErrorState, Trophy, StatTile } from "@/components/stage";
import { SetupFields, type Cat, type Diff } from "@/components/game-setup";
import { QuestionStage } from "@/components/question-stage";
import { categoryLabel, difficultyLabel, errMsg, fmt } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";

export default function PlayPage() {
  const { player, isLoading } = useAuth();
  const { language, t } = useLanguage();
  const [location] = useLocation();
  const isAchievementPage = location === "/achievement";
  const [category, setCategory] = useState<Cat>(isAchievementPage ? "achievement_mixed" : "mixed_arabic");
  const [difficulty, setDifficulty] = useState<Diff>("mixed");
  const [count, setCount] = useState(10);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const { toast } = useToast();
  const start = useStartSoloGame();

  useEffect(() => {
    setCategory(isAchievementPage ? "achievement_mixed" : "mixed_arabic");
  }, [isAchievementPage]);

  if (isLoading) return <Skel className="mx-auto h-96 max-w-3xl" />;
  if (!player) return <AuthPrompt message={t("سجّل دخولك أولاً لتُحتسب نقاطك ويظهر اسمك في لوحة المتصدرين.")} />;

  if (sessionId) return <SoloRun key={sessionId} sessionId={sessionId} onRestart={() => setSessionId(null)} />;

  const begin = () => {
    sfx.click();
    start.mutate(
      { data: { category, difficulty, questionCount: count } },
      {
        onSuccess: (g) => setSessionId(g.sessionId),
        onError: (e) => toast({ title: t("تعذر بدء الجولة"), description: errMsg(e, undefined, language), variant: "destructive" }),
      },
    );
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        kicker={isAchievementPage ? "قسم التحصيلي العلمي" : "الجولة الفردية"}
        title={isAchievementPage ? "جهّز جولة التحصيلي" : "جهّز منصّتك"}
        sub={isAchievementPage ? "اختر المادة والمستوى وعدد الأسئلة. اختر مادة واحدة أو جولة شاملة تجمع الفيزياء والكيمياء والأحياء." : "اختر القسم والمستوى وعدد الأسئلة، ثم ينطلق العدّاد. كل إجابة سريعة وصحيحة تضاعف نقاطك."}
      />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel panel-gold p-5 md:p-8">
        <SetupFields category={category} setCategory={setCategory} difficulty={difficulty} setDifficulty={setDifficulty} count={count} setCount={setCount} track={isAchievementPage ? "achievement" : "aptitude"} />
        <button onClick={begin} disabled={start.isPending} className="btn-gold mt-8 flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display text-xl font-black disabled:opacity-60" data-testid="button-start-solo">
          {start.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5" />}
          {t("ارفعوا الستار")}
        </button>
      </motion.div>
    </div>
  );
}

function SoloRun({ sessionId, onRestart }: { sessionId: number; onRestart: () => void }) {
  const { language, t } = useLanguage();
  const qc = useQueryClient();
  const game = useGetSoloGame(sessionId, { query: { enabled: !!sessionId, queryKey: getGetSoloGameQueryKey(sessionId), staleTime: Infinity } });
  const submit = useSubmitSoloAnswer();
  const submitRef = useRef(submit.mutateAsync);
  submitRef.current = submit.mutateAsync;
  const [idx, setIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [best, setBest] = useState(0);
  const [final, setFinal] = useState<AnswerFeedback | null>(null);
  const g = game.data;

  const questions = useMemo(() => g?.questions ?? [], [g]);
  useEffect(() => {
    if (g && idx === null) {
      setIdx(g.answeredQuestionIds.length);
      setScore(g.score);
      setStreak(g.streakCount);
      setCorrect(g.correctCount);
    }
  }, [g, idx]);

  useEffect(() => {
    if (final) {
      sfx.victory();
      [getGetCurrentPlayerQueryKey(), getGetMyGameHistoryQueryKey(), getGetLeaderboardQueryKey(), getGetPlatformOverviewQueryKey()].forEach((k) => qc.invalidateQueries({ queryKey: k }));
      qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/leaderboard") || String(q.queryKey[0]).startsWith("/api/players") });
    }
  }, [final, qc]);

  if (game.isLoading || idx === null) {
    if (game.isError) return <ErrorState message={t("تعذر تحميل الجولة.")} onRetry={() => game.refetch()} />;
    return <div className="mx-auto max-w-4xl space-y-4"><Skel className="h-40" /><div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-20" />)}</div></div>;
  }
  if (!g) return <ErrorState onRetry={() => game.refetch()} />;

  if (final || idx >= questions.length || g.status === "completed") {
    const total = g.totalQuestions;
    const acc = total ? Math.round((correct / total) * 1000) / 10 : 0;
    return (
      <div className="mx-auto max-w-3xl text-center">
        <motion.div initial={{ scale: 0.6, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 160, damping: 12 }} className="float-y mx-auto w-fit">
          <Trophy tier={acc >= 80 ? 1 : acc >= 50 ? 2 : 3} size={130} />
        </motion.div>
        <div className="mt-4 text-sm font-bold tracking-[0.2em] text-primary">{t("انتهت الجولة")}</div>
        <h1 className="mt-2 font-display text-4xl font-black md:text-6xl">
          <span className="gold-text num" data-testid="text-final-score">{fmt(final?.totalScore ?? score)}</span> {t("نقطة")}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {categoryLabel(g.category, language)} · {difficultyLabel(g.difficulty, language)} · {t(acc >= 80 ? "أداء أبطال حقيقي!" : acc >= 50 ? "مستوى قوي، واصل التدريب." : "كل بطل بدأ من هنا. جولة أخرى؟")}
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
           <StatTile label="إجابات صحيحة" value={`${correct}/${total}`} icon={<Target className="h-4 w-4" />} />
           <StatTile label="الدقة" value={`${acc}%`} icon={<Medal className="h-4 w-4" />} />
           <StatTile label="أطول سلسلة" value={best} icon={<Flame className="h-4 w-4" />} />
           <StatTile accent label="ترتيبك الآن" value={final?.newRank ? `#${final.newRank}` : "—"} icon={<TrophyIcon className="h-4 w-4" />} testId="text-new-rank" />
        </div>
        {final?.totalPlayerPoints !== undefined && (
          <p className="mt-4 text-sm text-muted-foreground">{t("رصيدك الإجمالي")}: <span className="num font-bold text-primary">{fmt(final.totalPlayerPoints)}</span> {t("نقطة")}</p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={onRestart} className="btn-gold inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-black" data-testid="button-play-again">
             <RotateCcw className="h-5 w-5" /> {t("جولة جديدة")}
          </button>
          <Link href="/leaderboard" className="btn-ghost-stage inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-extrabold" data-testid="link-see-leaderboard">
             {t("لوحة المتصدرين")}
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  return (
    <QuestionStage
      key={q.id}
      question={q}
      index={idx}
      total={questions.length}
      streak={streak}
      score={score}
      submit={(sel, ms) =>
        submitRef.current({ sessionId, data: { questionId: q.id, selectedOptionIndex: sel, timeSpentMs: ms } }).then((fb) => {
          setScore(fb.totalScore);
          setStreak(fb.streakCount);
          setBest((b) => Math.max(b, fb.streakCount));
          if (fb.isCorrect) setCorrect((c) => c + 1);
          return fb;
        })
      }
      onNext={(fb) => {
        if (fb.isGameComplete) setFinal(fb);
        else setIdx((i) => (i ?? 0) + 1);
      }}
    />
  );
}
