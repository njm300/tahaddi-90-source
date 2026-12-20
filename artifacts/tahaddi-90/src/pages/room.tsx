import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { Copy, Check, Crown, Loader2, LogOut, Play, Users, Hourglass, RotateCcw } from "lucide-react";
import {
  useGetRoomState, getGetRoomStateQueryKey, useStartRoom, useLeaveRoom, useSubmitRoomAnswer, useJoinRoom,
  getListActiveRoomsQueryKey, getGetCurrentPlayerQueryKey, type RoomState, type RoomParticipant,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AuthPrompt, Skel, ErrorState, Chip, Trophy } from "@/components/stage";
import { PlayerAvatar } from "@/components/avatars";
import { QuestionStage } from "@/components/question-stage";
import { categoryLabel, difficultyLabel, errMsg, fmt } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export default function RoomPage() {
  const { language, t } = useLanguage();
  const params = useParams<{ code: string }>();
  const code = (params.code ?? "").toUpperCase();
  const { player, isLoading } = useAuth();
  const room = useGetRoomState(code, { query: { enabled: !!code && !!player, queryKey: getGetRoomStateQueryKey(code), refetchInterval: 1500 } });

  if (isLoading) return <Skel className="mx-auto h-96 max-w-4xl" />;
  if (!player) return <AuthPrompt message={t("سجّل دخولك للانضمام إلى هذه المنافسة المباشرة.")} />;
  if (room.isLoading) return <div className="mx-auto max-w-4xl space-y-4"><Skel className="h-40" /><Skel className="h-64" /></div>;
  if (room.isError || !room.data)
    return (
      <div className="mx-auto max-w-lg">
        <ErrorState title={t("الغرفة غير متاحة")} message={errMsg(room.error, t("لم نجد غرفة بهذا الرمز، أو انتهت صلاحيتها."), language)} onRetry={() => room.refetch()} />
        <div className="mt-4 text-center"><Link href="/compete" className="text-sm font-bold text-primary" data-testid="link-back-compete">{t("العودة إلى ساحة المنافسات")}</Link></div>
      </div>
    );

  const r = room.data;
  const me = r.participants.find((p) => p.playerId === player.id);
  if (r.status === "finished") return <Podium room={r} meId={player.id} />;
  if (!me) return <JoinGate room={r} />;
  if (r.status === "waiting") return <Lobby room={r} meId={player.id} />;
  return <LiveRound room={r} meId={player.id} />;
}

