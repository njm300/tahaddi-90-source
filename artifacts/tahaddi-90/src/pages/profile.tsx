import { useState } from "react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Loader2, Trophy as TrophyIcon, Target, Flame, Gamepad2, Medal, Swords, User, X } from "lucide-react";
import {
  useGetPlayerDetail, getGetPlayerDetailQueryKey, useUpdateMyProfile, useGetMyGameHistory, getGetMyGameHistoryQueryKey,
  getGetCurrentPlayerQueryKey, type GameHistoryItem,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AuthPrompt, Skel, ErrorState, StatTile, Chip } from "@/components/stage";
import { PlayerAvatar, AvatarPicker } from "@/components/avatars";
import { categoryLabel, difficultyLabel, errMsg, fmt, fmtDate, pct, pctNum } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export function MyProfilePage() {
  const { player, isLoading } = useAuth();
  if (isLoading) return <Skel className="h-96" />;
  if (!player) return <AuthPrompt message="سجّل دخولك لعرض ملفك وإحصاءاتك." />;
  return <ProfileView id={player.id} own />;
}

export function PlayerPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { player } = useAuth();
  if (!id || Number.isNaN(id)) return <ErrorState title="لاعب غير موجود" message="الرابط غير صحيح." />;
  return <ProfileView id={id} own={player?.id === id} />;
}

