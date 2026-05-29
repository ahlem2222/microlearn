import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { lessonsStore } from "@/lib/lessonsStore";
import { storage } from "@/lib/storage";
import { getLocalizedText } from "@/lib/i18n-utils";

export const Route = createFileRoute("/lesson/$lessonId/quiz")({
  component: QuizPage,
});

function QuizPage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";
  const { lessonId } = Route.useParams();
  const router = useRouter();
  const lesson = lessonsStore.get(lessonId);

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [encouragement] = useState(() => Math.floor(Math.random() * 5));

  useEffect(() => {
    if (done && lesson) {
      const earned = correct * 10;
      storage.addStars(earned);
      if (correct === lesson.quiz.length) storage.addBadge("firstQuiz");
    }
  }, [done, lesson, correct]);

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link to="/feed" className="text-primary">Back</Link>
      </div>
    );
  }

  const total = lesson.quiz.length;
  const q = lesson.quiz[step];
  const Back = i18n.language === "ar" ? ArrowRight : ArrowLeft;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setCorrect((c) => c + 1);
  };

  const next = () => {
    setPicked(null);
    if (step + 1 >= total) setDone(true);
    else setStep((s) => s + 1);
  };

  if (done) {
    const earned = correct * 10;
    const encouragements = t("quiz.encouragements", { returnObjects: true }) as string[];
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[var(--gold)]/20 via-background to-[var(--mint)]/15">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="relative mb-6"
        >
          <div className="size-40 rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--orange)] flex items-center justify-center shadow-2xl shadow-[var(--gold)]/40">
            <Star className="size-24 fill-white text-white" />
          </div>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
                x: Math.cos((i * Math.PI) / 3) * 100,
                y: Math.sin((i * Math.PI) / 3) * 100,
              }}
              transition={{ duration: 1.5, delay: 0.3 + i * 0.1, repeat: Infinity, repeatDelay: 1 }}
            >
              <Star className="size-8 fill-amber-400 text-amber-400 drop-shadow-md" />
            </motion.div>
          ))}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-black mb-2 text-center"
        >
          {t("quiz.completed")}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-lg text-muted-foreground mb-1"
        >
          {encouragements[encouragement]}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, type: "spring" }}
          className="flex items-center justify-center gap-2 text-2xl font-bold text-[var(--gold-foreground)] my-4"
        >
          <Star className="size-6 fill-[var(--gold)] text-[var(--gold)]" /> {t("quiz.earned", { count: earned })}
        </motion.div>
        <p className="text-sm text-muted-foreground mb-8">
          {correct} / {total}
        </p>

        <div className="w-full max-w-xs space-y-2">
          <Button
            asChild
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-bold"
          >
            <Link to="/feed">{t("nav.home")}</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-2xl"
          >
            <Link to="/lesson/$lessonId" params={{ lessonId: lesson.id }}>
              {t("quiz.backToLesson")}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-md mx-auto px-3 py-2.5 flex items-center gap-3">
          <button
            onClick={() => router.history.back()}
            className="size-10 rounded-full hover:bg-accent flex items-center justify-center"
          >
            <Back className="size-5" />
          </button>
          <div className="flex-1">
            <Progress value={((step + (picked !== null ? 1 : 0)) / total) * 100} className="h-2" />
          </div>
          <span className="text-sm font-bold tabular-nums">
            {step + 1}/{total}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full px-5 py-6 flex flex-col">
        <div className="text-xs font-bold text-primary uppercase tracking-wider mb-2">
          {t("quiz.question")} {step + 1} {t("quiz.of")} {total}
        </div>
        <h2 className="text-2xl font-bold mb-8 leading-snug">{getLocalizedText(q.q, lang)}</h2>

        <div className="space-y-3 flex-1">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer;
            const isPicked = picked === i;
            let cls =
              "w-full text-start rounded-2xl border-2 p-4 font-medium transition flex items-center justify-between gap-3 ";
            if (picked === null) {
              cls += "border-border bg-card hover:border-primary hover:bg-primary/5 active:scale-[0.98]";
            } else if (isAnswer) {
              cls += "border-[var(--mint)] bg-[var(--mint)]/20 text-foreground";
            } else if (isPicked) {
              cls += "border-destructive bg-destructive/10 text-foreground";
            } else {
              cls += "border-border bg-card opacity-50";
            }
            return (
              <button key={i} onClick={() => choose(i)} className={cls} disabled={picked !== null}>
                <span>{getLocalizedText(opt, lang)}</span>
                {picked !== null && isAnswer && (
                  <Check className="size-5 text-[var(--mint-foreground)]" />
                )}
                {picked !== null && isPicked && !isAnswer && (
                  <X className="size-5 text-destructive" />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {picked !== null && (
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="sticky bottom-4 mt-4"
            >
              <div
                className={`text-center mb-3 font-bold ${
                  picked === q.answer ? "text-[var(--mint-foreground)]" : "text-destructive"
                }`}
              >
                {picked === q.answer ? t("quiz.correct") : t("quiz.wrong")}
              </div>
              <Button onClick={next} size="lg" className="w-full h-14 rounded-2xl text-base font-bold">
                {step + 1 >= total ? t("quiz.finish") : t("quiz.next")}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
