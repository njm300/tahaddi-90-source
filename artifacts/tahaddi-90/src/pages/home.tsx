import { Link } from "wouter";
import { motion } from "framer-motion";
import { Atom, Gamepad2, Swords, Users, BookOpen, Flag, Calculator, BookOpenText, Languages, ArrowLeft, Crown } from "lucide-react";
import { useGetPlatformOverview, useGetLeaderboard, getGetLeaderboardQueryKey } from "@workspace/api-client-react";
import heroImg from "@assets/generated_images/stage-hero.png";
import { useAuth } from "@/hooks/use-auth";
import { StatTile, Skel, ErrorState, Trophy } from "@/components/stage";
import { PlayerAvatar } from "@/components/avatars";
import { categoryLabel, fmt } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useLanguage } from "@/lib/i18n";

export default function HomePage() {
  const { player } = useAuth();
  const { language, t } = useLanguage();
  const overview = useGetPlatformOverview();
  const lbParams = { limit: 3 };
  const lb = useGetLeaderboard(lbParams, { query: { queryKey: getGetLeaderboardQueryKey(lbParams), refetchInterval: 15000 } });
  const o = overview.data;
  const top = lb.data?.entries ?? [];

  return (
    <div className="space-y-6 sm:space-y-10">
      <section className="relative -mx-4 -mt-8 overflow-hidden md:mx-0 md:mt-0 md:rounded-[2rem]">
        <img src={heroImg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-65" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/45 to-background/10" />
        <div className="spot-sweep pointer-events-none absolute -top-40 left-1/2 h-[520px] w-40 -translate-x-1/2 bg-gradient-to-b from-primary/25 to-transparent blur-2xl" />
        <div className="relative px-4 pb-8 pt-14 sm:px-5 sm:pb-12 sm:pt-20 md:px-14 md:pb-16 md:pt-28">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-foreground sm:mb-4">
            <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" /> {t("على الهواء مباشرة")}
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }} className="font-display text-4xl font-black leading-[1.25] sm:text-5xl sm:leading-[1.35] md:text-8xl">
            {t("تحدي", "Tahaddi")} <span className="gold-text">90</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 max-w-xl font-display text-lg font-bold text-foreground/90 sm:mt-6 sm:text-xl md:text-2xl">
            {t("فكر بسرعة، أجب بذكاء، وكن بطل القدرات والتحصيلي.", "Think fast, answer smart, and master aptitude and achievement tests.")}
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-2 max-w-lg text-sm text-muted-foreground sm:mt-3 sm:text-base">
            {t("أسئلة قدرات بالعربية والإنجليزية، وأسئلة تحصيلي علمي، مع جولات فردية ومنافسات مباشرة.", "Aptitude practice in Arabic and English, scientific achievement questions, solo rounds, and live competitions.")}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href={player ? "/play" : "/auth"} onClick={() => sfx.click()} className="btn-gold inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-black sm:px-7 sm:py-4 sm:text-lg" data-testid="link-start-solo">
              <Gamepad2 className="h-5 w-5" /> {t("ابدأ جولة فردية")}
            </Link>
            <Link href={player ? "/compete" : "/auth"} onClick={() => sfx.click()} className="btn-ghost-stage inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-extrabold sm:px-7 sm:py-4 sm:text-lg" data-testid="link-start-compete">
              <Swords className="h-5 w-5 text-primary" /> {t("نافس أصدقاءك")}
            </Link>
          </motion.div>
        </div>
      </section>

      <section>
        {overview.isError ? (
          <ErrorState onRetry={() => overview.refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {overview.isLoading || !o ? (
              Array.from({ length: 4 }).map((_, i) => <Skel key={i} className="h-24" />)
            ) : (
              <>
                <StatTile accent label="متسابق مسجّل" value={fmt(o.totalRegisteredPlayers)} icon={<Users className="h-4 w-4" />} testId="text-stat-players" />
                <StatTile label="سؤال في البنك" value={fmt(o.totalQuestions)} icon={<BookOpen className="h-4 w-4" />} testId="text-stat-questions" />
                <StatTile label="جولة مكتملة" value={fmt(o.totalGamesCompleted)} icon={<Flag className="h-4 w-4" />} testId="text-stat-games" />
                <StatTile label="منافسة مباشرة" value={fmt(o.totalCompetitions)} icon={<Swords className="h-4 w-4" />} testId="text-stat-competitions" />
              </>
            )}
          </div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <h2 className="font-display text-2xl font-black">{t("اختر ساحتك")}</h2>
          <Link href={player ? "/play" : "/auth"} className="panel group flex items-center gap-5 p-5 transition-transform hover:-translate-y-0.5 md:p-6" data-testid="link-card-quant">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary"><Calculator className="h-8 w-8" /></div>
            <div className="flex-1">
              <div className="font-display text-xl font-extrabold">{categoryLabel("quantitative", language)}</div>
              <div className="text-sm text-muted-foreground">
                {o ? <><span className="num">{fmt(o.quantitativeCount)}</span> {t("سؤال في الحساب والجبر والهندسة والإحصاء")}</> : t("حساب، جبر، هندسة، وتحليل بيانات")}
              </div>
            </div>
            <ArrowLeft className={`h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1 ${language === "en" ? "rotate-180" : ""}`} />
          </Link>
          <Link href={player ? "/play" : "/auth"} className="panel group flex items-center gap-5 p-5 transition-transform hover:-translate-y-0.5 md:p-6" data-testid="link-card-verbal">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent/20 text-[hsl(12_66%_38%)]"><BookOpenText className="h-8 w-8" /></div>
            <div className="flex-1">
              <div className="font-display text-xl font-extrabold">{categoryLabel("verbal", language)}</div>
              <div className="text-sm text-muted-foreground">
                {o ? <><span className="num">{fmt(o.verbalCount)}</span> {t("سؤال في التناظر وإكمال الجمل والاستيعاب")}</> : t("تناظر لفظي، إكمال جمل، واستيعاب مقروء")}
              </div>
            </div>
            <ArrowLeft className={`h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1 ${language === "en" ? "rotate-180" : ""}`} />
          </Link>
          <Link href={player ? "/play" : "/auth"} className="panel group flex items-center gap-5 p-5 transition-transform hover:-translate-y-0.5 md:p-6" data-testid="link-card-english-quant">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary"><Calculator className="h-8 w-8" /></div>
            <div className="flex-1">
              <div className="font-display text-xl font-extrabold">{categoryLabel("english_quantitative", language)}</div>
              <div className="text-sm text-muted-foreground">
                {o ? <><span className="num">{fmt(o.englishQuantCount)}</span> {t("سؤال حسابي باللغة الإنجليزية")}</> : t("مسائل حسابية باللغة الإنجليزية")}
              </div>
            </div>
            <ArrowLeft className={`h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1 ${language === "en" ? "rotate-180" : ""}`} />
          </Link>
          <Link href={player ? "/play" : "/auth"} className="panel group flex items-center gap-5 p-5 transition-transform hover:-translate-y-0.5 md:p-6" data-testid="link-card-english-verbal">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[hsl(190_70%_45%/0.15)] text-[hsl(190_75%_30%)]"><Languages className="h-8 w-8" /></div>
            <div className="flex-1">
              <div className="font-display text-xl font-extrabold">{categoryLabel("english_verbal", language)}</div>
              <div className="text-sm text-muted-foreground">
                {o ? <><span className="num">{fmt(o.englishVerbalCount)}</span> {t("سؤال في المفردات والقواعد والاستيعاب")}</> : t("مفردات وقواعد واستيعاب باللغة الإنجليزية")}
              </div>
            </div>
            <ArrowLeft className={`h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1 ${language === "en" ? "rotate-180" : ""}`} />
          </Link>
        </div>

        <div className="panel panel-gold p-5 lg:col-span-2 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-black"><Crown className="h-5 w-5 text-primary" /> {t("صدارة الليلة")}</h2>
            <Link href="/leaderboard" className="text-sm font-bold text-primary" data-testid="link-full-leaderboard">{t("الترتيب الكامل")}</Link>
          </div>
          {lb.isLoading ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Skel key={i} className="h-16" />)}</div>
          ) : lb.isError ? (
            <ErrorState onRetry={() => lb.refetch()} />
          ) : top.length === 0 ? (
            <div className="py-8 text-center">
              <div className="float-y mx-auto mb-3 w-fit opacity-80"><Trophy tier={1} size={72} /></div>
              <div className="font-display text-lg font-extrabold">{t("المنصة الذهبية شاغرة")}</div>
              <p className="mt-1 text-sm text-muted-foreground">{t("العب جولتك الأولى وكن أول من يعتلي القمة.")}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {top.map((e, i) => (
                <Link key={e.playerId} href={`/players/${e.playerId}`} className="flex items-center gap-3 rounded-2xl bg-secondary/40 p-3 hover:bg-secondary/75" data-testid={`link-top-player-${e.playerId}`}>
                  <Trophy tier={(i + 1) as 1 | 2 | 3} size={36} />
                  <PlayerAvatar avatar={e.avatar} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold" dir="auto">{e.displayName}</div>
                    <div className="text-xs text-muted-foreground">{e.wins} {t("فوز")} · {t("دقة")} {Math.round(e.accuracy)}%</div>
                  </div>
                  <div className="num text-lg font-black text-primary">{fmt(e.totalPoints)}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel panel-gold flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between md:p-7" data-testid="section-achievement">
        <div className="flex items-start gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary sm:h-16 sm:w-16">
            <Atom className="h-8 w-8" />
          </div>
          <div>
            <div className="font-display text-xl font-black sm:text-2xl">{t("التحصيلي العلمي", "Scientific Achievement")}</div>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {t("قسم مستقل عن القدرات، اختر الفيزياء أو الكيمياء أو الأحياء، أو ابدأ جولة شاملة تجمع المواد الثلاث.", "A separate track from aptitude: choose physics, chemistry, biology, or a combined round across all three.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["achievement_physics", "achievement_chemistry", "achievement_biology", "achievement_mixed"].map((subject) => (
                <span key={subject} className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-bold text-foreground">
                  {categoryLabel(subject, language)}
                </span>
              ))}
            </div>
          </div>
        </div>
        <Link href={player ? "/achievement" : "/auth"} onClick={() => sfx.click()} className="btn-gold inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display font-black" data-testid="link-start-achievement">
          {t("ابدأ التحصيلي", "Start achievement practice")}
          <ArrowLeft className={`h-4 w-4 ${language === "en" ? "rotate-180" : ""}`} />
        </Link>
      </section>
    </div>
  );
}
