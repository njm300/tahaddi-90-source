import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldAlert, Plus, Pencil, Trash2, Search, Loader2, RotateCcw, Check, BookOpen, Users, Swords } from "lucide-react";
import {
  useAdminListQuestions, getAdminListQuestionsQueryKey, useAdminCreateQuestion, useAdminUpdateQuestion, useAdminDeleteQuestion,
  useAdminListPlayers, getAdminListPlayersQueryKey, useAdminUpdatePlayer, useAdminDeletePlayer,
  useAdminListCompetitions, getAdminListCompetitionsQueryKey, getGetPlatformOverviewQueryKey,
  type AdminQuestion, type AdminListQuestionsParams, type AdminListPlayersParams, type AdminPlayerItem, type QuestionInput,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AuthPrompt, PageHeader, Skel, ErrorState, Chip } from "@/components/stage";
import { PlayerAvatar } from "@/components/avatars";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { categoryLabel, difficultyLabel, optionLetter, statusLabel, errMsg, fmt, fmtDate, pct } from "@/lib/labels";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

function useDebounced(v: string, ms = 350) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

const TABS = [
  { k: "questions", label: "بنك الأسئلة", icon: BookOpen },
  { k: "players", label: "المتسابقون", icon: Users },
  { k: "competitions", label: "نتائج المنافسات", icon: Swords },
] as const;

export default function AdminPage() {
  const { player, isLoading } = useAuth();
  const { t } = useLanguage();
  const [tab, setTab] = useState<(typeof TABS)[number]["k"]>("questions");
  if (isLoading) return <Skel className="h-96" />;
  if (!player) return <AuthPrompt message={t("سجّل دخولك بحساب مشرف للوصول إلى لوحة الإدارة.")} />;
  if (player.role !== "admin")
    return (
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-destructive/15 text-destructive"><ShieldAlert className="h-8 w-8" /></div>
        <h1 className="font-display text-2xl font-black">{t("غرفة التحكم مغلقة")}</h1>
        <p className="mt-2 text-muted-foreground">{t("هذه المنطقة مخصّصة لفريق إدارة المنصة فقط. عُد إلى المسرح واستمتع بالتحدي.")}</p>
      </div>
    );

  return (
    <div>
      <PageHeader kicker="غرفة التحكم" title="لوحة الإدارة" sub="أدِر بنك الأسئلة والمتسابقين وراجع نتائج المنافسات." />
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl bg-muted p-1.5">
        {TABS.map((tabItem) => (
          <button key={tabItem.k} onClick={() => setTab(tabItem.k)} className={cn("flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 font-bold", tab === tabItem.k ? "btn-gold" : "text-muted-foreground hover:text-foreground")} data-testid={`button-tab-${tabItem.k}`}>
            <tabItem.icon className="h-4 w-4" /> {t(tabItem.label)}
          </button>
        ))}
      </div>
      {tab === "questions" && <QuestionsManager />}
      {tab === "players" && <PlayersManager meId={player.id} />}
      {tab === "competitions" && <CompetitionsViewer />}
    </div>
  );
}

const sel = "input-stage px-3 py-2.5 text-sm";

