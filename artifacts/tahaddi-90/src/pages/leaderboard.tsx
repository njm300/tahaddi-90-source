import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Gamepad2 } from "lucide-react";
import { useGetLeaderboard, getGetLeaderboardQueryKey, type GetLeaderboardParams } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader, Skel, ErrorState, Trophy, TIER } from "@/components/stage";
import { PlayerAvatar } from "@/components/avatars";
import { fmt, pct } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export default function LeaderboardPage() {
  const { player } = useAuth();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);
  const params: GetLeaderboardParams = debounced ? { limit: 100, search: debounced } : { limit: 100 };
  const lb = useGetLeaderboard(params, { query: { queryKey: getGetLeaderboardQueryKey(params), refetchInterval: 10000 } });
  const entries = lb.data?.entries ?? [];
  const top = debounced ? [] : entries.slice(0, 3);
  const rest = debounced ? entries : entries.slice(3);

  return (
    <div>
      <PageHeader kicker="ترتيب مباشر" title="لوحة الأبطال" sub="كل نقطة تُحتسب. الترتيب يتحدّث تلقائياً مع كل جولة تنتهي.">
        <div className="flex flex-col gap-2 md:items-end">
          {lb.data && (
            <div className="text-sm text-muted-foreground">
              <span className="num font-bold text-foreground">{fmt(lb.data.totalPlayers)}</span> {t("متسابق في الترتيب")}
              {lb.data.currentPlayerRank && <> · {t("ترتيبك")} <span className="num font-bold text-primary" data-testid="text-my-rank">#{lb.data.currentPlayerRank}</span></>}
            </div>
          )}
          <div className="relative w-full md:w-72">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ابحث عن متسابق...")} className="input-stage w-full py-2.5 pe-3 ps-10" data-testid="input-search-leaderboard" />
          </div>
        </div>
      </PageHeader>

      {lb.isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skel key={i} className="h-56" />)}</div>
          {[0, 1, 2, 3].map((i) => <Skel key={i} className="h-16" />)}
        </div>
      ) : lb.isError ? (
        <ErrorState onRetry={() => lb.refetch()} />
      ) : entries.length === 0 ? (
        debounced ? (
          <div className="panel py-14 text-center">
            <Search className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <div className="mt-3 font-display text-xl font-extrabold">{t("لا يوجد متسابق بهذا الاسم")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{t("جرّب اسماً آخر أو امسح البحث.")}</p>
          </div>
        ) : (
          <div className="panel panel-gold relative overflow-hidden px-6 py-16 text-center">
            <div className="bulbs bulb-chase absolute inset-x-0 top-0 h-3 opacity-60" />
            <div className="float-y mx-auto w-fit"><Trophy tier={1} size={120} /></div>
            <h2 className="mt-6 font-display text-3xl font-black md:text-4xl">{t("العرش ما زال")} <span className="gold-text">{t("شاغراً")}</span></h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">{t("لم يحصد أحد نقاطاً بعد. العب جولتك الأولى الآن وكن أول اسم يلمع في المركز رقم ١.")}</p>
            <Link href={player ? "/play" : "/auth"} className="btn-gold mt-8 inline-flex items-center gap-2 rounded-2xl px-8 py-4 font-display text-lg font-black" data-testid="link-claim-first">
              <Gamepad2 className="h-5 w-5" /> {t("العب واحجز المركز الأول")}
            </Link>
          </div>
        )
      ) : (
        <>
          {top.length > 0 && (
            <div className="mb-8 grid gap-4 md:grid-cols-3">
              {top.map((e, i) => {
                const tier = (i + 1) as 1 | 2 | 3;
                return (
                  <motion.div key={e.playerId} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={cn(tier === 1 && "md:order-2 md:-mt-6", tier === 2 && "md:order-1", tier === 3 && "md:order-3")}>
                    <Link href={`/players/${e.playerId}`} className={cn("panel relative flex flex-col items-center overflow-hidden p-6 text-center transition-transform hover:-translate-y-1", tier === 1 && "panel-gold")} data-testid={`link-podium-player-${e.playerId}`}>
                      <div className="absolute inset-x-0 top-0 h-24 opacity-30" style={{ background: `radial-gradient(60% 100% at 50% 0%, ${TIER[tier].c2}, transparent)` }} />
                      <Trophy tier={tier} size={tier === 1 ? 76 : 58} />
                      <PlayerAvatar avatar={e.avatar} size={tier === 1 ? 72 : 60} className="mt-3" ring={tier === 1} />
                       <div className="mt-3 font-display text-xl font-black" dir="auto">{e.displayName}</div>
                       <div className="text-xs text-muted-foreground">{t("المركز")} {t(TIER[tier].label)}</div>
                      <div className={cn("num mt-3 text-3xl font-black", tier === 1 ? "gold-text" : "text-foreground")}>{fmt(e.totalPoints)}</div>
                      <div className="mt-3 grid w-full grid-cols-3 gap-2 text-xs">
                         <div><div className="num font-bold">{e.wins}</div><div className="text-muted-foreground">{t("فوز")}</div></div>
                         <div><div className="num font-bold">{e.gamesPlayed}</div><div className="text-muted-foreground">{t("جولة")}</div></div>
                         <div><div className="num font-bold">{pct(e.accuracy)}</div><div className="text-muted-foreground">{t("دقة")}</div></div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
          {rest.length > 0 && (
            <div className="panel overflow-hidden">
              <div className="hidden grid-cols-[60px_1fr_110px_80px_80px_80px] gap-3 border-b border-border px-5 py-3 text-xs font-bold text-muted-foreground md:grid">
                <div>{t("الترتيب")}</div><div>{t("المتسابق")}</div><div>{t("النقاط")}</div><div>{t("الانتصارات")}</div><div>{t("الجولات")}</div><div>{t("الدقة")}</div>
              </div>
              {rest.map((e, i) => (
                <motion.div key={e.playerId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.4) }}>
                  <Link href={`/players/${e.playerId}`} className={cn("grid grid-cols-[44px_1fr_auto] items-center gap-3 border-b border-border/70 px-4 py-3 hover:bg-secondary/45 md:grid-cols-[60px_1fr_110px_80px_80px_80px] md:px-5", player?.id === e.playerId && "bg-primary/[0.07]")} data-testid={`row-leaderboard-${e.playerId}`}>
                    <div className="num text-lg font-black text-muted-foreground">#{e.rank}</div>
                    <div className="flex min-w-0 items-center gap-3">
                      <PlayerAvatar avatar={e.avatar} size={38} />
                       <div className="min-w-0"><div className="truncate font-bold" dir="auto">{e.displayName}</div></div>
                    </div>
                    <div className="num font-black text-primary">{fmt(e.totalPoints)}</div>
                    <div className="num hidden md:block">{e.wins}</div>
                    <div className="num hidden md:block">{e.gamesPlayed}</div>
                    <div className="num hidden md:block">{pct(e.accuracy)}</div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
