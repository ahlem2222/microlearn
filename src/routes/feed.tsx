import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, RotateCcw, Microscope, Ruler, Languages, PenTool, Type, ScrollText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { StarsCounter } from "@/components/StarsCounter";
import { LessonCard } from "@/components/LessonCard";
import { type Level, type Subject } from "@/data/lessons";
import { storage } from "@/lib/storage";
import { lessonsStore } from "@/lib/lessonsStore";
import { getLocalizedText } from "@/lib/i18n-utils";
import logo from "@/assets/logo.png";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/feed")({
  component: Feed,
});

const LEVELS: Level[] = ["primary", "middle", "high"];
const SUBJECTS: ("all" | Subject)[] = ["all", "math", "french", "arabic", "english", "science", "history"];

/* Colors for level pills */
const LEVEL_COLORS: Record<Level, { active: string; inactive: string }> = {
  primary: {
    active: "bg-blue-500 text-white shadow-lg shadow-blue-500/30",
    inactive: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60",
  },
  middle: {
    active: "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30",
    inactive: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60",
  },
  high: {
    active: "bg-orange-500 text-white shadow-lg shadow-orange-500/30",
    inactive: "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60",
  },
};

/* Subject emoji icons for the pill badges */
const SUBJECT_ICONS: Record<Subject, React.ElementType> = {
  science: Microscope,
  math: Ruler,
  french: Languages,
  arabic: PenTool,
  english: Type,
  history: ScrollText,
};

function Feed() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";
  const [stars, setStars] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<"all" | Level>("all");
  const [grade, setGrade] = useState<"all" | number>("all");
  const [subject, setSubject] = useState<"all" | Subject>("all");

  const hasActiveFilters = level !== "all" || grade !== "all" || subject !== "all" || search.trim() !== "";

  const [tick, setTick] = useState(0);

  useEffect(() => {
    setStars(storage.getStars());
    setFavorites(storage.getFavorites());
    const unsub = lessonsStore.subscribe(() => setTick((t) => t + 1));
    return () => unsub();
  }, []);

  const lessons = useMemo(() => lessonsStore.list(), [tick]);

  const toggleFav = (id: string) => setFavorites(storage.toggleFavorite(id));

  const resetFilters = () => {
    setLevel("all");
    setGrade("all");
    setSubject("all");
    setSearch("");
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((l) => {
      if (l.status === "draft") return false;
      if (level !== "all" && l.level !== level) return false;
      if (grade !== "all" && l.grade !== grade) return false;
      if (subject !== "all" && l.subject !== subject) return false;
      if (q && !getLocalizedText(l.title, lang).toLowerCase().includes(q) && !getLocalizedText(l.description, lang).toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [lessons, search, level, grade, subject, lang]);

  const gradeCount = level === "primary" ? 5 : level === "middle" ? 4 : level === "high" ? 3 : 0;

  return (
    <div className="min-h-screen pb-24 bg-gradient-to-b from-[var(--primary-glow)]/10 to-background">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src={logo} alt="MicroLearn DZ" className="h-8 w-auto mix-blend-multiply" />
          </div>
          <div className="flex items-center gap-2">
            <StarsCounter count={stars} />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("feed.searchPlaceholder")}
            className="ps-10 h-12 rounded-2xl bg-card text-base"
          />
        </div>

        {/* ─── Filters Section ─── */}
        <div className="space-y-3">
          {/* Row 1: Level (المستوى الدراسي) */}
          <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 no-scrollbar scroll-smooth snap-x">
            {LEVELS.map((lv) => (
              <button
                key={lv}
                onClick={() => {
                  if (level === lv) {
                    setLevel("all");
                    setGrade("all");
                  } else {
                    setLevel(lv);
                    setGrade("all");
                  }
                }}
                className={`snap-start whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-extrabold transition-all duration-300 active:scale-95 ${
                  level === lv
                    ? LEVEL_COLORS[lv].active
                    : LEVEL_COLORS[lv].inactive
                }`}
              >
                {t(`feed.levels.${lv}`)}
              </button>
            ))}
          </div>

          {/* Row 2: Grade / Année (السنة الدراسية) — only shown when a level is selected */}
          {level !== "all" && (
            <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 no-scrollbar scroll-smooth snap-x">
              <button
                onClick={() => setGrade("all")}
                className={`snap-start whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 active:scale-95 ${
                  grade === "all"
                    ? "bg-foreground text-background shadow-lg shadow-foreground/20"
                    : "bg-card border border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {t("feed.levels.all")}
              </button>
              {Array.from({ length: gradeCount }, (_, i) => i + 1).map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(grade === g ? "all" : g)}
                  className={`snap-start whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 active:scale-95 ${
                    grade === g
                      ? "bg-foreground text-background shadow-lg shadow-foreground/20"
                      : "bg-card border border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {t("feed.grade")} {g}
                </button>
              ))}
            </div>
          )}

          {/* Row 3: Subject (المادة) */}
          <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-1 no-scrollbar scroll-smooth snap-x">
            {SUBJECTS.map((s) => (
              <button
                key={s}
                onClick={() => setSubject(subject === s ? "all" : s)}
                className={`snap-start whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 active:scale-95 flex items-center gap-1.5 ${
                  subject === s
                    ? "bg-foreground text-background shadow-lg shadow-foreground/20"
                    : "bg-card border border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {s !== "all" && (() => {
                  const Icon = SUBJECT_ICONS[s];
                  return <Icon className="size-3.5" />;
                })()}
                {t(`feed.subjects.${s}`)}
              </button>
            ))}
          </div>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <div className="flex">
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 active:scale-95"
              >
                <RotateCcw className="size-3.5" />
                {lang === "ar" ? "إعادة تعيين" : lang === "fr" ? "Réinitialiser" : "Reset"}
              </button>
            </div>
          )}
        </div>

        {/* ─── Vertical Lesson Feed ─── */}
        <div className="flex flex-col gap-5 pt-2">
          {filtered.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              isFavorite={favorites.includes(lesson.id)}
              onToggleFavorite={toggleFav}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-2">🔍</div>
            <p>{t("feed.empty")}</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
