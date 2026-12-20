import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Check, X, Timer, ArrowLeft, Lightbulb } from "lucide-react";
import type { AnswerFeedback, PlayableQuestion } from "@workspace/api-client-react";
import { categoryLabel, difficultyLabel, errMsg, fmt } from "@/lib/labels";
import { sfx } from "@/lib/sound";
import { useToast } from "@/hooks/use-toast";
import { Chip } from "@/components/stage";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

type Props = {
  question: PlayableQuestion;
  index: number;
  total: number;
  streak: number;
  score: number;
  submit: (selected: number, timeSpentMs: number) => Promise<AnswerFeedback>;
  onNext: (fb: AnswerFeedback) => void;
  lastLabel?: string;
};

const ANSWER_LETTERS = ["A", "B", "C", "D"];

export function QuestionStage({ question, index, total, streak, score, submit, onNext, lastLabel = "عرض النتيجة" }: Props) {
  const { language, t } = useLanguage();
  const limit = question.timeLimitSeconds || 60;
  const [remaining, setRemaining] = useState(limit);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const locked = useRef(false);
  const startedAt = useRef(Date.now());
  const submitRef = useRef(submit);
  submitRef.current = submit;
  const { toast } = useToast();

  const answer = (idx: number) => {
    if (locked.current) return;
    locked.current = true;
    setSelected(idx);
    if (idx >= 0) sfx.click();
    submitRef
      .current(idx, Date.now() - startedAt.current)
      .then((fb) => {
        setFeedback(fb);
        if (fb.isCorrect) sfx.correct();
        else sfx.wrong();
      })
      .catch((e) => {
        locked.current = false;
        setSelected(null);
        toast({ title: t("تعذر إرسال الإجابة"), description: errMsg(e, undefined, language), variant: "destructive" });
      });
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;

  useEffect(() => {
    const t = setInterval(() => {
      if (locked.current) return;
      const left = Math.max(0, limit - Math.floor((Date.now() - startedAt.current) / 1000));
      setRemaining((prev) => {
        if (left !== prev && left <= 5 && left > 0) sfx.tick();
        return left;
      });
      if (left === 0) answerRef.current(-1);
    }, 250);
    return () => clearInterval(t);
  }, [limit]);

  const ratio = remaining / limit;
  const danger = remaining <= 5 && !feedback;
  const R = 34;
  const C = 2 * Math.PI * R;

  return (
    <div className="quiz-arena mx-auto max-w-5xl p-3 sm:p-5 md:p-7">
      <div className="quiz-arena-lights" aria-hidden="true" />
      <div className="relative z-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Chip className="quiz-chip quiz-chip-gold">{t("السؤال")} <span className="num">{index + 1}</span> {t("من")} <span className="num">{total}</span></Chip>
            <Chip className="quiz-chip">{categoryLabel(question.category, language)}</Chip>
            <Chip className="quiz-chip hidden sm:inline-flex">{difficultyLabel(question.difficulty, language)}</Chip>
          </div>
          <div className="flex items-center gap-2">
            <Chip className={cn("quiz-chip", streak >= 2 && "quiz-chip-gold")}>
              <Flame className="h-3.5 w-3.5" /> {t("السلسلة")} <span className="num" data-testid="text-streak">{streak}</span>
            </Chip>
            <Chip className="quiz-chip">{t("النقاط")} <span className="num text-primary" data-testid="text-score">{fmt(score)}</span></Chip>
          </div>
        </div>

        <div className="quiz-progress mb-5 flex gap-1.5" aria-label={`${t("السؤال")} ${index + 1} ${t("من")} ${total}`}>
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} className={cn("h-1.5 flex-1 rounded-full transition-all duration-500", i < index ? "bg-amber-200/70 shadow-[0_0_8px_rgba(245,190,74,.55)]" : i === index ? "bg-amber-300 shadow-[0_0_14px_rgba(245,190,74,.85)]" : "bg-white/10")} />
          ))}
        </div>

        <motion.section
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          className={cn("quiz-question-card relative overflow-hidden px-5 pb-7 pt-6 text-center sm:px-8 md:px-12 md:pb-9 md:pt-8", danger && "quiz-question-danger")}
          aria-labelledby="quiz-question-title"
        >
          <div className="quiz-card-scan" aria-hidden="true" />
          <div className="relative z-10">
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
              <span className="quiz-category-label">{question.subcategory}</span>
              <span className="quiz-separator" aria-hidden="true" />
              <span className="text-xs font-bold text-blue-100/60">{difficultyLabel(question.difficulty, language)}</span>
            </div>

            <div className="relative mx-auto mb-5 grid w-fit place-items-center">
              <div className={cn("quiz-timer-glow", danger && "quiz-timer-danger")} aria-hidden="true" />
              <motion.svg width="76" height="76" viewBox="0 0 84 84" animate={danger ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: 0.5, repeat: danger ? Infinity : 0 }}>
                <circle cx="42" cy="42" r={R} stroke="hsl(215 44% 17%)" strokeWidth="7" fill="hsl(220 62% 7%)" />
                <circle
                  cx="42" cy="42" r={R}
                  stroke={danger ? "hsl(352 78% 58%)" : "hsl(43 92% 58%)"}
                  strokeWidth="7" fill="none" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - ratio)}
                  transform="rotate(-90 42 42)"
                  style={{ transition: "stroke-dashoffset .25s linear" }}
                />
              </motion.svg>
              <div className={cn("num absolute inset-0 grid place-items-center text-xl font-black", danger ? "text-destructive" : "text-primary")} data-testid="text-timer">
                {remaining}
              </div>
            </div>

            <div className="mx-auto mb-4 flex max-w-2xl items-center justify-center gap-3 text-[10px] font-black tracking-[0.38em] text-amber-100/45" dir="ltr">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-300/45" />
              <span>{t("السؤال")} {String(index + 1).padStart(2, "0")}</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-300/45" />
            </div>

            <h2 id="quiz-question-title" className="mx-auto max-w-3xl font-display text-2xl font-black leading-[1.8] text-white sm:text-3xl md:text-[2.2rem]" data-testid="text-question">
              <span dir={question.category === "english" || question.category.startsWith("english_") ? "ltr" : "rtl"}>{question.prompt}</span>
            </h2>
            <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.18em] text-blue-100/45">
              <Timer className="h-3.5 w-3.5" /> {t("اختر إجابتك قبل انتهاء الوقت")}
            </div>
          </div>
        </motion.section>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:mt-5 md:gap-4">
          {question.options.map((opt, i) => {
            const isCorrect = feedback && feedback.correctOptionIndex === i;
            const isWrongPick = feedback && selected === i && !feedback.isCorrect;
            const pending = !feedback && selected === i;
            return (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={
                  isWrongPick
                    ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
                    : isCorrect
                      ? { opacity: 1, y: 0, scale: [1, 1.035, 1] }
                      : { opacity: 1, y: 0 }
                }
                transition={{ delay: feedback ? 0 : 0.15 + i * 0.07, duration: isWrongPick ? 0.45 : 0.35 }}
                whileHover={!feedback && selected === null ? { scale: 1.018, y: -2 } : undefined}
                whileTap={!feedback && selected === null ? { scale: 0.98 } : undefined}
                disabled={selected !== null}
                onClick={() => answer(i)}
                data-testid={`button-option-${i}`}
                className={cn(
                  "quiz-answer group relative flex min-h-20 items-center gap-4 overflow-hidden rounded-2xl border px-4 py-4 text-start transition-all duration-300 sm:min-h-24 md:px-5",
                  selected === null && "quiz-answer-idle",
                  pending && "quiz-answer-pending",
                  isCorrect && "quiz-answer-correct",
                  isWrongPick && "quiz-answer-wrong",
                  feedback && !isCorrect && !isWrongPick && "opacity-40",
                )}
              >
                <span
                  className={cn(
                    "quiz-answer-letter grid h-12 w-12 shrink-0 place-items-center rounded-full border font-display text-lg font-black",
                    isCorrect && "quiz-answer-letter-correct",
                    isWrongPick && "quiz-answer-letter-wrong",
                  )}
                  dir="ltr"
                  aria-hidden="true"
                >
                  {isCorrect ? <Check className="h-5 w-5" /> : isWrongPick ? <X className="h-5 w-5" /> : ANSWER_LETTERS[i]}
                </span>
                <span dir={question.category === "english" || question.category.startsWith("english_") ? "ltr" : "rtl"} className="flex-1 text-base font-bold leading-relaxed text-blue-50 sm:text-lg">{opt}</span>
                <span className="quiz-answer-orbit" aria-hidden="true" />
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
              <div className={cn("quiz-feedback rounded-2xl border p-5 md:p-6", feedback.isCorrect ? "quiz-feedback-correct" : "quiz-feedback-wrong")}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={cn("grid h-12 w-12 place-items-center rounded-2xl", feedback.isCorrect ? "bg-emerald-500/20 text-emerald-300" : "bg-destructive/20 text-destructive")}>
                      {feedback.isCorrect ? <Check className="h-6 w-6" /> : <X className="h-6 w-6" />}
                    </div>
                    <div>
                      <div className="font-display text-xl font-black" data-testid="text-feedback">
                        {t(feedback.isCorrect ? "إجابة صحيحة!" : selected === -1 ? "انتهى الوقت!" : "إجابة خاطئة")}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {feedback.isCorrect ? <>{t("ربحت")} <span className="num font-bold text-primary">+{fmt(feedback.pointsEarned)}</span> {t("نقطة")}</> : t("لا بأس، السؤال القادم لك")}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      sfx.click();
                      onNext(feedback);
                    }}
                    className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display font-extrabold"
                    data-testid="button-next-question"
                  >
                    {t(feedback.isGameComplete ? lastLabel : "السؤال التالي")} <ArrowLeft className={cn("h-4 w-4", language === "en" && "rotate-180")} />
                  </button>
                </div>
                <div className="mt-4 flex gap-3 rounded-xl bg-white/[0.03] p-4">
                  <Lightbulb className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <p dir={question.category === "english" || question.category.startsWith("english_") ? "ltr" : "rtl"} className="leading-loose text-foreground/90" data-testid="text-explanation">{feedback.explanation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