function QuestionsManager() {
  const { language, t } = useLanguage();
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
  const ds = useDebounced(search);
  const params: AdminListQuestionsParams = {};
  if (category) params.category = category;
  if (difficulty) params.difficulty = difficulty;
  if (ds) params.search = ds;
  const list = useAdminListQuestions(params, { query: { queryKey: getAdminListQuestionsQueryKey(params) } });
  const [editing, setEditing] = useState<AdminQuestion | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminQuestion | null>(null);
  const del = useAdminDeleteQuestion();
  const qc = useQueryClient();
  const { toast } = useToast();
  const refresh = () => {
    qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/admin/questions") });
    qc.invalidateQueries({ queryKey: getGetPlatformOverviewQueryKey() });
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ابحث في نص السؤال...")} className="input-stage w-full py-2.5 ps-10 pe-3" data-testid="input-search-questions" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={sel} data-testid="select-filter-category">
          <option value="">{t("كل الأقسام")}</option><option value="quantitative">{categoryLabel("quantitative", language)}</option><option value="verbal">{categoryLabel("verbal", language)}</option><option value="english_quantitative">{categoryLabel("english_quantitative", language)}</option><option value="english_verbal">{categoryLabel("english_verbal", language)}</option><option value="achievement_physics">{categoryLabel("achievement_physics", language)}</option><option value="achievement_chemistry">{categoryLabel("achievement_chemistry", language)}</option><option value="achievement_biology">{categoryLabel("achievement_biology", language)}</option>
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={sel} data-testid="select-filter-difficulty">
          <option value="">{t("كل المستويات")}</option><option value="easy">{difficultyLabel("easy", language)}</option><option value="medium">{difficultyLabel("medium", language)}</option><option value="hard">{difficultyLabel("hard", language)}</option>
        </select>
        <button onClick={() => setEditing("new")} className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-bold" data-testid="button-new-question">
          <Plus className="h-4 w-4" /> {t("سؤال جديد")}
        </button>
      </div>
      {list.isLoading ? (
        <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-24" />)}</div>
      ) : list.isError ? (
        <ErrorState onRetry={() => list.refetch()} />
      ) : (list.data ?? []).length === 0 ? (
        <div className="panel py-14 text-center"><BookOpen className="mx-auto h-10 w-10 text-muted-foreground/50" /><div className="mt-2 font-bold">{t("لا توجد أسئلة مطابقة")}</div></div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground"><span className="num">{list.data!.length}</span> {t("سؤال")}</div>
          {list.data!.map((q) => (
            <div key={q.id} className="panel flex flex-col gap-3 p-4 md:flex-row md:items-start" data-testid={`card-question-${q.id}`}>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <Chip className={q.category === "quantitative" ? "text-primary" : "text-[hsl(12_66%_38%)]"}>{categoryLabel(q.category, language)}</Chip>
                  <Chip>{difficultyLabel(q.difficulty, language)}</Chip>
                  <Chip>{q.subcategory}</Chip>
                  <Chip><span className="num">{q.timeLimitSeconds}</span> {t("ث")}</Chip>
                </div>
                <div className="font-bold leading-relaxed" dir={q.category.startsWith("english_") ? "ltr" : "rtl"}>{q.prompt}</div>
                <div className="mt-2 text-sm text-muted-foreground">{t("الإجابة")}: <span className="font-bold text-emerald-300" dir={q.category.startsWith("english_") ? "ltr" : "rtl"}>{optionLetter(q.correctOptionIndex, language)}) {q.options[q.correctOptionIndex]}</span></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(q)} className="btn-ghost-stage grid h-9 w-9 place-items-center rounded-xl" aria-label={t("تعديل")} data-testid={`button-edit-question-${q.id}`}><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setDeleting(q)} className="btn-ghost-stage grid h-9 w-9 place-items-center rounded-xl text-destructive" aria-label={t("حذف")} data-testid={`button-delete-question-${q.id}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent dir={language === "ar" ? "rtl" : "ltr"} className="max-h-[90dvh] max-w-2xl overflow-y-auto border-border bg-card">
          <DialogHeader><DialogTitle className="font-display text-xl font-black">{t(editing === "new" ? "إضافة سؤال جديد" : "تعديل السؤال")}</DialogTitle></DialogHeader>
          {editing && <QuestionForm key={editing === "new" ? "new" : editing.id} q={editing === "new" ? null : editing} onDone={() => { setEditing(null); refresh(); }} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"} className="border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">{t("حذف هذا السؤال؟")}</AlertDialogTitle>
            <AlertDialogDescription>{t("سيُحذف السؤال نهائياً من بنك الأسئلة ولن يظهر في الجولات القادمة.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel data-testid="button-cancel-delete">{t("إلغاء")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
              onClick={() => deleting && del.mutate({ id: deleting.id }, { onSuccess: () => { toast({ title: t("تم حذف السؤال") }); refresh(); }, onError: (e) => toast({ title: t("تعذر الحذف"), description: errMsg(e, undefined, language), variant: "destructive" }) })}
            >
              {t("حذف نهائي")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function QuestionForm({ q, onDone }: { q: AdminQuestion | null; onDone: () => void }) {
  const { language, t } = useLanguage();
  const [f, setF] = useState<QuestionInput>({
    category: q?.category ?? "quantitative",
    subcategory: q?.subcategory ?? "",
    difficulty: q?.difficulty ?? "medium",
    prompt: q?.prompt ?? "",
    options: q?.options ? [...q.options] : ["", "", "", ""],
    correctOptionIndex: q?.correctOptionIndex ?? 0,
    explanation: q?.explanation ?? "",
    timeLimitSeconds: q?.timeLimitSeconds ?? 60,
  });
  const [err, setErr] = useState<string | null>(null);
  const create = useAdminCreateQuestion();
  const update = useAdminUpdateQuestion();
  const { toast } = useToast();
  const pending = create.isPending || update.isPending;
  const set = <K extends keyof QuestionInput>(k: K, v: QuestionInput[K]) => setF((s) => ({ ...s, [k]: v }));

  const save = () => {
    setErr(null);
    if (f.subcategory.trim().length < 2) return setErr(t("أدخل التصنيف الفرعي (حرفان على الأقل)"));
    if (f.prompt.trim().length < 5) return setErr(t("نص السؤال قصير جداً"));
    if (f.options.some((o) => !o.trim())) return setErr(t("أكمل جميع الخيارات الأربعة"));
    if (f.explanation.trim().length < 5) return setErr(t("أضف شرحاً واضحاً للإجابة"));
    const seconds = Number(f.timeLimitSeconds);
    if (!(seconds >= 15 && seconds <= 180)) return setErr(t("زمن السؤال بين ١٥ و١٨٠ ثانية"));
    const data = { ...f, timeLimitSeconds: seconds, options: f.options.map((o) => o.trim()) };
    const opts = {
      onSuccess: () => { toast({ title: t(q ? "تم تحديث السؤال" : "تمت إضافة السؤال") }); onDone(); },
      onError: (e: unknown) => setErr(errMsg(e, t("تعذر الحفظ"), language)),
    };
    if (q) update.mutate({ id: q.id, data }, opts);
    else create.mutate({ data }, opts);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <select value={f.category} onChange={(e) => set("category", e.target.value as QuestionInput["category"])} className={sel} data-testid="select-question-category">
          <option value="quantitative">{categoryLabel("quantitative", language)}</option><option value="verbal">{categoryLabel("verbal", language)}</option><option value="english_quantitative">{categoryLabel("english_quantitative", language)}</option><option value="english_verbal">{categoryLabel("english_verbal", language)}</option><option value="achievement_physics">{categoryLabel("achievement_physics", language)}</option><option value="achievement_chemistry">{categoryLabel("achievement_chemistry", language)}</option><option value="achievement_biology">{categoryLabel("achievement_biology", language)}</option>
        </select>
        <select value={f.difficulty} onChange={(e) => set("difficulty", e.target.value as QuestionInput["difficulty"])} className={sel} data-testid="select-question-difficulty">
          <option value="easy">{difficultyLabel("easy", language)}</option><option value="medium">{difficultyLabel("medium", language)}</option><option value="hard">{difficultyLabel("hard", language)}</option>
        </select>
        <input value={f.subcategory} onChange={(e) => set("subcategory", e.target.value)} placeholder={t("التصنيف الفرعي: جبر، تناظر...", "Subcategory: algebra, analogy...")} dir={f.category.startsWith("english_") ? "ltr" : "rtl"} className={sel} data-testid="input-question-subcategory" />
        <input type="number" min={15} max={180} value={f.timeLimitSeconds} onChange={(e) => set("timeLimitSeconds", Number(e.target.value))} placeholder={t("الزمن بالثواني")} className={sel} data-testid="input-question-time" />
      </div>
      <textarea value={f.prompt} onChange={(e) => set("prompt", e.target.value)} rows={3} placeholder={t("نص السؤال")} dir={f.category.startsWith("english_") ? "ltr" : "rtl"} className="input-stage w-full px-4 py-3" data-testid="input-question-prompt" />
      <div className="space-y-2">
        <div className="text-sm font-bold">{t("الخيارات (اضغط الحرف لتحديد الإجابة الصحيحة)")}</div>
        {f.options.map((o, i) => (
          <div key={i} className="flex items-center gap-2">
            <button type="button" onClick={() => set("correctOptionIndex", i)} className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display font-black", f.correctOptionIndex === i ? "bg-emerald-300 text-[hsl(165_55%_14%)]" : "bg-muted text-muted-foreground")} data-testid={`button-correct-${i}`}>
              {f.correctOptionIndex === i ? <Check className="h-5 w-5" /> : optionLetter(i, language)}
            </button>
            <input value={o} onChange={(e) => set("options", f.options.map((x, j) => (j === i ? e.target.value : x)))} placeholder={`${t("الخيار")} ${optionLetter(i, language)}`} dir={f.category.startsWith("english_") ? "ltr" : "rtl"} className="input-stage flex-1 px-4 py-2.5" data-testid={`input-option-${i}`} />
          </div>
        ))}
      </div>
      <textarea value={f.explanation} onChange={(e) => set("explanation", e.target.value)} rows={3} placeholder={t("شرح الإجابة الذي يظهر للمتسابق")} dir={f.category.startsWith("english_") ? "ltr" : "rtl"} className="input-stage w-full px-4 py-3" data-testid="input-question-explanation" />
      {err && <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{err}</div>}
      <button onClick={save} disabled={pending} className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-display font-black disabled:opacity-60" data-testid="button-save-question">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} {t(q ? "حفظ التعديلات" : "إضافة إلى البنك")}
      </button>
    </div>
  );
}

function PlayersManager({ meId }: { meId: number }) {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const ds = useDebounced(search);
  const params: AdminListPlayersParams = ds ? { search: ds } : {};
  const list = useAdminListPlayers(params, { query: { queryKey: getAdminListPlayersQueryKey(params) } });
  const update = useAdminUpdatePlayer();
  const del = useAdminDeletePlayer();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState<{ kind: "delete" | "reset"; p: AdminPlayerItem } | null>(null);
  const refresh = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("/api/admin/players") || String(q.queryKey[0]).startsWith("/api/leaderboard") });
  const onErr = (e: unknown) => toast({ title: t("تعذر تنفيذ العملية"), description: errMsg(e, undefined, language), variant: "destructive" });

  return (
    <div>
      <div className="relative mb-4 max-w-md">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ابحث بالاسم أو اسم المستخدم...")} className="input-stage w-full py-2.5 ps-10 pe-3" data-testid="input-search-players" />
      </div>
      {list.isLoading ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skel key={i} className="h-16" />)}</div>
      ) : list.isError ? (
        <ErrorState onRetry={() => list.refetch()} />
      ) : (list.data ?? []).length === 0 ? (
        <div className="panel py-14 text-center"><Users className="mx-auto h-10 w-10 text-muted-foreground/50" /><div className="mt-2 font-bold">{t("لا يوجد متسابقون مطابقون")}</div></div>
      ) : (
        <div className="panel overflow-hidden">
          {list.data!.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-border/70 p-4" data-testid={`row-player-${p.id}`}>
              <PlayerAvatar avatar={p.avatar} size={40} />
              <div className="min-w-[160px] flex-1">
                {editId === p.id ? (
                  <div className="flex gap-2">
                    <input value={name} onChange={(e) => setName(e.target.value)} className="input-stage px-3 py-1.5 text-sm" data-testid={`input-player-name-${p.id}`} />
                    <button onClick={() => update.mutate({ id: p.id, data: { displayName: name.trim() } }, { onSuccess: () => { setEditId(null); refresh(); toast({ title: t("تم تحديث الاسم") }); }, onError: onErr })} className="btn-gold rounded-lg px-3 text-sm font-bold" data-testid={`button-save-player-${p.id}`}>{t("حفظ")}</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 font-bold"><span dir="auto">{p.displayName}</span> {p.role === "admin" && <Chip className="py-0 text-primary">{t("مشرف")}</Chip>}</div>
                )}
                <div className="text-xs text-muted-foreground">{t("انضم")} {fmtDate(p.createdAt, language)}</div>
              </div>
              <div className="flex gap-4 text-center text-xs">
                <div><div className="num font-black text-primary">{fmt(p.totalPoints)}</div><div className="text-muted-foreground">{t("نقطة")}</div></div>
                <div><div className="num font-bold">{p.wins}</div><div className="text-muted-foreground">{t("فوز")}</div></div>
                <div><div className="num font-bold">{p.gamesPlayed}</div><div className="text-muted-foreground">{t("جولة")}</div></div>
                <div><div className="num font-bold">{pct(p.accuracy)}</div><div className="text-muted-foreground">{t("دقة")}</div></div>
              </div>
              <div className="flex gap-1.5">
                <select
                  value={p.role}
                  disabled={p.id === meId}
                  onChange={(e) => update.mutate({ id: p.id, data: { role: e.target.value as "player" | "admin" } }, { onSuccess: () => { refresh(); toast({ title: t("تم تحديث الصلاحية") }); }, onError: onErr })}
                  className="input-stage px-2 py-1.5 text-xs disabled:opacity-50"
                  data-testid={`select-role-${p.id}`}
                >
                  <option value="player">{t("متسابق")}</option><option value="admin">{t("مشرف")}</option>
                </select>
                <button onClick={() => { setEditId(p.id); setName(p.displayName); }} className="btn-ghost-stage grid h-8 w-8 place-items-center rounded-lg" aria-label={t("تعديل الاسم")} data-testid={`button-edit-player-${p.id}`}><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => setConfirm({ kind: "reset", p })} className="btn-ghost-stage grid h-8 w-8 place-items-center rounded-lg" aria-label={t("تصفير الإحصاءات")} data-testid={`button-reset-player-${p.id}`}><RotateCcw className="h-3.5 w-3.5" /></button>
                <button onClick={() => setConfirm({ kind: "delete", p })} disabled={p.id === meId} className="btn-ghost-stage grid h-8 w-8 place-items-center rounded-lg text-destructive disabled:opacity-40" aria-label={t("حذف")} data-testid={`button-delete-player-${p.id}`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent dir={language === "ar" ? "rtl" : "ltr"} className="border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">{confirm?.kind === "delete" ? `${t("حذف")} ${confirm.p.displayName}?` : `${t("تصفير إحصاءات")} ${confirm?.p.displayName}?`}</AlertDialogTitle>
            <AlertDialogDescription>{t(confirm?.kind === "delete" ? "سيُحذف الحساب وجميع نتائجه نهائياً." : "ستعود النقاط والانتصارات والجولات إلى الصفر.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>{t("إلغاء")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-player-action"
              onClick={() => {
                if (!confirm) return;
                 if (confirm.kind === "delete") del.mutate({ id: confirm.p.id }, { onSuccess: () => { refresh(); toast({ title: t("تم حذف المتسابق") }); }, onError: onErr });
                 else update.mutate({ id: confirm.p.id, data: { resetStats: true } }, { onSuccess: () => { refresh(); toast({ title: t("تم تصفير الإحصاءات") }); }, onError: onErr });
              }}
            >
              {t("تأكيد")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function CompetitionsViewer() {
  const { language, t } = useLanguage();
  const list = useAdminListCompetitions({ query: { queryKey: getAdminListCompetitionsQueryKey(), refetchInterval: 10000 } });
  if (list.isLoading) return <div className="space-y-2">{[0, 1, 2].map((i) => <Skel key={i} className="h-16" />)}</div>;
  if (list.isError) return <ErrorState onRetry={() => list.refetch()} />;
  const items = list.data ?? [];
  if (items.length === 0) return <div className="panel py-14 text-center"><Swords className="mx-auto h-10 w-10 text-muted-foreground/50" /><div className="mt-2 font-bold">{t("لم تُقم أي منافسة بعد")}</div></div>;
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            {["الرمز", "المضيف", "القسم", "المستوى", "الحالة", "اللاعبون", "الفائز", "أعلى نتيجة", "التاريخ"].map((h) => <th key={h} className="px-4 py-3 text-start font-bold">{t(h)}</th>)}
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id} className="border-b border-border/70" data-testid={`row-competition-${c.id}`}>
              <td className="num px-4 py-3 font-black tracking-widest text-primary" dir="ltr">{c.code}</td>
              <td className="px-4 py-3 font-bold">{c.hostName}</td>
              <td className="px-4 py-3">{categoryLabel(c.category, language)}</td>
              <td className="px-4 py-3">{difficultyLabel(c.difficulty, language)}</td>
              <td className="px-4 py-3"><Chip>{statusLabel(c.status, language)}</Chip></td>
              <td className="num px-4 py-3">{c.participantCount}</td>
              <td className="px-4 py-3">{c.winnerName ?? "—"}</td>
              <td className="num px-4 py-3 font-bold">{fmt(c.topScore)}</td>
              <td className="px-4 py-3 text-muted-foreground">{fmtDate(c.createdAt, language)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
