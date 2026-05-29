import { useEffect, useState } from "react";
import { createFileRoute, Link, Outlet, useRouter, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Users,
} from "lucide-react";
import { authStore } from "@/lib/authStore";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/teacher")({
  component: TeacherLayout,
});

const NAV = [
  { to: "/teacher", label: "لوحة التحكم", labelFr: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { to: "/teacher/courses", label: "دروسي", labelFr: "Mes cours", icon: BookOpen, exact: true },
  { to: "/teacher/courses/new", label: "إنشاء درس", labelFr: "Créer", icon: Plus, exact: false },
];

function TeacherLayout() {
  const router = useRouter();
  const [user, setUser] = useState(authStore.currentUser());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(authStore.currentUser());
    setReady(true);
    const unsub = authStore.subscribe(() => setUser(authStore.currentUser()));
    return unsub;
  }, []);

  if (!ready) return null;

  // If not logged in, not a teacher, or not approved, redirect/block
  if (!user || user.role !== "teacher" || user.status !== "approved") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 px-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto size-20 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
            <Pencil className="size-10 text-white/60" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            مساحة الأساتذة المعتمدين فقط
          </h1>
          <p className="text-sm text-white/60">
            يجب تسجيل الدخول كأستاذ معتمد للوصول إلى هذه الصفحة. إذا كان حسابك قيد المراجعة، يرجى الانتظار.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <Button asChild variant="outline" className="rounded-2xl border-white/20 text-white hover:bg-white/10">
              <Link to="/login">تسجيل الدخول</Link>
            </Button>
            <Button asChild className="rounded-2xl bg-gradient-to-r from-[var(--gold)] to-[var(--orange)]">
              <Link to="/register">إنشاء حساب</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <TeacherShell user={user} />;
}

function TeacherShell({ user }: { user: NonNullable<ReturnType<typeof authStore.currentUser>> }) {
  const router = useRouter();
  const location = useLocation();

  const isActive = (to: string, exact: boolean) =>
    exact ? location.pathname === `/MicroLearn${to}` || location.pathname === `/MicroLearn${to}/` : location.pathname.includes(to.replace("/teacher", ""));

  const logout = () => {
    authStore.logout();
    router.navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-28" dir="rtl">
      {/* Top header */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logo} alt="MicroLearn DZ" className="h-8 w-auto mix-blend-multiply" />
            <div className="hidden sm:block">
              <div className="text-sm font-bold">مرحباً، {user.name} 👋</div>
              <div className="text-xs text-muted-foreground">لوحة تحكم الأستاذ</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="rounded-xl gap-1.5">
              <Link to="/feed">
                <ExternalLink className="size-3.5" />
                <span className="hidden sm:inline">عرض الموقع</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="min-w-0">
        <Outlet />
      </main>

      {/* Bottom navbar */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3">
        <div className="flex items-center gap-1 bg-card/95 backdrop-blur-xl border border-border rounded-full shadow-2xl p-1.5">
          <div className="size-9 rounded-full bg-gradient-to-br from-[var(--gold)] to-[var(--orange)] flex items-center justify-center text-white font-black text-sm shrink-0 ms-1">
            {user.name.charAt(0)}
          </div>

          {NAV.map((item) => {
            const active = isActive(item.to, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition ${
                  active
                    ? "bg-gradient-to-r from-[var(--gold)] to-[var(--orange)] text-white shadow"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}

          <div className="w-px h-6 bg-border mx-1" />

          <button
            onClick={logout}
            title="تسجيل خروج"
            className="size-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}
