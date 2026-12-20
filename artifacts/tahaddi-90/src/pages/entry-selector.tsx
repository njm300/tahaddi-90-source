import { Link } from "wouter";
import { ArrowLeft, ArrowUpLeft, BookOpenText, ChevronLeft, CircleDot, Moon, Sparkles, Sun, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { Logo } from "@/components/stage";
import { useLanguage } from "@/lib/i18n";
import { useAppTheme } from "@/lib/theme";

function OrbitMark() {
  return (
    <div aria-hidden="true" className="relative grid h-16 w-16 shrink-0 place-items-center sm:h-[5.25rem] sm:w-[5.25rem]">
      <div className="absolute inset-0 rounded-full border border-dashed border-primary/30" />
      <div className="absolute inset-1.5 rounded-full border border-primary/25" />
      <div className="absolute inset-0 rounded-full border border-transparent border-t-primary/70 animate-[spin_18s_linear_infinite]" />
      <div className="grid h-11 w-11 place-items-center rounded-2xl border border-primary/40 bg-primary/15 text-primary shadow-[inset_0_1px_0_hsl(var(--primary)/.3)] sm:h-14 sm:w-14 sm:rounded-[1.15rem]">
        <Trophy className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.45} />
      </div>
      <span className="absolute right-0.5 top-3 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/.8)] sm:right-1 sm:top-4" />
      <span className="absolute bottom-2 left-1 h-1.5 w-1.5 rounded-full bg-accent" />
    </div>
  );
}

function MaterialsMark() {
  return (
    <div aria-hidden="true" className="relative grid h-16 w-16 shrink-0 place-items-center sm:h-[5.25rem] sm:w-[5.25rem]">
      <div className="absolute inset-1 rotate-12 rounded-[1.35rem] border border-border/80" />
      <div className="absolute inset-2.5 -rotate-6 rounded-[1.15rem] border border-border/60 bg-muted/40" />
      <div className="relative grid h-11 w-11 place-items-center rounded-2xl border border-border/80 bg-card/80 text-muted-foreground shadow-sm sm:h-14 sm:w-14 sm:rounded-[1.15rem]">
        <BookOpenText className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.45} />
      </div>
    </div>
  );
}

