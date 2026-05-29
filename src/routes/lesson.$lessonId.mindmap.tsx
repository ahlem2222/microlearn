import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Brain, Sparkles } from "lucide-react";
import { SUBJECT_COLORS } from "@/data/lessons";
import { lessonsStore } from "@/lib/lessonsStore";

export const Route = createFileRoute("/lesson/$lessonId/mindmap")({
  component: MindMapPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <Link to="/feed" className="text-primary underline">
        Lesson not found — back
      </Link>
    </div>
  ),
});

function MindMapPage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";
  const { lessonId } = Route.useParams();
  const router = useRouter();
  const lesson = lessonsStore.get(lessonId);

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link to="/feed" className="text-primary">
          Back
        </Link>
      </div>
    );
  }

  const Back = i18n.language === "ar" ? ArrowRight : ArrowLeft;
  const segments = lesson.segments;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-black/30 border-b border-white/10">
        <div className="max-w-md mx-auto px-3 py-3 flex items-center gap-3">
          <button
            onClick={() => router.history.back()}
            className="size-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            aria-label={t("lesson.back")}
          >
            <Back className="size-5" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-wide text-white/60 flex items-center gap-1">
              <Brain className="size-3" />
              {t("lesson.mindMap")}
            </div>
            <div className="font-bold truncate">{lesson.title[lang]}</div>
          </div>
          <span
            className={`shrink-0 px-2.5 py-1 text-[10px] font-bold rounded-full ${SUBJECT_COLORS[lesson.subject]}`}
          >
            {t(`feed.subjects.${lesson.subject}`)}
          </span>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-8">
        {/* Central node */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400 to-teal-300 blur-2xl opacity-60" />
            <div className="relative size-36 rounded-full bg-gradient-to-br from-emerald-500 to-teal-400 flex flex-col items-center justify-center text-center p-4 shadow-2xl border-4 border-white/20">
              <div className="text-3xl mb-1">{lesson.emoji}</div>
              <div className="text-xs font-black leading-tight">
                {lesson.title[lang]}
              </div>
            </div>
          </div>
        </div>

        {/* Connector */}
        <div className="flex justify-center my-2">
          <div className="w-px h-6 bg-gradient-to-b from-white/40 to-transparent" />
        </div>

        {/* Branches */}
        <div className="space-y-4">
          {segments.map((seg, i) => (
            <div
              key={i}
              className="relative animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div
                className={`rounded-2xl p-4 bg-gradient-to-br ${seg.gradient} shadow-xl border border-white/15`}
              >
                <div className="flex items-start gap-3">
                  <div className="size-12 rounded-xl bg-white/25 backdrop-blur flex items-center justify-center text-2xl shrink-0">
                    {seg.visual}
                  </div>
                  <div className="flex-1 min-w-0 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/25 backdrop-blur">
                        {t("lesson.segment")} {i + 1}
                      </span>
                    </div>
                    <h3 className="font-black text-base leading-tight drop-shadow">
                      {seg.title[lang]}
                    </h3>
                    <p className="text-xs text-white/95 mt-1.5 leading-relaxed">
                      {seg.caption[lang]}
                    </p>
                  </div>
                </div>
              </div>

              {i < segments.length - 1 && (
                <div className="flex justify-center my-1">
                  <div className="w-px h-4 bg-white/30" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer summary */}
        <div className="mt-8 rounded-2xl p-5 bg-white/5 border border-white/10 backdrop-blur text-center">
          <Sparkles className="size-6 mx-auto text-amber-300 mb-2" />
          <p className="text-sm text-white/85 leading-relaxed">
            {lesson.description[lang]}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            to="/lesson/$lessonId"
            params={{ lessonId: lesson.id }}
            className="text-center rounded-2xl py-3 bg-white/10 hover:bg-white/15 border border-white/15 font-semibold transition"
          >
            {t("lesson.back")}
          </Link>
          <Link
            to="/lesson/$lessonId/quiz"
            params={{ lessonId: lesson.id }}
            className="text-center rounded-2xl py-3 bg-gradient-to-br from-orange-500 to-amber-400 font-bold shadow-lg hover:scale-[1.02] transition"
          >
            {t("lesson.quiz")}
          </Link>
        </div>
      </main>
    </div>
  );
}
