import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Home, Gamepad2, Swords, Trophy as TrophyIcon, ShieldCheck, LogOut, LogIn, Sparkles, Moon, Sun } from "lucide-react";
import { useLogoutPlayer, getGetCurrentPlayerQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { sfx } from "@/lib/sound";
import { Logo } from "@/components/stage";
import { PlayerAvatar } from "@/components/avatars";
import { AudioControls } from "@/components/audio-controls";
import { fmt } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useAppTheme } from "@/lib/theme";

const NAV = [
  { href: "/tahaddi", label: "الساحة", icon: Home },
  { href: "/play", label: "لعب فردي", icon: Gamepad2 },
  { href: "/compete", label: "المنافسات", icon: Swords },
  { href: "/leaderboard", label: "المتصدرون", icon: TrophyIcon },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { player } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useAppTheme();
  const isDark = theme === "dark";
  const qc = useQueryClient();
  const logout = useLogoutPlayer();
  const nav = player?.role === "admin" ? [...NAV, { href: "/admin", label: "الإدارة", icon: ShieldCheck }] : NAV;
  const active = (h: string) => location === h || location.startsWith(`${h}/`);

  const doLogout = () => {
    logout.mutate(undefined, {
      onSettled: () => {
        qc.setQueryData(getGetCurrentPlayerQueryKey(), { player: null });
        qc.invalidateQueries();
        setLocation("/tahaddi");
      },
    });
  };

  return (
    <div className="stage-bg grain min-h-[100dvh] text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6">
          <Link href="/tahaddi" className="flex items-center gap-2.5" data-testid="link-logo">
            <Logo size={38} />
            <div className="leading-none">
              <div className="font-display text-lg font-black">{t("تحدي", "Tahaddi")} <span className="gold-text">90</span></div>
              <div className="hidden text-[10px] text-muted-foreground sm:block">{t("بطولة القدرات العامة")}</div>
            </div>
          </Link>
          <nav className="mx-auto hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => sfx.click()}
                data-testid={`link-nav-${n.href.replace("/", "") || "home"}`}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-sm font-bold transition-colors",
                  active(n.href) ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(n.label)}
                {active(n.href) && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-primary" />}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2 md:ms-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="btn-ghost-stage h-9 min-w-9 rounded-xl px-2 text-xs font-black"
              aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
              title={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
              data-testid="button-toggle-language"
            >
              {language === "ar" ? "EN" : "AR"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-ghost-stage grid h-9 w-9 place-items-center rounded-xl"
              aria-label={isDark ? t("التبديل إلى الوضع الفاتح", "Switch to light mode") : t("التبديل إلى الوضع الداكن", "Switch to dark mode")}
              title={isDark ? t("التبديل إلى الوضع الفاتح", "Switch to light mode") : t("التبديل إلى الوضع الداكن", "Switch to dark mode")}
              aria-pressed={isDark}
              data-testid="button-toggle-theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <AudioControls />
            {player ? (
              <>
                <Link href="/profile" className="btn-ghost-stage flex items-center gap-2 rounded-xl py-1 pe-3 ps-1" data-testid="link-profile">
                  <PlayerAvatar avatar={player.avatar} size={28} className="rounded-lg" />
                  <span className="hidden max-w-[110px] truncate text-sm font-bold sm:inline">{player.displayName}</span>
                  <span className="num text-xs font-bold text-primary">{fmt(player.totalPoints)}</span>
                </Link>
                  <button onClick={doLogout} className="btn-ghost-stage grid h-9 w-9 place-items-center rounded-xl" aria-label={t("تسجيل الخروج")} data-testid="button-logout">
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link href="/auth" className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold" data-testid="link-login">
                <LogIn className="h-4 w-4" /> {t("دخول")}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="app-main mx-auto max-w-7xl px-3 pt-6 sm:px-4 sm:pt-8 md:px-6">{children}</main>

      <footer className="app-footer mx-auto max-w-7xl px-3 pt-4 sm:px-4 md:px-6">
        <div className="relative mx-auto max-w-lg overflow-hidden rounded-[1.4rem] border border-primary/35 bg-card px-4 py-5 text-center shadow-[0_16px_45px_-28px_hsl(43_92%_58%/.45)] sm:px-6">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/80 to-transparent" />
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-primary/50" />
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <div className="text-xs font-extrabold tracking-wide text-muted-foreground">{t("صنع بواسطة")}</div>
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-primary/50" />
          </div>
          <div className="mt-3 inline-flex rounded-full border border-primary/35 bg-primary/[0.09] px-5 py-1.5 font-display text-base font-black text-primary shadow-[0_0_22px_hsl(43_92%_58%/.1)]">
            {t("تركي السبيعي", "Turki Al-Subaie")}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-[11px] font-semibold text-foreground/75 sm:gap-x-5 sm:text-xs">
            <span className="whitespace-nowrap">{t("عمر العرنوس", "Omar Al-Arnous")}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-primary/65" aria-hidden="true" />
            <span className="whitespace-nowrap">{t("وليد الشمراني", "Waleed Al-Shamrani")}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-primary/65" aria-hidden="true" />
            <span className="whitespace-nowrap">{t("زياد الغامدي", "Ziyad Al-Ghamdi")}</span>
          </div>
        </div>
      </footer>

      <nav className="mobile-bottom-nav fixed inset-x-3 z-40 flex justify-around rounded-2xl border border-border bg-card/95 p-1.5 shadow-[0_-12px_28px_hsl(221_43%_19%/.14)] backdrop-blur-xl md:hidden">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            data-testid={`link-mobile-${n.href.replace("/", "") || "home"}`}
            className={cn("flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-bold leading-tight", active(n.href) ? "bg-primary/15 text-primary" : "text-muted-foreground")}
          >
            <n.icon className="h-5 w-5" />
            {t(n.label)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