function Scoreboard({ list, meId, total, hostId }: { list: RoomParticipant[]; meId: number; total: number; hostId: number }) {
  const { language, t } = useLanguage();
  const sorted = [...list].sort((a, b) => b.score - a.score);
  return (
    <div className="space-y-2">
      <AnimatePresence>
        {sorted.map((p, i) => (
          <motion.div layout key={p.playerId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className={cn("flex items-center gap-3 rounded-2xl p-2.5", p.playerId === meId ? "bg-primary/10 ring-1 ring-primary/40" : "bg-secondary/40")} data-testid={`row-participant-${p.playerId}`}>
            <span className="num w-5 text-center font-black text-muted-foreground">{i + 1}</span>
            <PlayerAvatar avatar={p.avatar} size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 truncate text-sm font-bold">
                 <span dir="auto">{p.displayName}</span>
                {p.playerId === hostId && <Crown className="h-3.5 w-3.5 text-primary" />}
              </div>
                 <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                <div className={cn("h-full rounded-full bg-primary transition-transform duration-500", language === "ar" ? "origin-right" : "origin-left")} style={{ transform: `scaleX(${total ? p.answeredCount / total : 0})` }} />
              </div>
            </div>
            <div className="text-end">
              <div className="num font-black text-primary">{fmt(p.score)}</div>
              <div className="text-[10px] text-muted-foreground">{p.finished ? t("أنهى") : <><span className="num">{p.answeredCount}</span>/<span className="num">{total}</span></>}</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function JoinGate({ room }: { room: RoomState }) {
  const { language, t } = useLanguage();
  const join = useJoinRoom();
  const qc = useQueryClient();
  const { toast } = useToast();
  return (
    <div className="panel panel-gold mx-auto max-w-lg p-8 text-center">
      <Users className="mx-auto h-12 w-12 text-primary" />
       <h1 className="mt-4 font-display text-2xl font-black">{t("دعوة إلى غرفة")} <span className="num gold-text" dir="ltr">{room.code}</span></h1>
       <p className="mt-2 text-muted-foreground">{categoryLabel(room.category, language)} · {difficultyLabel(room.difficulty, language)} · <span className="num">{room.questionCount}</span> {t("أسئلة")} · <span className="num">{room.participants.length}</span> {t("متسابقون")}</p>
      {room.status === "waiting" ? (
        <button
           onClick={() => join.mutate({ data: { code: room.code } }, { onSuccess: () => { sfx.correct(); qc.invalidateQueries({ queryKey: getGetRoomStateQueryKey(room.code) }); }, onError: (e) => toast({ title: t("تعذر الانضمام"), description: errMsg(e, undefined, language), variant: "destructive" }) })}
          disabled={join.isPending}
          className="btn-gold mt-6 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 font-display text-lg font-black disabled:opacity-60"
          data-testid="button-join-gate"
        >
           {join.isPending && <Loader2 className="h-5 w-5 animate-spin" />} {t("انضم الآن")}
        </button>
      ) : (
         <p className="mt-6 font-bold text-primary">{t("المنافسة بدأت بالفعل، تابع النتيجة النهائية حين تنتهي.")}</p>
      )}
    </div>
  );
}

function Lobby({ room, meId }: { room: RoomState; meId: number }) {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const start = useStartRoom();
  const leave = useLeaveRoom();
  const isHost = room.hostPlayerId === meId;

  const copy = () => {
    void navigator.clipboard?.writeText(room.code);
    sfx.click();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5">
      <div className="panel panel-gold relative overflow-hidden p-6 text-center md:p-10 lg:col-span-3">
        <div className="bulbs bulb-chase absolute inset-x-0 top-0 h-3 opacity-60" />
        <div className="text-sm font-bold tracking-[0.2em] text-primary">{t("غرفة الانتظار")}</div>
        <div className="mt-6 text-sm text-muted-foreground">{t("رمز الدعوة")}</div>
        <button onClick={copy} className="group mx-auto mt-2 flex items-center gap-3 rounded-2xl border border-primary/40 bg-primary/5 px-6 py-4" data-testid="button-copy-code">
          <span className="num gold-text text-4xl font-black tracking-[0.35em] md:text-6xl" dir="ltr" data-testid="text-room-code">{room.code}</span>
          {copied ? <Check className="h-6 w-6 text-emerald-300" /> : <Copy className="h-6 w-6 text-muted-foreground group-hover:text-primary" />}
        </button>
        <p className="mt-2 text-xs text-muted-foreground">{t(copied ? "تم نسخ الرمز، أرسله لأصدقائك" : "اضغط لنسخ الرمز ومشاركته")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Chip>{categoryLabel(room.category, language)}</Chip>
          <Chip>{difficultyLabel(room.difficulty, language)}</Chip>
          <Chip><span className="num">{room.questionCount}</span> {t("أسئلة")}</Chip>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {isHost ? (
            <button
               onClick={() => { sfx.click(); start.mutate({ code: room.code }, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetRoomStateQueryKey(room.code) }), onError: (e) => toast({ title: t("تعذر بدء المنافسة"), description: errMsg(e, undefined, language), variant: "destructive" }) }); }}
              disabled={start.isPending}
              className="btn-gold inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 font-display text-lg font-black disabled:opacity-60"
              data-testid="button-start-room"
            >
               {start.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5" />} {t("ابدأ المنافسة")}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-muted px-5 py-3 text-sm font-bold text-muted-foreground">
              <Hourglass className="h-4 w-4 animate-pulse text-primary" /> {t("بانتظار المضيف ليبدأ العرض...")}
            </div>
          )}
          <button
            onClick={() => leave.mutate({ code: room.code }, { onSettled: () => { qc.invalidateQueries({ queryKey: getListActiveRoomsQueryKey() }); setLocation("/compete"); } })}
            disabled={leave.isPending}
            className="btn-ghost-stage inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 font-bold"
            data-testid="button-leave-room"
          >
            <LogOut className="h-4 w-4" /> {t("مغادرة")}
          </button>
        </div>
      </div>
      <div className="panel p-5 lg:col-span-2">
        <h2 className="mb-4 flex items-center justify-between font-display text-lg font-black">
           <span className="flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> {t("المتسابقون")}</span>
          <span className="num text-primary">{room.participants.length}</span>
        </h2>
        <Scoreboard list={room.participants} meId={meId} total={room.questionCount} hostId={room.hostPlayerId} />
        {room.participants.length < 2 && <p className="mt-4 text-center text-xs text-muted-foreground">{t("المنافسة أمتع مع خصم واحد على الأقل. شارك الرمز!")}</p>}
      </div>
    </div>
  );
}

function LiveRound({ room, meId }: { room: RoomState; meId: number }) {
  const { t } = useLanguage();
  const submit = useSubmitRoomAnswer();
  const submitRef = useRef(submit.mutateAsync);
  submitRef.current = submit.mutateAsync;
  const qc = useQueryClient();
  const me = room.participants.find((p) => p.playerId === meId);
  const [idx, setIdx] = useState(room.myAnsweredQuestionIds.length);
  const [streak, setStreak] = useState(0);
  const [localScore, setLocalScore] = useState<number | null>(null);
  const done = idx >= room.questions.length;
  const startedRef = useRef(false);
  useEffect(() => {
    if (!startedRef.current) { startedRef.current = true; sfx.click(); }
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div>
        {done ? (
          <div className="panel panel-gold mx-auto max-w-xl p-10 text-center">
            <Hourglass className="mx-auto h-12 w-12 animate-pulse text-primary" />
            <h2 className="mt-4 font-display text-2xl font-black">{t("أنهيت أسئلتك!")}</h2>
            <p className="mt-2 text-muted-foreground">{t("نتيجتك")} <span className="num font-bold text-primary">{fmt(localScore ?? me?.score)}</span> {t("نقطة. بانتظار بقية المتسابقين لإعلان البطل...")}</p>
          </div>
        ) : (
          <QuestionStage
            key={room.questions[idx].id}
            question={room.questions[idx]}
            index={idx}
            total={room.questions.length}
            streak={streak}
            score={localScore ?? me?.score ?? 0}
            lastLabel="إنهاء مشاركتي"
            submit={(sel, ms) =>
              submitRef.current({ code: room.code, data: { questionId: room.questions[idx].id, selectedOptionIndex: sel, timeSpentMs: ms } }).then((fb) => {
                setStreak(fb.streakCount);
                setLocalScore(fb.totalScore);
                return fb;
              })
            }
            onNext={() => {
              setIdx((i) => i + 1);
              qc.invalidateQueries({ queryKey: getGetRoomStateQueryKey(room.code) });
            }}
          />
        )}
      </div>
      <aside className="panel h-fit p-4 lg:sticky lg:top-24">
        <div className="mb-3 flex items-center justify-between">
           <h3 className="font-display font-black">{t("النتائج المباشرة")}</h3>
           <span className="flex items-center gap-1.5 text-xs font-bold text-destructive"><span className="h-2 w-2 animate-pulse rounded-full bg-destructive" /> {t("مباشر")}</span>
        </div>
        <Scoreboard list={room.participants} meId={meId} total={room.questionCount} hostId={room.hostPlayerId} />
      </aside>
    </div>
  );
}

function Podium({ room, meId }: { room: RoomState; meId: number }) {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const sorted = [...room.participants].sort((a, b) => b.score - a.score);
  const winner = sorted.find((p) => p.playerId === room.winnerPlayerId) ?? sorted[0];
  const played = useRef(false);
  useEffect(() => {
    if (!played.current) {
      played.current = true;
      sfx.victory();
      qc.invalidateQueries({ queryKey: getGetCurrentPlayerQueryKey() });
    }
  }, [qc]);
  const order = [sorted[1], sorted[0], sorted[2]];
  const heights = ["h-28", "h-40", "h-20"];
  const tiers = [2, 1, 3] as const;

  return (
    <div className="mx-auto max-w-4xl text-center">
       <div className="text-sm font-bold tracking-[0.2em] text-primary">{t("انتهت المنافسة")}</div>
      <h1 className="mt-2 font-display text-3xl font-black md:text-5xl">
         {t("البطل")}: <span className="gold-text" data-testid="text-winner">{winner?.displayName ?? "—"}</span>
      </h1>
       {winner?.playerId === meId && <p className="mt-2 font-bold text-primary">{t("مبروك! الكأس لك هذه الليلة.")}</p>}
      <div className="mt-12 flex items-end justify-center gap-3 md:gap-6">
        {order.map((p, i) =>
          p ? (
            <motion.div key={p.playerId} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: [0.4, 0.8, 0.2][i], type: "spring", stiffness: 120 }} className="flex w-24 flex-col items-center md:w-40">
              <Trophy tier={tiers[i]} size={tiers[i] === 1 ? 72 : 52} />
              <PlayerAvatar avatar={p.avatar} size={tiers[i] === 1 ? 64 : 48} className="mt-2" ring={tiers[i] === 1} />
               <div className="mt-2 w-full truncate font-bold" dir="auto">{p.displayName}</div>
              <div className="num text-lg font-black text-primary">{fmt(p.score)}</div>
              <div className={cn("mt-2 grid w-full place-items-center rounded-t-2xl border border-b-0 border-primary/30 bg-gradient-to-b from-primary/25 to-primary/5 font-display text-3xl font-black", heights[i])}>
                {tiers[i]}
              </div>
            </motion.div>
          ) : (
            <div key={i} className="w-24 md:w-40" />
          ),
        )}
      </div>
      <div className="panel mx-auto mt-0 max-w-2xl p-5 text-start">
         <h3 className="mb-3 font-display font-black">{t("الترتيب النهائي")}</h3>
        <Scoreboard list={room.participants} meId={meId} total={room.questionCount} hostId={room.hostPlayerId} />
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/compete" className="btn-gold inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-display font-black" data-testid="link-new-competition">
          <RotateCcw className="h-5 w-5" /> {t("منافسة جديدة")}
        </Link>
        <Link href="/leaderboard" className="btn-ghost-stage inline-flex items-center rounded-2xl px-7 py-3.5 font-display font-extrabold" data-testid="link-podium-leaderboard">{t("لوحة المتصدرين")}</Link>
      </div>
    </div>
  );
}
