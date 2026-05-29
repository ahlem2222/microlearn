import {
  createFileRoute,
  Link,
  Outlet,
  useMatches,
  useRouter,
} from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  ChevronUp,
  Crown,
  Heart,
  Pause,
  Play,
  Share2,
  Volume2,
  Zap,
  PartyPopper,
  Lock,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SUBJECT_COLORS, type Lesson } from "@/data/lessons";
import { storage } from "@/lib/storage";
import { lessonsStore } from "@/lib/lessonsStore";
import { PremiumModal } from "@/components/PremiumModal";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";
import { IconRenderer } from "@/components/IconRenderer";

export const Route = createFileRoute("/lesson/$lessonId")({
  component: LessonPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <Link to="/feed" className="text-primary underline">
        Lesson not found — back
      </Link>
    </div>
  ),
});

function LessonPage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";
  const { lessonId } = Route.useParams();
  const router = useRouter();
  const lesson = lessonsStore.get(lessonId);

  // If a child route is active (mindmap / quiz), render only its outlet.
  const matches = useMatches();
  const hasChildMatch = matches.some(
    (m) => m.routeId !== Route.id && m.routeId.startsWith(Route.id + "/"),
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [premium, setPremium] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [showPremium, setShowPremium] = useState(false);

  useEffect(() => {
    setPremium(storage.isPremium());
    if (lesson) {
      setFavorite(storage.isFavorite(lesson.id));
      storage.addToHistory(lesson.id);
    }
  }, [lesson]);

  // Track which slide is currently snapped into view
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const slides = Array.from(
      root.querySelectorAll<HTMLElement>("[data-slide-index]"),
    );
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            const idx = Number(e.target.getAttribute("data-slide-index"));
            setActiveIndex(idx);
          }
        });
      },
      { root, threshold: [0.6] },
    );
    slides.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link to="/feed" className="text-primary">
          Back
        </Link>
      </div>
    );
  }

  // Render child route (mindmap / quiz) when active.
  if (hasChildMatch) {
    return <Outlet />;
  }

  const Back = i18n.language === "ar" ? ArrowRight : ArrowLeft;
  const totalSlides = lesson.segments.length + 1; // +1 for the actions slide

  const scrollToIndex = (i: number) => {
    const root = containerRef.current;
    if (!root) return;
    const slide = root.querySelector<HTMLElement>(`[data-slide-index="${i}"]`);
    slide?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="fixed inset-0 bg-black overflow-hidden">
      {/* Top overlay header */}
      <header className="absolute top-0 inset-x-0 z-30 pointer-events-none">
        <div className="max-w-md mx-auto px-3 pt-3 flex items-center justify-between pointer-events-auto">
          <button
            onClick={() => router.history.back()}
            className="size-10 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center"
            aria-label={t("lesson.back")}
          >
            <Back className="size-5" />
          </button>

          {/* Slide progress bars */}
          <div className="flex-1 mx-3 flex gap-1">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <div
                key={i}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
              >
                <div
                  className={`h-full bg-white transition-all duration-300 ${
                    i < activeIndex
                      ? "w-full"
                      : i === activeIndex
                        ? "w-full"
                        : "w-0"
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                setFavorite(
                  storage.toggleFavorite(lesson.id).includes(lesson.id),
                )
              }
              className="size-10 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center"
              aria-label="favorite"
            >
              <Heart
                className={`size-5 ${favorite ? "fill-rose-500 text-rose-500" : ""}`}
              />
            </button>
            <div className="rounded-full bg-black/40 backdrop-blur text-white">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Vertical snap container */}
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-auto snap-y snap-mandatory scroll-smooth no-scrollbar"
        style={{ scrollbarWidth: "none" }}
      >
        {lesson.segments.map((seg, i) => (
          <VideoSlide
            key={i}
            index={i}
            total={lesson.segments.length}
            lesson={lesson}
            segment={seg}
            lang={lang}
            isActive={activeIndex === i}
            onNext={() => scrollToIndex(i + 1)}
          />
        ))}

        <ActionsSlide
          index={lesson.segments.length}
          lesson={lesson}
          lang={lang}
          premium={premium}
          onMindMap={() => {
            if (!premium) {
              setShowPremium(true);
              return;
            }
            router.navigate({
              to: "/lesson/$lessonId/mindmap",
              params: { lessonId: lesson.id },
            });
          }}
          onQuiz={() => {
            if (!premium) {
              setShowPremium(true);
              return;
            }
            router.navigate({
              to: "/lesson/$lessonId/quiz",
              params: { lessonId: lesson.id },
            });
          }}
          onPremium={() => setShowPremium(true)}
        />
      </div>

      <PremiumModal
        open={showPremium}
        onOpenChange={setShowPremium}
        onActivated={() => setPremium(true)}
      />
    </div>
  );
}

/* ---------------- Slides ---------------- */

interface VideoSlideProps {
  index: number;
  total: number;
  lesson: Lesson;
  segment: Lesson["segments"][number];
  lang: "ar" | "fr" | "en";
  isActive: boolean;
  onNext: () => void;
}

function VideoSlide({
  index,
  total,
  lesson,
  segment,
  lang,
  isActive,
  onNext,
}: VideoSlideProps) {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isLast = index === total - 1;

  useEffect(() => {
    if (isActive && playing) {
      videoRef.current?.play().catch(() => setPlaying(false));
    } else {
      videoRef.current?.pause();
    }
  }, [isActive, playing]);

  return (
    <section
      data-slide-index={index}
      className="relative h-[100dvh] w-full snap-start snap-always overflow-hidden"
    >
      {/* Background / Video */}
      {segment.videoUrl ? (
        <video
          ref={videoRef}
          src={segment.videoUrl}
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <img
          src={segment.thumbnailUrl || getLessonThumbnail(lesson)}
          alt={getLocalizedText(segment.title, lang)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Scrim overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.55)_100%)]" />

      {/* Visual (Emoji) - Show only if no video or as a subtle overlay */}
      {!segment.videoUrl && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`text-[18rem] leading-none drop-shadow-2xl transition-transform duration-700 ${
              isActive && playing ? "scale-100 animate-pulse-slow" : "scale-95"
            }`}
          >
            <IconRenderer name={segment.visual || "Video"} className="w-[18rem] h-[18rem] text-white/80" />
          </div>
        </div>
      )}

      {/* Tap-to-toggle play */}
      <button
        onClick={() => setPlaying((p) => !p)}
        className="absolute inset-0 flex items-center justify-center z-10"
        aria-label={t("lesson.play")}
      >
        {!playing && (
          <span className="size-24 rounded-full bg-white/85 backdrop-blur flex items-center justify-center shadow-2xl">
            <Play className="size-10 fill-black text-black translate-x-1" />
          </span>
        )}
      </button>

      {/* Right-side action rail */}
      <div className="absolute end-3 bottom-32 z-10 flex flex-col items-center gap-5 text-white">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="flex flex-col items-center gap-1"
          aria-label={t("lesson.play")}
        >
          <span className="size-12 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">
            {playing ? (
              <Pause className="size-6" />
            ) : (
              <Play className="size-6 translate-x-0.5 fill-white" />
            )}
          </span>
        </button>
        <button
          className="flex flex-col items-center gap-1"
          aria-label="volume"
        >
          <span className="size-12 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">
            <Volume2 className="size-6" />
          </span>
        </button>
        <button
          className="flex flex-col items-center gap-1"
          aria-label="share"
        >
          <span className="size-12 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">
            <Share2 className="size-6" />
          </span>
        </button>
      </div>

      {/* Bottom caption overlay */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-5 pb-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        <div className="max-w-md mx-auto text-white space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span
              className={`px-2.5 py-1 rounded-full ${SUBJECT_COLORS[lesson.subject]}`}
            >
              {t(`feed.subjects.${lesson.subject}`)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur">
              {t("lesson.segment")} {index + 1} {t("lesson.of")} {total}
            </span>
          </div>
          <h2 className="text-2xl font-black drop-shadow-lg leading-tight">
            {getLocalizedText(segment.title, lang)}
          </h2>
          <p className="text-sm leading-relaxed text-white/95">
            {getLocalizedText(segment.caption, lang)}
          </p>
          <p className="text-[11px] uppercase tracking-wide text-white/70">
            @ {getLocalizedText(lesson.title, lang)}
          </p>
        </div>
      </div>

      {/* Swipe-up hint */}
      {isActive && (
        <button
          onClick={onNext}
          className="absolute start-1/2 -translate-x-1/2 bottom-2 z-20 flex flex-col items-center gap-0.5 text-white/85 animate-bounce-slow"
          aria-label="next"
        >
          <ChevronUp className="size-5" />
          <span className="text-[10px] font-medium">
            {isLast ? t("lesson.chooseNext") : t("lesson.swipeHint")}
          </span>
        </button>
      )}
    </section>
  );
}

interface ActionsSlideProps {
  index: number;
  lesson: Lesson;
  lang: "ar" | "fr" | "en";
  premium: boolean;
  onMindMap: () => void;
  onQuiz: () => void;
  onPremium: () => void;
}

function ActionsSlide({
  index,
  lesson,
  lang,
  premium,
  onMindMap,
  onQuiz,
  onPremium,
}: ActionsSlideProps) {
  const { t } = useTranslation();

  return (
    <section
      data-slide-index={index}
      className="relative h-[100dvh] w-full snap-start snap-always overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900"
    >
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(124,184,240,0.4),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(255,200,87,0.3),transparent_40%)]" />

      <div className="relative z-10 h-full max-w-md mx-auto px-5 pt-20 pb-10 flex flex-col">
        <div className="text-center text-white space-y-2 mb-6">
          <div className="flex justify-center mb-2">
            <PartyPopper className="size-12 text-yellow-400" />
          </div>
          <h2 className="text-2xl font-black">{t("lesson.finished")}</h2>
          <p className="text-white/80 text-sm">
            {getLocalizedText(lesson.title, lang)} — {t("lesson.chooseNext")}
          </p>
        </div>

        <div className="flex-1 flex flex-col gap-3 justify-center">
          {premium ? (
            <>
              {/* Mind map */}
              <button
                onClick={onMindMap}
                className="group relative w-full text-start rounded-3xl p-5 bg-gradient-to-br from-emerald-500 to-teal-400 shadow-2xl hover:scale-[1.02] transition animate-fade-in"
              >
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-white/25 backdrop-blur flex items-center justify-center shrink-0">
                    <Brain className="size-7 text-white" />
                  </div>
                  <div className="flex-1 text-white">
                    <div className="font-black text-lg">
                      {t("lesson.mindMap")}
                    </div>
                    <div className="text-xs text-white/85 mt-0.5">
                      {t("lesson.mindMapDesc")}
                    </div>
                  </div>
                </div>
              </button>

              {/* Quiz */}
              <button
                onClick={onQuiz}
                className="group relative w-full text-start rounded-3xl p-5 bg-gradient-to-br from-orange-500 to-amber-400 shadow-2xl hover:scale-[1.02] transition animate-fade-in"
              >
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-white/25 backdrop-blur flex items-center justify-center shrink-0">
                    <Zap className="size-7 text-white" />
                  </div>
                  <div className="flex-1 text-white">
                    <div className="font-black text-lg">
                      {t("lesson.quiz")}
                    </div>
                    <div className="text-xs text-white/85 mt-0.5">
                      {t("lesson.quizDesc")}
                    </div>
                  </div>
                </div>
              </button>
            </>
          ) : (
            <>
              {/* Locked previews */}
              <div className="rounded-3xl p-4 bg-white/5 border border-white/10 backdrop-blur flex items-center gap-3 opacity-70">
                <div className="size-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Brain className="size-6 text-white/70" />
                </div>
                <div className="flex-1 text-white/85">
                  <div className="font-bold flex items-center gap-2">
                    {t("lesson.mindMap")}
                    <Lock className="size-3" />
                  </div>
                  <div className="text-[11px] text-white/60">
                    {t("lesson.mindMapDesc")}
                  </div>
                </div>
              </div>
              <div className="rounded-3xl p-4 bg-white/5 border border-white/10 backdrop-blur flex items-center gap-3 opacity-70">
                <div className="size-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Zap className="size-6 text-white/70" />
                </div>
                <div className="flex-1 text-white/85">
                  <div className="font-bold flex items-center gap-2">
                    {t("lesson.quiz")}
                    <Lock className="size-3" />
                  </div>
                  <div className="text-[11px] text-white/60">
                    {t("lesson.quizDesc")}
                  </div>
                </div>
              </div>

              {/* Premium CTA */}
              <button
                onClick={onPremium}
                className="group relative w-full text-start rounded-3xl p-5 bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 shadow-2xl hover:scale-[1.02] transition border-2 border-yellow-200/50 mt-2"
              >
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-white/30 backdrop-blur flex items-center justify-center shrink-0">
                    <Crown className="size-7 text-white" />
                  </div>
                  <div className="flex-1 text-white">
                    <div className="font-black text-lg">
                      {t("lesson.premiumCta")}
                    </div>
                    <div className="text-xs text-white/95 mt-0.5">
                      {t("lesson.premiumDesc")}
                    </div>
                  </div>
                </div>
              </button>
            </>
          )}
        </div>

        <Link
          to="/feed"
          className="mt-4 text-center text-white/70 text-sm hover:text-white"
        >
          ← {t("lesson.back")}
        </Link>
      </div>
    </section>
  );
}
