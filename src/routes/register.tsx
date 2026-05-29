import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Pencil,
  Phone,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { authStore, type UserRole } from "@/lib/authStore";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "إنشاء حساب — MicroLearn DZ" },
      { name: "description", content: "أنشئ حسابك في MicroLearn DZ واختر دورك." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRtl = i18n.language === "ar";
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  const [step, setStep] = useState<"role" | "form" | "pending">("role");
  const [role, setRole] = useState<UserRole | null>(null);
  
  // Basic info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  
  // Teacher info
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("");
  const [diploma, setDiploma] = useState<string>("");
  const [idCard, setIdCard] = useState<string>("");

  const [loading, setLoading] = useState(false);

  const selectRole = (r: UserRole) => {
    setRole(r);
    setTimeout(() => setStep("form"), 300);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setter(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      toast.error(isRtl ? "يرجى ملء جميع الحقول الأساسية" : "Veuillez remplir tous les champs de base");
      return;
    }
    if (password.length < 6) {
      toast.error(isRtl ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل" : "Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    if (role === "teacher") {
      if (!phone || !subject || !level || !diploma || !idCard) {
        toast.error(isRtl ? "يرجى ملء جميع معلومات الأستاذ ورفع الملفات" : "Veuillez remplir toutes les informations d'enseignant et uploader les fichiers");
        return;
      }
    }

    setLoading(true);
    setTimeout(() => {
      const result = authStore.register({
        name,
        email,
        password,
        role,
        phone: role === "teacher" ? phone : undefined,
        subject: role === "teacher" ? subject : undefined,
        level: role === "teacher" ? level : undefined,
        diplomaUrl: role === "teacher" ? diploma : undefined,
        idCardUrl: role === "teacher" ? idCard : undefined,
      });
      
      setLoading(false);

      if (!result.success) {
        if (result.error === "email_exists") {
          toast.error(isRtl ? "هذا البريد الإلكتروني مسجل بالفعل" : "Cet email est déjà utilisé");
        }
        return;
      }

      if (role === "teacher") {
        setStep("pending");
      } else {
        toast.success(isRtl ? "تم إنشاء حسابك بنجاح!" : "Compte créé avec succès !");
        navigate({ to: "/feed" });
      }
    }, 700);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[var(--primary-glow)]/20 via-background to-[var(--mint)]/15 py-8">
      <header className="flex items-center justify-between px-6 pb-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="MicroLearn DZ" className="h-9 w-auto mix-blend-multiply" />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-lg mx-auto w-full">
        {step !== "pending" && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="size-20 rounded-full bg-white shadow-xl shadow-primary/20 flex items-center justify-center p-3 mb-6 shrink-0"
          >
            <img src={logo} alt="" className="w-full h-full object-contain mix-blend-multiply rounded-full" />
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {step === "role" ? (
            <motion.div
              key="role-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full"
            >
              <h1 className="text-2xl font-black mb-2 text-center">
                {isRtl ? "اختر دورك" : "Choisis ton rôle"}
              </h1>
              <p className="text-muted-foreground mb-8 text-center text-sm">
                {isRtl ? "كيف تريد استخدام MicroLearn DZ؟" : "Comment veux-tu utiliser MicroLearn DZ ?"}
              </p>

              <div className="grid grid-cols-2 gap-4">
                {/* Student Card */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => selectRole("student")}
                  className={`relative group rounded-3xl border-2 p-6 text-center transition-all duration-300 ${
                    role === "student"
                      ? "border-primary bg-primary/5 shadow-xl shadow-primary/20"
                      : "border-border bg-card hover:border-primary/40 hover:shadow-lg"
                  }`}
                >
                  <div className={`mx-auto size-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${
                    role === "student"
                      ? "bg-gradient-to-br from-primary to-[var(--primary-glow)] text-white shadow-lg"
                      : "bg-primary/10 text-primary group-hover:bg-primary/20"
                  }`}>
                    <GraduationCap className="size-8" />
                  </div>
                  <h3 className="font-bold text-lg mb-1">
                    {isRtl ? "طالب" : "Étudiant"}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isRtl ? "تعلّم وتابع تقدّمك" : "Apprends et suis ta progression"}
                  </p>
                </motion.button>

                {/* Teacher Card */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => selectRole("teacher")}
                  className={`relative group rounded-3xl border-2 p-6 text-center transition-all duration-300 ${
                    role === "teacher"
                      ? "border-[var(--gold)] bg-[var(--gold)]/5 shadow-xl shadow-[var(--gold)]/20"
                      : "border-border bg-card hover:border-[var(--gold)]/40 hover:shadow-lg"
                  }`}
                >
                  <div className={`mx-auto size-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${
                    role === "teacher"
                      ? "bg-gradient-to-br from-[var(--gold)] to-[var(--orange)] text-white shadow-lg"
                      : "bg-[var(--gold)]/10 text-[var(--gold)] group-hover:bg-[var(--gold)]/20"
                  }`}>
                    <Pencil className="size-8" />
                  </div>
                  <h3 className="font-bold text-lg mb-1">
                    {isRtl ? "أستاذ" : "Enseignant"}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isRtl ? "أنشئ دروساً وتابع طلابك" : "Crée des cours et suis tes élèves"}
                  </p>
                </motion.button>
              </div>
            </motion.div>
          ) : step === "form" ? (
            <motion.div
              key="form-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full"
            >
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => setStep("role")}
                  className="size-9 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition"
                >
                  {isRtl ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
                </button>
                <div>
                  <h1 className="text-xl font-black">
                    {isRtl ? "إنشاء حساب" : "Créer un compte"}
                  </h1>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    {role === "teacher" ? (
                      <>
                        <Pencil className="size-3" />
                        {isRtl ? "حساب أستاذ" : "Compte enseignant"}
                      </>
                    ) : (
                      <>
                        <GraduationCap className="size-3" />
                        {isRtl ? "حساب طالب" : "Compte étudiant"}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="w-full space-y-4 pb-12">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-bold">
                    {isRtl ? "الاسم الكامل" : "Nom complet"}
                  </Label>
                  <div className="relative">
                    <User className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isRtl ? "محمد بن علي" : "Mohammed Ben Ali"}
                      className="h-12 rounded-2xl ps-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-email" className="text-sm font-bold">
                    {isRtl ? "البريد الإلكتروني" : "Email"}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
                    <Input
                      id="reg-email"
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
                  <Label htmlFor="reg-password" className="text-sm font-bold">
                    {isRtl ? "كلمة المرور" : "Mot de passe"}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
                    <Input
                      id="reg-password"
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

                {role === "teacher" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-4 pt-4 border-t border-border"
                  >
                    <h3 className="font-bold text-lg text-[var(--gold)]">
                      {isRtl ? "معلومات الأستاذ" : "Informations de l'enseignant"}
                    </h3>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-bold">
                        {isRtl ? "رقم الهاتف" : "Numéro de téléphone"}
                      </Label>
                      <div className="relative">
                        <Phone className="absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0550 00 00 00"
                          className="h-12 rounded-2xl ps-10"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="subject" className="text-sm font-bold">
                          {isRtl ? "المادة" : "Matière"}
                        </Label>
                        <select
                          id="subject"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          className="flex h-12 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">{isRtl ? "اختر..." : "Choisir..."}</option>
                          <option value="math">{isRtl ? "رياضيات" : "Mathématiques"}</option>
                          <option value="physics">{isRtl ? "فيزياء" : "Physique"}</option>
                          <option value="science">{isRtl ? "علوم" : "Sciences"}</option>
                          <option value="arabic">{isRtl ? "عربية" : "Arabe"}</option>
                          <option value="french">{isRtl ? "فرنسية" : "Français"}</option>
                          <option value="english">{isRtl ? "إنجليزية" : "Anglais"}</option>
                          <option value="history">{isRtl ? "تاريخ وجغرافيا" : "Histoire/Géo"}</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="level" className="text-sm font-bold">
                          {isRtl ? "المستوى" : "Niveau"}
                        </Label>
                        <select
                          id="level"
                          value={level}
                          onChange={(e) => setLevel(e.target.value)}
                          className="flex h-12 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">{isRtl ? "اختر..." : "Choisir..."}</option>
                          <option value="primary">{isRtl ? "ابتدائي" : "Primaire"}</option>
                          <option value="middle">{isRtl ? "متوسط" : "Moyen"}</option>
                          <option value="high">{isRtl ? "ثانوي" : "Lycée"}</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label className="text-sm font-bold">
                          {isRtl ? "نسخة من الشهادة (صورة أو PDF)" : "Copie du diplôme (Image ou PDF)"}
                        </Label>
                        <div className="flex items-center gap-3">
                          <Button type="button" variant="outline" className="relative h-12 rounded-2xl overflow-hidden w-full bg-muted/50 border-dashed">
                            <input
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={(e) => handleFileUpload(e, setDiploma)}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <Upload className="size-4 me-2" />
                            {diploma ? (isRtl ? "تم الرفع ✓" : "Fichier uploadé ✓") : (isRtl ? "اختر ملفاً" : "Choisir un fichier")}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-bold">
                          {isRtl ? "نسخة من بطاقة التعريف (صورة)" : "Carte d'identité (Image)"}
                        </Label>
                        <div className="flex items-center gap-3">
                          <Button type="button" variant="outline" className="relative h-12 rounded-2xl overflow-hidden w-full bg-muted/50 border-dashed">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFileUpload(e, setIdCard)}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <Upload className="size-4 me-2" />
                            {idCard ? (isRtl ? "تم الرفع ✓" : "Fichier uploadé ✓") : (isRtl ? "اختر ملفاً" : "Choisir un fichier")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={loading}
                  className={`w-full h-14 text-base font-bold rounded-2xl gap-2 shadow-lg mt-6 ${
                    role === "teacher"
                      ? "bg-gradient-to-r from-[var(--gold)] to-[var(--orange)] text-white hover:opacity-95 shadow-[var(--gold)]/30"
                      : "shadow-primary/30"
                  }`}
                >
                  {loading
                    ? isRtl ? "جارٍ الإنشاء..." : "Création en cours..."
                    : role === "teacher" 
                      ? (isRtl ? "إرسال طلب التسجيل" : "Envoyer la demande")
                      : (isRtl ? "إنشاء الحساب" : "Créer le compte")}
                  {!loading && <Arrow className="size-5" />}
                </Button>

                <p className="text-center text-sm text-muted-foreground pt-2">
                  {isRtl ? "لديك حساب بالفعل؟ " : "Déjà un compte ? "}
                  <Link to="/login" className="text-primary font-bold hover:underline">
                    {isRtl ? "تسجيل الدخول" : "Se connecter"}
                  </Link>
                </p>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="pending-step"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full text-center space-y-6 py-12"
            >
              <div className="size-24 rounded-full bg-[var(--gold)]/10 text-[var(--gold)] flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="size-12" />
              </div>
              <h1 className="text-2xl font-black">
                {isRtl ? "تم استلام طلبك" : "Demande reçue"}
              </h1>
              <p className="text-muted-foreground leading-relaxed max-w-sm mx-auto">
                {isRtl 
                  ? "طلبك قيد المراجعة حالياً. ستتلقى إشعاراً بمجرد تفعيل حساب الأستاذ الخاص بك من قبل الإدارة." 
                  : "Votre demande est en cours d'examen. Vous serez notifié une fois votre compte validé par l'administration."}
              </p>
              
              <div className="pt-6">
                <Button asChild variant="outline" size="lg" className="rounded-2xl w-full max-w-xs mx-auto">
                  <Link to="/login">
                    {isRtl ? "العودة إلى تسجيل الدخول" : "Retour à la connexion"}
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
