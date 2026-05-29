import { useState } from "react";
import { createFileRoute, useRouter, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Sparkles, FileText, Film, HelpCircle, Eye, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { lessonsStore, slugify } from "@/lib/lessonsStore";
import type { Lesson } from "@/data/lessons";
import { toast } from "sonner";
import { StepInfo } from "@/components/admin/wizard/StepInfo";
import { StepSegments } from "@/components/admin/wizard/StepSegments";
import { StepQuiz } from "@/components/admin/wizard/StepQuiz";
import { StepReview } from "@/components/admin/wizard/StepReview";
import { StepMindmap } from "@/components/admin/wizard/StepMindmap";
import { cn } from "@/lib/utils";
import { getRequiredLang } from "@/lib/i18n-utils";

export const Route = createFileRoute("/admin/lessons/new")({
  component: NewLessonPage,
});

const STEPS = [
  { key: "info", label: "المعلومات", icon: FileText },
  { key: "segments", label: "الفيديوهات", icon: Film },
  { key: "mindmap", label: "خريطة ذهنية", icon: Network },
  { key: "quiz", label: "الكويز", icon: HelpCircle },
  { key: "review", label: "مراجعة", icon: Eye },
] as const;

function emptyLesson(): Lesson {
  return {
    id: "",
    status: "draft",
    title: { ar: "", fr: "", en: "" },
    description: { ar: "", fr: "", en: "" },
    subject: "math",
    level: "primary",
    grade: 1,
    duration: 3,
    emoji: "✨",
    gradient: "from-blue-400 to-cyan-300",
    segments: [
      {
        title: { ar: "", fr: "", en: "" },
        caption: { ar: "", fr: "", en: "" },
        visual: "🎬",
        gradient: "from-blue-500 via-cyan-400 to-sky-300",
        videoUrl: "",
      },
    ],
    quiz: [
      {
        q: { ar: "", fr: "", en: "" },
        options: [
          { ar: "", fr: "", en: "" },
          { ar: "", fr: "", en: "" },
          { ar: "", fr: "", en: "" },
          { ar: "", fr: "", en: "" },
        ],
        answer: 0,
      },
    ],
  };
}

function NewLessonPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Lesson>(emptyLesson);

  const canNext = (() => {
    const reqLang = getRequiredLang(data.subject);
    if (step === 0) return data.title[reqLang].trim().length > 0;
    if (step === 1) return data.segments.length > 0 && data.segments.every((s) => s.title[reqLang].trim());
    // step === 2 is mindmap, it's optional, so always return true
    if (step === 3) return data.quiz.length > 0 && data.quiz.every((q) => q.q[reqLang].trim() && q.options.every((o) => o[reqLang].trim()));
    return true;
  })();

  const next = () => {
    if (!canNext) {
      toast.error("أكمل الحقول المطلوبة (حسب مادة الدرس)");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const save = (status: "draft" | "published") => {
    const id = data.id?.trim() || slugify(data.title.ar || data.title.en || data.title.fr);
    try {
      lessonsStore.create({ ...data, id, status });
      toast.success(status === "published" ? "تم نشر الدرس بنجاح ✨" : "تم حفظ المسودة بنجاح");
      router.navigate({ to: "/admin/lessons" });
    } catch {
      toast.error("هذا المعرّف مستخدم. اختر معرّفاً آخر.");
    }
  };

  return (
    <div className="min-h-screen pb-32" dir="rtl">
      {/* Hero header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b border-border">
        <div className="max-w-4xl mx-auto p-6 md:p-8">
          <Link
            to="/admin/lessons"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowRight className="size-4" />
            العودة إلى الدروس
          </Link>
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg">
              <Sparkles className="size-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">درس جديد</h1>
              <p className="text-sm text-muted-foreground">
                أنشئ درساً تعليمياً قصيراً في 4 خطوات
              </p>
            </div>
          </div>

          {/* Stepper */}
          <div className="mt-8">
            <div className="flex items-center justify-between gap-2">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const done = i < step;
                const active = i === step;
                return (
                  <div key={s.key} className="flex-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => i <= step && setStep(i)}
                      disabled={i > step}
                      className={cn(
                        "flex flex-col items-center gap-1.5 transition shrink-0",
                        i > step && "opacity-50 cursor-not-allowed",
                      )}
                    >
                      <div
                        className={cn(
                          "size-10 md:size-12 rounded-2xl flex items-center justify-center transition shadow-sm",
                          done && "bg-emerald-500 text-white",
                          active && "bg-primary text-primary-foreground scale-110 shadow-lg ring-4 ring-primary/20",
                          !done && !active && "bg-muted text-muted-foreground",
                        )}
                      >
                        {done ? <Check className="size-5" /> : <Icon className="size-5" />}
                      </div>
                      <span
                        className={cn(
                          "text-[10px] md:text-xs font-medium transition hidden sm:block",
                          active && "text-foreground font-bold",
                          !active && "text-muted-foreground",
                        )}
                      >
                        {s.label}
                      </span>
                    </button>
                    {i < STEPS.length - 1 && (
                      <div className="flex-1 h-0.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full bg-gradient-to-l from-primary to-emerald-500 transition-all duration-500",
                            i < step ? "w-full" : "w-0",
                          )}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="sm:hidden text-center text-sm font-bold mt-3">
              {STEPS[step].label}{" "}
              <span className="text-muted-foreground font-normal">
                ({step + 1}/{STEPS.length})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <Card className="rounded-3xl p-5 md:p-7 shadow-lg border-border/60">
          {step === 0 && <StepInfo data={data} setData={setData} />}
          {step === 1 && <StepSegments data={data} setData={setData} />}
          {step === 2 && <StepMindmap data={data} setData={setData} />}
          {step === 3 && <StepQuiz data={data} setData={setData} />}
          {step === 4 && <StepReview data={data} />}
        </Card>
      </div>

      {/* Sticky footer nav */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto p-3 md:p-4 flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={prev}
            disabled={step === 0}
            className="rounded-2xl"
          >
            <ArrowRight className="size-4" />
            السابق
          </Button>

          <div className="text-xs text-muted-foreground hidden md:block">
            الخطوة {step + 1} من {STEPS.length}
          </div>

          {step < STEPS.length - 1 ? (
            <Button type="button" size="lg" onClick={next} className="rounded-2xl gap-1.5">
              التالي
              <ArrowLeft className="size-4" />
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => save("draft")}
                className="rounded-2xl gap-1.5"
              >
                حفظ كمسودة
              </Button>
              <Button
                type="button"
                size="lg"
                onClick={() => save("published")}
                className="rounded-2xl bg-gradient-to-l from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 gap-1.5"
              >
                <Sparkles className="size-4" />
                نشر الدرس
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
