import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { authStore } from "@/lib/authStore";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — MicroLearn DZ" },
      { name: "description", content: "سجّل الدخول إلى حسابك في MicroLearn DZ." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRtl = i18n.language === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error(isRtl ? "يرجى ملء جميع الحقول" : "Veuillez remplir tous les champs");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const result = authStore.login(email, password);
      setLoading(false);

      if (!result.success) {
        if (result.error === "user_not_found") {
          toast.error(isRtl ? "لم يتم العثور على هذا الحساب" : "Compte introuvable");
        } else if (result.error === "wrong_password") {
          toast.error(isRtl ? "كلمة المرور غير صحيحة" : "Mot de passe incorrect");
        }
        return;
      }

      if (result.user?.role === "teacher") {
        if (result.user.status === "pending") {
          authStore.logout(); // Don't let them stay logged in
          toast.error(isRtl ? "حسابك قيد المراجعة من قبل الإدارة." : "Votre compte est en cours de vérification par l'administrateur.");
          return;
        }
        if (result.user.status === "rejected") {
          authStore.logout();
          toast.error(isRtl ? "تم رفض طلبك. يرجى التواصل مع الإدارة." : "Votre demande a été refusée. Contactez l'administrateur.");
          return;
        }
      }

      toast.success(isRtl ? "أهلاً بعودتك!" : "Bon retour !");

      // Redirect based on role
      if (result.user?.role === "teacher") {
        navigate({ to: "/teacher" });
      } else {
        navigate({ to: "/feed" });
      }
    }, 700);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[var(--primary-glow)]/20 via-background to-[var(--mint)]/15">
      <header className="flex items-center justify-between p-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="MicroLearn DZ" className="h-9 w-auto mix-blend-multiply" />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-md mx-auto w-full">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="size-24 rounded-full bg-white shadow-xl shadow-primary/20 flex items-center justify-center p-3 mb-6"
        >
          <img src={logo} alt="" className="w-full h-full object-contain mix-blend-multiply rounded-full" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-black mb-2 text-center"
        >
          {isRtl ? "أهلاً بعودتك!" : "Bon retour !"}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground mb-8 text-center"
        >
          {isRtl ? "سجّل دخولك لمتابعة التعلّم" : "Connecte-toi pour continuer"}
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit}
          className="w-full space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-bold">
              {isRtl ? "البريد الإلكتروني" : "Email"}
            </Label>
            <div className="relative">
              <Mail className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 rounded-2xl ps-10"
                dir="ltr"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-bold">
              {isRtl ? "كلمة المرور" : "Mot de passe"}
            </Label>
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-12 rounded-2xl ps-10 pe-10"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-muted-foreground hover:text-foreground"
              >
                {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" className="text-xs text-primary hover:underline">
              {isRtl ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}
            </button>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="w-full h-14 text-base font-bold rounded-2xl gap-2 shadow-lg shadow-primary/30"
          >
            {loading
              ? isRtl ? "جارٍ الدخول..." : "Connexion..."
              : isRtl ? "تسجيل الدخول" : "Se connecter"}
            {!loading && <Arrow className="size-5" />}
          </Button>

          <p className="text-center text-sm text-muted-foreground pt-2">
            {isRtl ? "ليس لديك حساب؟ " : "Pas de compte ? "}
            <Link to="/register" className="text-primary font-bold hover:underline">
              {isRtl ? "إنشاء حساب" : "Créer un compte"}
            </Link>
          </p>
        </motion.form>
      </main>

      <footer className="p-4 text-center text-xs text-muted-foreground">
        © MicroLearn DZ
      </footer>
    </div>
  );
}
