import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, KeyRound, Users, Radio, ArrowLeft } from "lucide-react";
import { useCreateRoom, useJoinRoom, useListActiveRooms, getListActiveRoomsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AuthPrompt, PageHeader, Skel, ErrorState, Chip } from "@/components/stage";
import { SetupFields, type Cat, type Diff } from "@/components/game-setup";
import { categoryLabel, difficultyLabel, statusLabel, errMsg, fmtDate } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

export default function CompetePage() {
  const { player, isLoading } = useAuth();
  const { language, t } = useLanguage();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [category, setCategory] = useState<Cat>("mixed_arabic");
  const [difficulty, setDifficulty] = useState<Diff>("mixed");
  const [count, setCount] = useState(10);
  const [code, setCode] = useState("");
  const create = useCreateRoom();
  const join = useJoinRoom();
  const rooms = useListActiveRooms({ query: { queryKey: getListActiveRoomsQueryKey(), refetchInterval: 5000, enabled: !!player } });

  if (isLoading) return <Skel className="mx-auto h-96 max-w-3xl" />;
  if (!player) return <AuthPrompt message={t("المنافسات المباشرة تحتاج حساباً حتى يعرف خصومك من يتحداهم.")} />;

  const onCreate = () => {
    sfx.click();
    create.mutate(
      { data: { category, difficulty, questionCount: count } },
      {
        onSuccess: (r) => { qc.invalidateQueries({ queryKey: getListActiveRoomsQueryKey() }); setLocation(`/compete/${r.code}`); },
        onError: (e) => toast({ title: t("تعذر إنشاء الغرفة"), description: errMsg(e, undefined, language), variant: "destructive" }),
      },
    );
  };
  const doJoin = (c: string) => {
    join.mutate(
      { data: { code: c } },
      {
        onSuccess: (r) => { sfx.correct(); setLocation(`/compete/${r.code}`); },
        onError: (e) => { sfx.wrong(); toast({ title: t("تعذر الانضمام"), description: errMsg(e, t("تأكد من رمز الدعوة"), language), variant: "destructive" }); },
      },
    );
  };
  const onJoin = (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c.length < 4) { toast({ title: t("رمز الدعوة قصير"), description: t("أدخل الرمز المكوّن من ٦ خانات"), variant: "destructive" }); return; }
    doJoin(c);
  };

  const list = rooms.data ?? [];

  return (
    <div>
      <PageHeader kicker="المنافسات المباشرة" title="ساحة النزال" sub="أنشئ غرفة خاصة وأرسل الرمز لأصدقائك، أو ادخل برمز دعوة. الأسئلة واحدة للجميع، والأسرع يتصدّر." />
      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel panel-gold p-5 md:p-7 lg:col-span-3">
          <h2 className="mb-6 flex items-center gap-2 font-display text-xl font-black"><Plus className="h-5 w-5 text-primary" /> {t("غرفة جديدة")}</h2>
          <SetupFields category={category} setCategory={setCategory} difficulty={difficulty} setDifficulty={setDifficulty} count={count} setCount={setCount} />
          <button onClick={onCreate} disabled={create.isPending} className="btn-gold mt-8 flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display text-lg font-black disabled:opacity-60" data-testid="button-create-room">
            {create.isPending && <Loader2 className="h-5 w-5 animate-spin" />} {t("أنشئ الغرفة وادعُ المتسابقين")}
          </button>
        </motion.div>

        <div className="space-y-6 lg:col-span-2">
          <motion.form onSubmit={onJoin} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="panel p-5 md:p-7">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-black"><KeyRound className="h-5 w-5 text-primary" /> {t("لديك رمز دعوة؟")}</h2>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
              placeholder="ABC123"
              dir="ltr"
              className="input-stage num w-full px-4 py-4 text-center text-3xl font-black tracking-[0.4em]"
              data-testid="input-room-code"
            />
            <button type="submit" disabled={join.isPending} className="btn-ghost-stage mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-display font-extrabold disabled:opacity-60" data-testid="button-join-room">
              {join.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {t("انضم إلى الغرفة")}
            </button>
          </motion.form>

          <div className="panel p-5 md:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-black"><Radio className="h-5 w-5 text-destructive" /> {t("غرف نشطة وحديثة")}</h2>
            {rooms.isLoading ? (
              <div className="space-y-2">{[0, 1, 2].map((i) => <Skel key={i} className="h-16" />)}</div>
            ) : rooms.isError ? (
              <ErrorState onRetry={() => rooms.refetch()} />
            ) : list.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto mb-2 h-10 w-10 text-muted-foreground/50" />
                <div className="font-bold">{t("لا توجد غرف الآن")}</div>
                <p className="mt-1 text-sm text-muted-foreground">{t("كن أول من يفتح الستار ويدعو المتحدّين.")}</p>
              </div>
            ) : (
              <div className="max-h-[420px] space-y-2 overflow-y-auto">
                {list.map((r) => (
                  <Link key={r.id} href={`/compete/${r.code}`} className="flex items-center gap-3 rounded-2xl bg-secondary/40 p-3 hover:bg-secondary/75" data-testid={`link-room-${r.code}`}>
                    <div className="num rounded-xl bg-primary/10 px-2.5 py-2 text-sm font-black tracking-widest text-primary" dir="ltr">{r.code}</div>
                    <div className="min-w-0 flex-1">
                       <div className="truncate text-sm font-bold">{t("غرفة")} {r.hostName}</div>
                      <div className="text-xs text-muted-foreground">
                         {categoryLabel(r.category, language)} · {difficultyLabel(r.difficulty, language)} · <span className="num">{r.participantCount}</span> {t("لاعبين")} · {fmtDate(r.createdAt, language)}
                      </div>
                    </div>
                    <Chip className={cn(r.status === "waiting" && "text-primary", r.status === "playing" && "text-emerald-300")}>{statusLabel(r.status, language)}</Chip>
                    <ArrowLeft className={cn("h-4 w-4 text-muted-foreground", language === "en" && "rotate-180")} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
