import { Atom, BookOpenText, Calculator, FlaskConical, Languages, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/sound";
import { useLanguage } from "@/lib/i18n";
import { categoryLabel, difficultyLabel } from "@/lib/labels";

export type Cat = "quantitative" | "verbal" | "english_quantitative" | "english_verbal" | "mixed_arabic" | "mixed_english" | "mixed" | "achievement_physics" | "achievement_chemistry" | "achievement_biology" | "achievement_mixed";
export type Diff = "easy" | "medium" | "hard" | "mixed";

const APTITUDE_CATS = [
  { v: "quantitative" as const, label: "القسم الكمي", sub: "حساب، جبر، هندسة، مقارنات", subEn: "Arithmetic, algebra, geometry, and comparisons", icon: Calculator },
  { v: "verbal" as const, label: "القسم اللفظي", sub: "تناظر، إكمال جمل، استيعاب", subEn: "Analogies, sentence completion, and comprehension", icon: BookOpenText },
  { v: "english_quantitative" as const, label: "الإنجليزي الكمي", sub: "مسائل حسابية باللغة الإنجليزية", subEn: "Math questions in English", icon: Calculator },
  { v: "english_verbal" as const, label: "الإنجليزي اللفظي", sub: "مفردات وقواعد واستيعاب", subEn: "Vocabulary, grammar, and comprehension", icon: Languages },
  { v: "mixed_arabic" as const, label: "شامل العربي", sub: "الكمي واللفظي بالعربية", subEn: "Arabic quantitative and verbal", icon: Shuffle },
  { v: "mixed_english" as const, label: "شامل الإنجليزي", sub: "الكمي واللفظي بالإنجليزية", subEn: "English quantitative and verbal", icon: Shuffle },
];
const ACHIEVEMENT_CATS = [
  { v: "achievement_physics" as const, label: "الفيزياء", sub: "المفاهيم والحركة والكهرباء", subEn: "Concepts, motion, and electricity", icon: Atom },
  { v: "achievement_chemistry" as const, label: "الكيمياء", sub: "المادة والتفاعلات والروابط", subEn: "Matter, reactions, and bonding", icon: FlaskConical },
  { v: "achievement_biology" as const, label: "الأحياء", sub: "الخلايا والوراثة وأجهزة الجسم", subEn: "Cells, genetics, and body systems", icon: BookOpenText },
  { v: "achievement_mixed" as const, label: "تحصيلي شامل", sub: "أسئلة من الفيزياء والكيمياء والأحياء", subEn: "Questions across physics, chemistry, and biology", icon: Shuffle },
];
const DIFFS = [
  { v: "easy" as const, label: "سهل" },
  { v: "medium" as const, label: "متوسط" },
  { v: "hard" as const, label: "صعب" },
  { v: "mixed" as const, label: "متنوع" },
];

export function SetupFields({
  category, setCategory, difficulty, setDifficulty, count, setCount, counts = [5, 10, 15], track = "aptitude",
}: {
  category: Cat; setCategory: (c: Cat) => void; difficulty: Diff; setDifficulty: (d: Diff) => void; count: number; setCount: (n: number) => void; counts?: number[];
  track?: "aptitude" | "achievement";
}) {
  const { language, t } = useLanguage();
  const categories = track === "achievement" ? ACHIEVEMENT_CATS : APTITUDE_CATS;
  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 text-sm font-bold text-muted-foreground">{track === "achievement" ? t("اختر المادة", "Choose a subject") : t("اختر القسم")}</div>
        <div className={cn("grid gap-3", track === "achievement" ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
          {categories.map((c) => (
            <button
              key={c.v}
              type="button"
              onClick={() => { sfx.click(); setCategory(c.v); }}
              data-testid={`button-category-${c.v}`}
              className={cn(
                "flex flex-col items-start gap-2 rounded-2xl border p-4 text-start transition-all active:scale-[0.98]",
                category === c.v ? "border-primary bg-primary/10" : "border-border bg-card/70 hover:border-primary/45",
              )}
            >
              <c.icon className={cn("h-6 w-6", category === c.v ? "text-primary" : "text-muted-foreground")} />
               <div className="font-display text-lg font-extrabold">{categoryLabel(c.v, language)}</div>
              <div className="text-xs text-muted-foreground">{t(c.sub, c.subEn)}</div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-3 text-sm font-bold text-muted-foreground">{t("مستوى الصعوبة")}</div>
        <div className="grid grid-cols-4 gap-2 rounded-2xl bg-muted p-1.5">
          {DIFFS.map((d) => (
            <button
              key={d.v}
              type="button"
              onClick={() => { sfx.click(); setDifficulty(d.v); }}
              data-testid={`button-difficulty-${d.v}`}
              className={cn("rounded-xl py-2.5 font-bold transition-colors", difficulty === d.v ? "btn-gold" : "text-muted-foreground hover:text-foreground")}
            >
               {difficultyLabel(d.v, language)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-3 text-sm font-bold text-muted-foreground">{t("عدد الأسئلة")}</div>
        <div className="flex gap-2">
          {counts.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => { sfx.click(); setCount(n); }}
              data-testid={`button-count-${n}`}
              className={cn(
                "num grid h-14 flex-1 place-items-center rounded-2xl border text-xl font-black transition-colors",
                count === n ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/45",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
