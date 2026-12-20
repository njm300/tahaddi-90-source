import { useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Loader2, ArrowRight } from "lucide-react";
import { useRegisterPlayer, useLoginPlayer, getGetCurrentPlayerQueryKey, type AuthSession } from "@workspace/api-client-react";
import { Logo } from "@/components/stage";
import { AvatarPicker } from "@/components/avatars";
import { errMsg } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";

export default function AuthPage() {
  const [adminMode, setAdminMode] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("crown");
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { language, t } = useLanguage();
  const register = useRegisterPlayer();
  const login = useLoginPlayer();
  const pending = register.isPending || login.isPending;

  const done = (s: AuthSession) => {
    qc.setQueryData(getGetCurrentPlayerQueryKey(), s);
    qc.invalidateQueries();
    sfx.correct();
    toast({ title: `${t("أهلاً")} ${s.player?.displayName ?? ""}`, description: t("الأضواء عليك الآن، حظاً موفقاً.") });
    setLocation("/tahaddi");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!adminMode) {
      if (displayName.trim().length < 2) {
        return setError(t("الاسم المستعار يجب أن يكون حرفين على الأقل"));
      }
      register.mutate(
        { data: { displayName: displayName.trim(), avatar } },
        { onSuccess: done, onError: (er) => { sfx.wrong(); setError(errMsg(er, t("تعذر الدخول بالاسم المستعار"), language)); } },
      );
    } else {
      if (!username.trim() || !password) {
        return setError(t("أدخل اسم المستخدم وكلمة المرور للمشرف"));
      }
      login.mutate(
        { data: { username: username.trim(), password } },
        { onSuccess: done, onError: (er) => { sfx.wrong(); setError(errMsg(er, t("بيانات المشرف غير صحيحة"), language)); } },
      );
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
        <div className="float-y mb-6 w-fit"><Logo size={110} /></div>
        <h1 className="font-display text-5xl font-black leading-tight">
          {t("خلف الكواليس")}<br />{t("يبدأ")} <span className="gold-text">{t("الأبطال")}</span>
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">
          {t("اكتب اسمك المستعار، اختر شعارك، واصعد إلى المسرح فوراً. يُحفظ تقدمك ونقاطك تلقائياً وتستطيع العودة بنفس الاسم في أي وقت.")}
        </p>
        <div className="mt-8 grid max-w-sm grid-cols-3 gap-3 text-center">
          {[[language === "ar" ? "٤" : "4", "خيارات لكل سؤال"], [language === "ar" ? "٩٠" : "90", "ثانية للحسم"], [language === "ar" ? "١" : "1", "بطل واحد"]].map(([n, l]) => (
            <div key={l} className="panel p-3">
              <div className="font-display text-2xl font-black text-primary">{n}</div>
              <div className="text-[11px] text-muted-foreground">{t(l)}</div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel panel-gold relative overflow-hidden p-6 md:p-8">
        <div className="bulbs bulb-chase absolute inset-x-0 top-0 h-2.5 opacity-50" />

        {!adminMode ? (
          <>
            <div className="mb-6">
              <h2 className="font-display text-2xl font-black">{t("دخول المتسابق")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("أدخل اسمك المستعار للبدء فوراً أو لاستكمال نقاطك السابقة.")}
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">{t("الاسم المستعار")}</span>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t("مثال: تركي السبيعي أو صقر القدرات", "Example: Alex or Aptitude Ace")}
                  className="input-stage w-full px-4 py-3.5 text-base"
                  dir="auto"
                  autoFocus
                  data-testid="input-display-name"
                />
              </label>

              <div>
                <span className="mb-2 block text-sm font-bold">{t("اختر شعارك")}</span>
                <AvatarPicker value={avatar} onChange={(k) => { sfx.click(); setAvatar(k); }} />
              </div>

              {error && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive" data-testid="text-auth-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={pending}
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display text-lg font-black disabled:opacity-60"
                data-testid="button-submit-auth"
              >
                {pending && <Loader2 className="h-5 w-5 animate-spin" />}
                {t("ادخل إلى المسرح")}
              </button>
            </form>

            <div className="mt-6 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => { sfx.click(); setAdminMode(true); setError(null); }}
                className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
                data-testid="button-admin-mode"
              >
                <ShieldCheck className="h-4 w-4 text-primary" /> {t("دخول المشرف (لوحة الإدارة)")}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-black">{t("دخول المشرف")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("مخصص لإدارة بنك الأسئلة واللاعبين والمنافسات.")}</p>
              </div>
              <button
                type="button"
                onClick={() => { sfx.click(); setAdminMode(false); setError(null); }}
                className="btn-ghost-stage inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
                data-testid="button-back-player-mode"
              >
                <ArrowRight className={`h-3.5 w-3.5 ${language === "en" ? "rotate-180" : ""}`} /> {t("رجوع")}
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <label className="block">
                  <span className="mb-1.5 block text-sm font-bold">{t("اسم المستخدم")}</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  dir="ltr"
                  className="input-stage w-full px-4 py-3 text-start"
                  autoComplete="username"
                  data-testid="input-username"
                />
              </label>
              <label className="block">
                  <span className="mb-1.5 block text-sm font-bold">{t("كلمة المرور")}</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  dir="ltr"
                  className="input-stage w-full px-4 py-3 text-start"
                  autoComplete="current-password"
                  data-testid="input-password"
                />
              </label>
              {error && (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive" data-testid="text-auth-error">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={pending}
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display text-lg font-black disabled:opacity-60"
                data-testid="button-submit-auth"
              >
                {pending && <Loader2 className="h-5 w-5 animate-spin" />}
                {t("دخول لوحة الإدارة")}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
