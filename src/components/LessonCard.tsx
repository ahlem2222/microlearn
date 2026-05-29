import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { type Lesson, SUBJECT_COLORS } from "@/data/lessons";
import { getLocalizedText } from "@/lib/i18n-utils";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";

interface Props {
  lesson: Lesson;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

export function LessonCard({ lesson, isFavorite, onToggleFavorite }: Props) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";

  return (
    <Link
      to="/lesson/$lessonId"
      params={{ lessonId: lesson.id }}
      className="group block rounded-3xl bg-card border border-border overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 w-full"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        {/* Full width teacher classroom thumbnail */}
        <img
          src={getLessonThumbnail(lesson)}
          alt={getLocalizedText(lesson.title, lang)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Heart Favorite Button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(lesson.id);
            }}
            className="absolute top-3 end-3 size-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center hover:scale-110 active:scale-95 transition shadow-sm z-10"
            aria-label="favorite"
          >
            <Heart
              className={`size-5 transition-colors ${isFavorite ? "fill-rose-500 text-rose-500" : "text-slate-600 hover:text-rose-500"}`}
            />
          </button>
        )}

        {/* Central Play Button */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
          <div className="size-16 rounded-full bg-white/95 shadow-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-white active:scale-95">
            <span className="text-2xl text-slate-900 ps-1">▶️</span>
          </div>
        </div>

        {/* Duration Overlay in bottom right */}
        <span className="absolute bottom-3 end-3 text-xs font-black bg-slate-950/85 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
          <span>⏱</span>
          <span>
            {lesson.duration}:00 {lang === "ar" ? "دقيقة" : "min"}
          </span>
        </span>
      </div>

      {/* Info content */}
      <div className="p-5 space-y-3">
        {/* Title */}
        <h3 className="font-extrabold text-xl sm:text-2xl leading-snug text-foreground group-hover:text-primary transition-colors duration-200">
          {getLocalizedText(lesson.title, lang)}
        </h3>

        {/* Meta tags: Subject, Level, Year */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-sm font-bold text-muted-foreground" dir={lang === "ar" ? "rtl" : "ltr"}>
          <span className={`px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${SUBJECT_COLORS[lesson.subject]}`}>
            {t(`feed.subjects.${lesson.subject}`)}
          </span>
          <span className="text-slate-300">•</span>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-semibold">
            {t(`feed.levels.${lesson.level}`)}
          </span>
          <span className="text-slate-300">•</span>
          <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-xs font-semibold">
            {t("feed.grade")} {lesson.grade}
          </span>
        </div>
      </div>
    </Link>
  );
}
