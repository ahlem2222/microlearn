import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Crown,
  Plus,
  Star,
  TrendingUp,
  Users as UsersIcon,
  GraduationCap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { lessonsStore } from "@/lib/lessonsStore";
import { usersStore } from "@/lib/usersStore";
import { authStore } from "@/lib/authStore";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const off1 = lessonsStore.subscribe(() => setTick((t) => t + 1));
    const off2 = usersStore.subscribe(() => setTick((t) => t + 1));
    const off3 = authStore.subscribe(() => setTick((t) => t + 1));
    return () => {
      off1();
      off2();
      off3();
    };
  }, []);

  const lessons = useMemo(() => lessonsStore.list(), [tick]);
  const users = useMemo(() => usersStore.list(), [tick]);
  const allAccounts = useMemo(() => authStore.getAllUsers(), [tick]);

  const totalStars = users.reduce((s, u) => s + u.stars, 0);
  const premiumCount = users.filter((u) => u.premium).length;
  const customCount = lessonsStore.listCustom().length;

  const approvedTeachers = allAccounts.filter(u => u.role === "teacher" && u.status === "approved").length;
  const pendingTeachers = allAccounts.filter(u => u.role === "teacher" && u.status === "pending").length;

  const bySubject = lessons.reduce<Record<string, number>>((acc, l) => {
    acc[l.subject] = (acc[l.subject] ?? 0) + 1;
    return acc;
  }, {});

  const byLevel = lessons.reduce<Record<string, number>>((acc, l) => {
    acc[l.level] = (acc[l.level] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto" dir="rtl">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">لوحة التحكم</h1>
          <p className="text-sm text-muted-foreground">
            نظرة عامة على نشاط المنصة
          </p>
        </div>
        <Button asChild size="lg" className="rounded-2xl">
          <Link to="/admin/lessons/new">
            <Plus className="size-4" /> درس جديد
          </Link>
        </Button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard
          label="عدد الأساتذة"
          value={approvedTeachers}
          hint={pendingTeachers > 0 ? <span className="text-orange-500 font-bold">{pendingTeachers} طلب في الانتظار</span> : "لا توجد طلبات معلقة"}
          icon={<GraduationCap className="size-5" />}
          gradient="from-indigo-500 to-purple-400"
        />
        <StatCard
          label="إجمالي الدروس"
          value={lessons.length}
          hint={`${customCount} درس مضاف`}
          icon={<BookOpen className="size-5" />}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatCard
          label="عدد الطلاب"
          value={users.length}
          hint="حساب نشط"
          icon={<UsersIcon className="size-5" />}
          gradient="from-emerald-500 to-teal-400"
        />
        <StatCard
          label="مشتركو Premium"
          value={premiumCount}
          hint={`${Math.round((premiumCount / Math.max(users.length, 1)) * 100)}% من المستخدمين`}
          icon={<Crown className="size-5" />}
          gradient="from-yellow-500 to-orange-400"
        />
        <StatCard
          label="مجموع النجوم"
          value={totalStars.toLocaleString()}
          hint="موزّعة على الكل"
          icon={<Star className="size-5" />}
          gradient="from-rose-500 to-pink-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 rounded-3xl">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="size-4" /> الدروس حسب المادة
          </h3>
          <div className="space-y-2">
            {Object.entries(bySubject).map(([key, count]) => (
              <Bar key={key} label={subjectLabel(key)} value={count} max={lessons.length} />
            ))}
            {lessons.length === 0 && (
              <p className="text-sm text-muted-foreground">لا توجد دروس بعد</p>
            )}
          </div>
        </Card>

        <Card className="p-5 rounded-3xl">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="size-4" /> الدروس حسب المستوى
          </h3>
          <div className="space-y-2">
            {Object.entries(byLevel).map(([key, count]) => (
              <Bar key={key} label={levelLabel(key)} value={count} max={lessons.length} />
            ))}
            {lessons.length === 0 && (
              <p className="text-sm text-muted-foreground">لا توجد دروس بعد</p>
            )}
          </div>
        </Card>
      </div>

      <Card className="p-5 rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">آخر المستخدمين</h3>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link to="/admin/users">عرض الكل</Link>
          </Button>
        </div>
        <div className="divide-y divide-border">
          {[...users]
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, 5)
            .map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-full bg-gradient-to-br from-primary to-[var(--primary-glow)] flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {u.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{u.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {u.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {u.premium && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--gold)]/15 text-[var(--gold-foreground)] font-bold">
                      Premium
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Star className="size-3 fill-[var(--gold)] text-[var(--gold)]" />
                    {u.stars}
                  </span>
                </div>
              </div>
            ))}
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  gradient,
}: {
  label: string;
  value: number | string;
  hint?: React.ReactNode;
  icon: React.ReactNode;
  gradient: string;
}) {
  return (
    <Card className="p-4 rounded-3xl overflow-hidden relative">
      <div
        className={`absolute -top-6 -end-6 size-24 rounded-full bg-gradient-to-br ${gradient} opacity-20`}
      />
      <div className="relative space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{label}</span>
          <span
            className={`size-8 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center`}
          >
            {icon}
          </span>
        </div>
        <div className="text-2xl font-black">{value}</div>
        {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
      </div>
    </Card>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-[var(--primary-glow)] rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function subjectLabel(s: string) {
  const map: Record<string, string> = {
    math: "رياضيات",
    french: "فرنسية",
    arabic: "عربية",
    english: "إنجليزية",
    science: "علوم",
    history: "تاريخ",
  };
  return map[s] ?? s;
}

function levelLabel(s: string) {
  const map: Record<string, string> = {
    primary: "الابتدائي",
    middle: "الإعدادي",
    high: "الثانوي",
  };
  return map[s] ?? s;
}
