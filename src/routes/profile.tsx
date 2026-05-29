import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Award, Crown, Star, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BottomNav } from "@/components/BottomNav";
import { PremiumModal } from "@/components/PremiumModal";
import { lessonsStore } from "@/lib/lessonsStore";
import { storage } from "@/lib/storage";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";
import { IconRenderer } from "@/components/IconRenderer";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

const LEVEL_THRESHOLDS = [0, 100, 500, 1500, 5000];
const LEVEL_KEYS = ["beginner", "intermediate", "advanced", "expert"] as const;

function getLevel(stars: number) {
  let lvl = 0;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (stars >= LEVEL_THRESHOLDS[i]) {
      lvl = i;
      break;
    }
  }
  const current = LEVEL_THRESHOLDS[lvl];
  const next = LEVEL_THRESHOLDS[lvl + 1] ?? current;
  const pct = next > current ? Math.min(100, ((stars - current) / (next - current)) * 100) : 100;
  return { lvl, pct, next };
}

function ProfilePage() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as "ar" | "fr" | "en") ?? "ar";
  const [stars, setStars] = useState(0);
  const [premium, setPremium] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [showPremium, setShowPremium] = useState(false);

  useEffect(() => {
    setStars(storage.getStars());
    setPremium(storage.isPremium());
    setHistory(storage.getHistory());
    setBadges(storage.getBadges());
  }, []);

  const { lvl, pct } = getLevel(stars);
  const levelKey = LEVEL_KEYS[Math.min(lvl, LEVEL_KEYS.length - 1)];
  const historyLessons = history
    .map((id) => lessonsStore.get(id))
    .filter(Boolean) as any[];

  return (
    <div className="min-h-screen pb-24 bg-gradient-to-b from-[var(--primary-glow)]/15 to-background">
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg">{t("nav.profile")}</h1>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-6 space-y-5">
        {/* Avatar + greeting */}
        <div className="text-center">
          <div
            className={`relative mx-auto size-24 rounded-full bg-gradient-to-br from-primary to-[var(--primary-glow)] flex items-center justify-center text-4xl shadow-lg ${
              premium ? "ring-4 ring-[var(--gold)] ring-offset-4 ring-offset-background" : ""
            }`}
          >
            <User className="size-10 text-white" />
            {premium && (
              <Crown className="absolute -top-3 left-1/2 -translate-x-1/2 size-7 fill-[var(--gold)] text-[var(--gold)]" />
            )}
          </div>
          <h2 className="mt-3 text-xl font-bold">{t("profile.greeting", { name: t("profile.name") })}</h2>
          <span className="inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full bg-muted text-muted-foreground flex items-center justify-center gap-1 w-max mx-auto">
            {premium ? <><Crown className="size-3" /> {t("profile.accountPremium")}</> : t("profile.accountFree")}
          </span>
        </div>

        {/* Stars big */}
        <div className="rounded-3xl bg-gradient-to-br from-[var(--gold)]/15 to-[var(--orange)]/15 border border-[var(--gold)]/30 p-6 text-center">
          <Star className="size-16 fill-[var(--gold)] text-[var(--gold)] mx-auto drop-shadow" />
          <div className="text-4xl font-black mt-2 tabular-nums">{stars.toLocaleString()}</div>
          <div className="text-sm text-muted-foreground">{t("profile.points")}</div>
        </div>

        {/* Level progress */}
        <div className="rounded-3xl bg-card border border-border p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{t("profile.level")}</span>
            <span className="font-bold">{t(`profile.levels.${levelKey}`)}</span>
          </div>
          <Progress value={pct} className="h-3 rounded-full" />
        </div>

        {/* Badges */}
        <div className="rounded-3xl bg-card border border-border p-5">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Award className="size-5 text-[var(--gold)]" />
            {t("profile.badges")}
          </h3>
          {badges.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("profile.noBadges")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/30 text-sm font-bold"
                >
                  <Award className="size-3" /> {t(`badges.${b}`, { defaultValue: b })}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* History */}
        <div className="rounded-3xl bg-card border border-border p-5">
          <h3 className="font-bold mb-3">{t("profile.history")}</h3>
          {historyLessons.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("profile.noHistory")}</p>
          ) : (
            <ul className="space-y-2">
              {historyLessons.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <Link
                    to="/lesson/$lessonId"
                    params={{ lessonId: l.id }}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-accent transition"
                  >
                    <div
                      className={`size-11 rounded-xl overflow-hidden relative shrink-0 border border-border`}
                    >
                      <img src={getLessonThumbnail(l)} className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <IconRenderer name={l.emoji || "Video"} className="size-5 text-white drop-shadow-md" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium truncate">{l.title[lang]}</div>
                      <div className="text-xs text-muted-foreground">
                        {t(`feed.subjects.${l.subject}`)} · {t(`feed.levels.${l.level}`)}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!premium && (
          <Button
            onClick={() => setShowPremium(true)}
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-bold gap-2 bg-gradient-to-r from-[var(--gold)] to-[var(--orange)] text-white hover:opacity-95"
          >
            <Crown className="size-5" />
            {t("profile.becomePremium")}
          </Button>
        )}
      </main>

      <BottomNav />

      <PremiumModal
        open={showPremium}
        onOpenChange={setShowPremium}
        onActivated={() => setPremium(true)}
      />
    </div>
  );
}
