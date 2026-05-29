import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BottomNav } from "@/components/BottomNav";
import { LessonCard } from "@/components/LessonCard";
import { lessonsStore } from "@/lib/lessonsStore";
import { storage } from "@/lib/storage";

export const Route = createFileRoute("/favorites")({
  component: FavoritesPage,
});

function FavoritesPage() {
  const { t } = useTranslation();
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(storage.getFavorites());
  }, []);

  const items = lessonsStore.list().filter((l) => favorites.includes(l.id));
  const toggle = (id: string) => setFavorites(storage.toggleFavorite(id));

  return (
    <div className="min-h-screen pb-24 bg-background">
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-bold text-lg flex items-center gap-2">
            <Heart className="size-5 fill-rose-500 text-rose-500" />
            {t("favorites.title")}
          </h1>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4">
        {items.length === 0 ? (
          <div className="text-center py-20 px-6">
            <div className="text-6xl mb-4">💖</div>
            <p className="text-muted-foreground mb-6">{t("favorites.empty")}</p>
            <Button asChild className="rounded-2xl h-12 px-6">
              <Link to="/feed">{t("favorites.explore")}</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {items.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                isFavorite
                onToggleFavorite={toggle}
              />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
