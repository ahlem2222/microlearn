import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/")({
  component: Onboarding,
});

function Onboarding() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[var(--primary-glow)]/20 via-background to-[var(--mint)]/15">
      <header className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <img src={logo} alt="MicroLearn DZ" className="h-9 w-auto mix-blend-multiply" />
        </div>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-md mx-auto w-full">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="relative mb-8"
        >
          <div className="size-44 rounded-full bg-white flex items-center justify-center shadow-2xl shadow-primary/30 animate-pulse-glow p-6">
            <img src={logo} alt="MicroLearn DZ" className="w-full h-full object-contain mix-blend-multiply rounded-full" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-black mb-3 leading-tight"
        >
          {t("onboarding.title")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-lg text-muted-foreground mb-2"
        >
          {t("onboarding.subtitle")}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-muted-foreground mb-10"
        >
          {t("onboarding.description")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full space-y-3"
        >
          <Button asChild size="lg" className="w-full h-14 text-base font-bold rounded-2xl gap-2 shadow-lg shadow-primary/30">
            <Link to="/register">
              {t("onboarding.startButton")}
              <Arrow className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="text-sm text-muted-foreground hover:text-foreground transition">
            <Link to="/login">{t("onboarding.login")}</Link>
          </Button>
        </motion.div>
      </main>

      <footer className="p-4 text-center text-xs text-muted-foreground">
        © MicroLearn DZ
      </footer>
    </div>
  );
}