export default function EntrySelectorPage() {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useAppTheme();
  const isDark = theme === "dark";

  return (
    <main className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-background px-4 pb-6 pt-4 text-foreground sm:px-6 sm:pb-8 sm:pt-6 md:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[34rem] w-[58rem] -translate-x-1/2 rounded-full bg-primary/[0.11] blur-[100px]" />
        <div className="absolute -bottom-56 -left-36 h-[34rem] w-[34rem] rounded-full bg-accent/[0.09] blur-[100px]" />
        <div className="absolute -bottom-64 -right-28 h-[34rem] w-[34rem] rounded-full bg-secondary/60 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(hsl(var(--foreground)/.045)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground)/.045)_1px,transparent_1px)] [background-size:52px_52px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-primary/35 bg-card/80 shadow-sm backdrop-blur-sm">
            <Logo size={34} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-black tracking-tight" data-testid="text-brand-name">{t("تحدي 90", "Tahaddi 90")}</div>
            <div className="mt-1 text-[10px] font-bold tracking-[0.18em] text-muted-foreground sm:text-xs">
              {t("منصة تحدي القدرات العامة", "GENERAL APTITUDE CHALLENGE")}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-border/80 bg-card/65 px-4 py-2 text-xs font-bold text-muted-foreground backdrop-blur-sm sm:flex" data-testid="status-platform">
            <CircleDot className="h-3.5 w-3.5 text-primary" />
            {t("اختر مسارك", "CHOOSE YOUR PATH")}
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="grid h-10 min-w-10 place-items-center rounded-xl border border-border bg-card/75 px-2 text-xs font-black text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35"
            aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            title={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            data-testid="button-entry-language"
          >
            {language === "ar" ? "EN" : "AR"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card/75 text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/35"
            aria-label={isDark ? t("التبديل إلى الوضع الفاتح", "Switch to light mode") : t("التبديل إلى الوضع الداكن", "Switch to dark mode")}
            title={isDark ? t("التبديل إلى الوضع الفاتح", "Switch to light mode") : t("التبديل إلى الوضع الداكن", "Switch to dark mode")}
            aria-pressed={isDark}
            data-testid="button-entry-theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center py-7 sm:py-10 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto mb-6 max-w-3xl text-center sm:mb-9 lg:mb-11"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1.5 text-xs font-extrabold text-foreground sm:mb-4 sm:text-sm" data-testid="text-selector-kicker">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {t("مستقبلك يبدأ من هنا", "YOUR NEXT CHAPTER STARTS HERE")}
          </div>
          <h1 className="font-display text-3xl font-black leading-[1.3] tracking-tight sm:text-5xl sm:leading-[1.25] lg:text-6xl" data-testid="text-selector-heading">
            {t("أي ساحة تناسب", "Choose your")} <span className="gold-text">{t("طموحك؟", "challenge.")}</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-muted-foreground sm:mt-4 sm:text-lg sm:leading-8" data-testid="text-selector-description">
            {t("تدرّب بذكاء، واختبر قدراتك، وابدأ رحلتك نحو الدرجة التي تطمح إليها.", "Practice with purpose, test your skills, and take the next step toward your goal.")}
          </p>
        </motion.div>

        <div className="grid gap-3.5 md:grid-cols-2 md:gap-5 lg:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative"
          >
            <Link
              href="/tahaddi"
              className="group relative flex min-h-[158px] items-center gap-3.5 overflow-hidden rounded-[1.45rem] border border-primary/55 bg-card/90 p-4 text-start shadow-[0_20px_55px_-38px_hsl(var(--primary)/.55)] outline-none transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/80 hover:shadow-[0_26px_65px_-38px_hsl(var(--primary)/.72)] focus-visible:ring-4 focus-visible:ring-primary/35 sm:min-h-[188px] sm:gap-5 sm:rounded-[1.8rem] sm:p-6 lg:min-h-[205px] lg:gap-6 lg:p-7"
              data-testid="link-entry-tahaddi"
              aria-label={t("ابدأ تحدي 90", "Enter Tahaddi 90")}
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,hsl(var(--primary)/.19),transparent_48%),linear-gradient(135deg,hsl(var(--card)/.2),transparent_70%)]" />
              <div aria-hidden="true" className="absolute -right-14 -top-20 h-56 w-56 rounded-full border border-primary/10 transition-transform duration-700 group-hover:scale-110" />
              <div className="relative shrink-0"><OrbitMark /></div>
              <div className="relative min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <div className="text-[10px] font-extrabold tracking-[0.15em] text-primary sm:text-xs">{t("الساحة الأولى", "ARENA 01")}</div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[9px] font-black text-foreground sm:px-3 sm:text-[10px]" data-testid="status-tahaddi-available">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {t("متاح الآن", "AVAILABLE NOW")}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-black leading-tight sm:text-3xl lg:text-[2.1rem]" data-testid="text-entry-tahaddi-title" dir={language === "ar" ? "rtl" : "ltr"}>{t("تحدي 90", "Tahaddi 90")}</h2>
                <p className="mt-1.5 max-w-md text-xs leading-5 text-muted-foreground sm:mt-2 sm:text-sm sm:leading-6">
                  {t("جولات ممتعة في الكمي واللفظي. نافس، تعلّم، واصعد إلى الصدارة.", "Fast-paced quantitative and verbal rounds. Compete, learn, and climb the leaderboard.")}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-extrabold text-primary sm:mt-3 sm:text-sm" data-testid="text-tahaddi-cta">
                  {t("ادخل التحدي", "Enter the challenge")}
                  <ChevronLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                </div>
              </div>
              <span aria-hidden="true" className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-primary/45 bg-primary text-primary-foreground shadow-sm transition-transform duration-300 group-hover:-translate-x-1 sm:h-11 sm:w-11">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative"
          >
            <article
              aria-disabled="true"
              aria-label={t("مواد التسعين، قريباً", "Ninety Materials, coming soon")}
              className="relative flex min-h-[145px] items-center gap-3.5 overflow-hidden rounded-[1.45rem] border border-border/80 bg-card/55 p-4 opacity-[0.88] sm:min-h-[188px] sm:gap-5 sm:rounded-[1.8rem] sm:p-6 lg:min-h-[205px] lg:gap-6 lg:p-7"
              data-testid="card-entry-materials"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_95%_0%,hsl(var(--secondary)/.48),transparent_52%)]" />
              <div className="relative shrink-0"><MaterialsMark /></div>
              <div className="relative min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <div className="text-[10px] font-extrabold tracking-[0.15em] text-muted-foreground sm:text-xs">{t("الساحة الثانية", "ARENA 02")}</div>
                  <span className="rounded-full border border-border bg-muted/65 px-2.5 py-1 text-[9px] font-black text-muted-foreground sm:px-3 sm:text-[10px]" data-testid="status-materials-coming-soon">
                    {t("قريباً", "COMING SOON")}
                  </span>
                </div>
                <h2 className="font-display text-xl font-black leading-tight text-foreground/80 sm:text-3xl lg:text-[2.1rem]" data-testid="text-entry-materials-title" dir={language === "ar" ? "rtl" : "ltr"}>{t("مواد التسعين", "Ninety Materials")}</h2>
                <p className="mt-1.5 max-w-md text-xs leading-5 text-muted-foreground sm:mt-2 sm:text-sm sm:leading-6">
                  {t("مصادر ومراجعات تساعدك على الاستعداد بثقة. نلتقي قريباً.", "A focused library of study materials to help you prepare with confidence. Coming soon.")}
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground sm:mt-3 sm:text-sm">
                  <span>{t("نعمل على تجهيزها", "In the works")}</span>
                  <ArrowUpLeft className="h-4 w-4 opacity-60" />
                </div>
              </div>
            </article>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mx-auto mt-6 flex items-center gap-2 text-center text-[11px] font-semibold text-muted-foreground sm:mt-8 sm:text-sm"
          data-testid="text-selector-footer"
        >
          <span className="h-px w-7 bg-border sm:w-12" />
          {t("خطوة واحدة تفصلك عن تحدٍّ جديد", "One step closer to your next challenge")}
          <span className="h-px w-7 bg-border sm:w-12" />
        </motion.div>
      </section>
    </main>
  );
}
