import type { ReactNode } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Lock, AlertTriangle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a3" />
          <stop offset=".6" stopColor="#f2b632" />
          <stop offset="1" stopColor="#9c6716" />
        </linearGradient>
      </defs>
      <path d="M32 3 L57 17.5 V46.5 L32 61 L7 46.5 V17.5 Z" fill="#1b0b30" stroke="url(#logo-g)" strokeWidth="3" />
      <image
        href="/tahaddi-emblem.png"
        x="16"
        y="16"
        width="32"
        height="32"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

export const TIER = {
  1: { label: "الذهبي", c1: "#ffe9a3", c2: "#f2b632", c3: "#9c6716" },
  2: { label: "الفضي", c1: "#f4f1fb", c2: "#b9b4c9", c3: "#6c6880" },
  3: { label: "البرونزي", c1: "#ffcfa3", c2: "#cd7f45", c3: "#7a4320" },
} as const;

export function Trophy({ tier = 1, size = 64 }: { tier?: 1 | 2 | 3; size?: number }) {
  const t = TIER[tier];
  const id = `tr-${tier}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.c1} />
          <stop offset=".55" stopColor={t.c2} />
          <stop offset="1" stopColor={t.c3} />
        </linearGradient>
      </defs>
      <path d="M18 8 H46 V22 C46 32 40 38 32 39 C24 38 18 32 18 22 Z" fill={`url(#${id})`} />
      <path d="M18 12 H9 V18 C9 25 14 29 20 29 M46 12 H55 V18 C55 25 50 29 44 29" fill="none" stroke={`url(#${id})`} strokeWidth="3.5" />
      <path d="M28 39 H36 V47 H28 Z M20 47 H44 L46 56 H18 Z" fill={`url(#${id})`} />
      <text x="32" y="27" textAnchor="middle" fontFamily="Cairo" fontWeight="900" fontSize="14" fill="#1b0b30">{tier}</text>
    </svg>
  );
}

export function PageHeader({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: ReactNode }) {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
    >
      <div>
        {kicker && <div className="mb-2 text-xs font-bold tracking-[0.2em] text-primary">{t(kicker)}</div>}
        <h1 className="font-display text-3xl font-black leading-tight md:text-5xl">{t(title)}</h1>
        {sub && <p className="mt-2 max-w-xl text-muted-foreground">{t(sub)}</p>}
      </div>
      {children}
    </motion.div>
  );
}

export function StatTile({ label, value, icon, testId, accent }: { label: string; value: ReactNode; icon?: ReactNode; testId?: string; accent?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className={cn("panel relative overflow-hidden p-4 md:p-5", accent && "panel-gold")}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {icon}
        {t(label)}
      </div>
      <div className={cn("num mt-2 text-2xl font-black md:text-3xl", accent && "gold-text")} data-testid={testId}>
        {value}
      </div>
    </div>
  );
}

export function Skel({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-muted", className)} />;
}

export function ErrorState({ title = "انقطع البث للحظة", message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-destructive/15 text-destructive">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h3 className="font-display text-xl font-extrabold">{t(title)}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{t(message ?? "لم نتمكن من تحميل البيانات. تأكد من اتصالك ثم أعد المحاولة.")}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost-stage mt-2 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold" data-testid="button-retry">
          <RotateCcw className="h-4 w-4" /> {t("إعادة المحاولة")}
        </button>
      )}
    </div>
  );
}

export function AuthPrompt({ message }: { message: string }) {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-lg">
      <div className="panel panel-gold relative overflow-hidden px-6 py-14 text-center">
        <div className="bulbs bulb-chase absolute inset-x-0 top-0 h-3 opacity-60" />
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-primary/15 text-primary">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="font-display text-2xl font-black md:text-3xl">{t("المسرح للمتسابقين فقط")}</h2>
        <p className="mx-auto mt-3 max-w-sm text-muted-foreground">{t(message)}</p>
        <Link href="/auth" className="btn-gold mt-7 inline-flex rounded-xl px-7 py-3 font-display text-lg font-extrabold" data-testid="link-auth-prompt">
          {t("سجّل دخولك وانضم للتحدي")}
        </Link>
      </div>
    </div>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-secondary/55 px-2.5 py-1 text-xs font-bold text-foreground", className)}>{children}</span>;
}
