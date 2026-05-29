import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, Outlet, useRouter, useLocation } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  LogOut,
  Shield,
  Users,
  GraduationCap,
} from "lucide-react";
import { adminAuth, ADMIN_PASSWORD } from "@/lib/adminAuth";
import { authStore } from "@/lib/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "الرئيسية", icon: BarChart3, exact: true },
  { to: "/admin/lessons", label: "الدروس", icon: BookOpen, exact: false },
  { to: "/admin/users", label: "المستخدمون", icon: Users, exact: false },
  { to: "/admin/teachers", label: "الأساتذة", icon: GraduationCap, exact: false, badgeKey: "pendingTeachers" },
];


function AdminLayout() {
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAuthed(adminAuth.isAuthenticated());
    setReady(true);
    const unsub = adminAuth.subscribe(() => setAuthed(adminAuth.isAuthenticated()));
    return () => {
      unsub();
    };
  }, []);

  if (!ready) return null;

  if (!authed) return <LoginGate />;

  return <AdminShell />;
}

function LoginGate() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (adminAuth.login(password)) {
      toast.success("مرحباً يا Admin 👑");
    } else {
      setError("كلمة السر غير صحيحة");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 px-4">
      <Card className="w-full max-w-sm p-6 rounded-3xl space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto size-14 rounded-2xl bg-gradient-to-br from-[var(--gold)] to-[var(--orange)] flex items-center justify-center text-white shadow-lg">
            <Shield className="size-7" />
          </div>
          <h1 className="text-xl font-bold">لوحة تحكم Admin</h1>
          <p className="text-sm text-muted-foreground">
            أدخل كلمة السر للمتابعة
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <Input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            placeholder="••••••••"
            className="h-12 rounded-2xl text-base"
            autoFocus
          />
          {error && (
            <p className="text-xs text-destructive">{error}</p>
          )}
          <Button type="submit" size="lg" className="w-full rounded-2xl h-12">
            دخول
          </Button>
        </form>

        <div className="text-[11px] text-muted-foreground text-center space-y-1 border-t border-border pt-3">
          <p>كلمة السر الافتراضية للتجربة:</p>
          <code className="px-2 py-0.5 rounded bg-muted font-mono">
            {ADMIN_PASSWORD}
          </code>
        </div>

        <Link
          to="/feed"
          className="block text-center text-sm text-muted-foreground hover:text-foreground"
        >
          ← العودة إلى التطبيق
        </Link>
      </Card>
    </div>
  );
}

function AdminShell() {
  const router = useRouter();
  const location = useLocation();
  const [pendingTeachers, setPendingTeachers] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      const all = authStore.getAllUsers();
      setPendingTeachers(all.filter(u => u.role === "teacher" && u.status === "pending").length);
    };
    updateCount();
    const unsub = authStore.subscribe(updateCount);
    return unsub;
  }, []);

  const isActive = (to: string, exact: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const logout = () => {
    adminAuth.logout();
    router.navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-28" dir="rtl">
      <main className="min-w-0">
        <Outlet />
      </main>

      {/* Floating bottom navbar */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3">
        <div className="flex items-center gap-1 bg-card/95 backdrop-blur-xl border border-border rounded-full shadow-2xl p-1.5">
          <div className="size-9 rounded-full bg-gradient-to-br from-primary to-[var(--primary-glow)] flex items-center justify-center text-primary-foreground font-black text-sm shrink-0 ms-1">
            M
          </div>

          {NAV.map((item) => {
            const active = isActive(item.to, item.exact);
            const Icon = item.icon;
            const badgeCount = item.badgeKey === "pendingTeachers" ? pendingTeachers : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
                {badgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm ring-2 ring-background">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="w-px h-6 bg-border mx-1" />

          <Link
            to="/feed"
            title="عرض الموقع"
            className="size-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground transition"
          >
            <ExternalLink className="size-4" />
          </Link>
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