function ProfileView({ id, own }: { id: number; own: boolean }) {
  const { language, t } = useLanguage();
  const detail = useGetPlayerDetail(id, { query: { enabled: !!id, queryKey: getGetPlayerDetailQueryKey(id) } });
  const history = useGetMyGameHistory({ query: { enabled: own, queryKey: getGetMyGameHistoryQueryKey() } });
  const [editing, setEditing] = useState(false);

  if (detail.isLoading) return <div className="space-y-4"><Skel className="h-48" /><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-24" />)}</div></div>;
  if (detail.isError || !detail.data) return <ErrorState title={t("تعذر عرض الملف")} message={errMsg(detail.error, t("لم نتمكن من العثور على هذا المتسابق."), language)} onRetry={() => detail.refetch()} />;

  const { player: p, categoryBreakdown, recentGames } = detail.data;
  const games: GameHistoryItem[] = own && history.data ? history.data : recentGames;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel panel-gold relative overflow-hidden p-6 md:p-8">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center">
          <PlayerAvatar avatar={p.avatar} size={96} ring />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-black md:text-4xl" dir="auto" data-testid="text-profile-name">{p.displayName}</h1>
              {p.role === "admin" && <Chip className="text-primary">{t("مشرف")}</Chip>}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">{t("انضم")} {fmtDate(p.createdAt, language)}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground">{t("الترتيب العام")}</div>
            <div className="num gold-text text-5xl font-black" data-testid="text-profile-rank">{p.rank ? `#${p.rank}` : "—"}</div>
          </div>
          {own && (
            <button onClick={() => setEditing((v) => !v)} className="btn-ghost-stage inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold" data-testid="button-edit-profile">
              {editing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />} {t(editing ? "إلغاء" : "تعديل الملف")}
            </button>
          )}
        </div>
        {own && editing && <EditProfile id={id} initialName={p.displayName} initialAvatar={p.avatar} onDone={() => setEditing(false)} />}
      </motion.div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatTile accent label="مجموع النقاط" value={fmt(p.totalPoints)} icon={<TrophyIcon className="h-4 w-4" />} testId="text-profile-points" />
        <StatTile label="الانتصارات" value={fmt(p.wins)} icon={<Medal className="h-4 w-4" />} />
        <StatTile label="الجولات" value={fmt(p.gamesPlayed)} icon={<Gamepad2 className="h-4 w-4" />} />
        <StatTile label="الدقة الإجمالية" value={pct(p.accuracy)} icon={<Target className="h-4 w-4" />} />
        <StatTile label="أفضل سلسلة" value={fmt(p.bestStreak)} icon={<Flame className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="panel p-5 md:p-6 lg:col-span-2">
          <h2 className="mb-5 font-display text-lg font-black">{t("الدقة حسب القسم")}</h2>
          <div className="space-y-6">
            {(["quantitative", "verbal", "english_quantitative", "english_verbal", "english"] as const).map((c) => {
              const b = categoryBreakdown.find((x) => x.category === c);
              if (c === "english" && !b?.answered) return null;
              const v = pctNum(b?.accuracy);
              return (
                <div key={c} data-testid={`stat-category-${c}`}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="font-bold">{categoryLabel(c, language)}</span>
                    <span className="num text-2xl font-black text-primary">{pct(b?.accuracy)}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: v / 100 }} transition={{ duration: 1, ease: "easeOut" }} className={cn("h-full rounded-full", language === "ar" ? "origin-right" : "origin-left", c === "quantitative" ? "bg-primary" : "bg-accent")} />
                  </div>
                   <div className="mt-1.5 text-xs text-muted-foreground"><span className="num">{b?.correct ?? 0}</span> {t("صحيحة من")} <span className="num">{b?.answered ?? 0}</span> {t("إجابة")}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel p-5 md:p-6 lg:col-span-3">
          <h2 className="mb-4 font-display text-lg font-black">{t("آخر الجولات")}</h2>
          {own && history.isLoading ? (
            <div className="space-y-2">{[0, 1, 2].map((i) => <Skel key={i} className="h-14" />)}</div>
          ) : games.length === 0 ? (
            <div className="py-10 text-center">
              <Gamepad2 className="mx-auto h-10 w-10 text-muted-foreground/50" />
              <div className="mt-2 font-bold">{t("لا توجد جولات بعد")}</div>
              {own && <Link href="/play" className="mt-3 inline-block text-sm font-bold text-primary" data-testid="link-first-game">{t("ابدأ جولتك الأولى")}</Link>}
            </div>
          ) : (
            <div className="space-y-2">
              {games.slice(0, 15).map((g) => (
                <div key={g.id} className="flex items-center gap-3 rounded-2xl bg-secondary/40 p-3" data-testid={`row-game-${g.id}`}>
                  <div className={cn("grid h-10 w-10 place-items-center rounded-xl", g.mode === "room" ? "bg-accent/20 text-[hsl(12_66%_38%)]" : "bg-primary/15 text-primary")}>
                    {g.mode === "room" ? <Swords className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-bold">
                       {t(g.mode === "room" ? "منافسة" : "جولة فردية")} · {categoryLabel(g.category, language)}
                       {g.won && <Chip className="py-0 text-primary">{t("فائز")}</Chip>}
                    </div>
                     <div className="text-xs text-muted-foreground">{difficultyLabel(g.difficulty, language)} · <span className="num">{g.correctCount}/{g.totalQuestions}</span> {t("صحيحة")} · {fmtDate(g.createdAt, language)}</div>
                  </div>
                  <div className="num font-black text-primary">+{fmt(g.score)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EditProfile({ id, initialName, initialAvatar, onDone }: { id: number; initialName: string; initialAvatar: string; onDone: () => void }) {
  const { language, t } = useLanguage();
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState(initialAvatar);
  const update = useUpdateMyProfile();
  const qc = useQueryClient();
  const { toast } = useToast();
  const save = () => {
    if (name.trim().length < 2) { toast({ title: t("الاسم قصير جداً"), variant: "destructive" }); return; }
    update.mutate(
      { data: { displayName: name.trim(), avatar } },
      {
        onSuccess: () => {
          sfx.correct();
          qc.invalidateQueries({ queryKey: getGetPlayerDetailQueryKey(id) });
          qc.invalidateQueries({ queryKey: getGetCurrentPlayerQueryKey() });
           toast({ title: t("تم حفظ ملفك") });
          onDone();
        },
         onError: (e) => toast({ title: t("تعذر الحفظ"), description: errMsg(e, undefined, language), variant: "destructive" }),
      },
    );
  };
  return (
    <div className="relative mt-6 grid gap-5 border-t border-border pt-6 md:grid-cols-2">
      <label className="block">
         <span className="mb-1.5 block text-sm font-bold">{t("الاسم الظاهر")}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} dir="auto" className="input-stage w-full px-4 py-3" data-testid="input-edit-name" />
        <button onClick={save} disabled={update.isPending} className="btn-gold mt-4 inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display font-black disabled:opacity-60" data-testid="button-save-profile">
           {update.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {t("حفظ التعديلات")}
        </button>
      </label>
      <div>
         <span className="mb-2 block text-sm font-bold">{t("الشعار")}</span>
        <AvatarPicker value={avatar} onChange={setAvatar} />
      </div>
    </div>
  );
}
