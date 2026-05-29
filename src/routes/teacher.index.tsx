import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Eye,
  Plus,
  TrendingUp,
  Users as UsersIcon,
  Video,
  ExternalLink,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { lessonsStore } from "@/lib/lessonsStore";
import { authStore } from "@/lib/authStore";
import { viewsStore } from "@/lib/viewsStore";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";
import { IconRenderer } from "@/components/IconRenderer";
import { Badge } from "@/components/ui/badge";
import { SUBJECT_COLORS } from "@/data/lessons";

export const Route = createFileRoute("/teacher/")({
  component: TeacherDashboard,
});

function TeacherDashboard() {
  const [tick, setTick] = useState(0);
  const user = authStore.currentUser();

  useEffect(() => {
    const off = lessonsStore.subscribe(() => setTick((t) => t + 1));
    return off;
  }, []);

  const lessons = useMemo(() => lessonsStore.list(), [tick]);
  const customLessons = useMemo(() => lessonsStore.listCustom(), [tick]);
  const studentCount = authStore.getUsersByRole("student").length;
  const totalViews = useMemo(() => viewsStore.getTotalViews(), [tick]);
  
  // Stats
  const publishedLessons = lessons.filter(l => l.status !== "draft");
  const draftLessons = lessons.filter(l => l.status === "draft");
  const totalQuizzes = lessons.reduce((acc, l) => acc + l.quiz.length, 0);

  // Latest 3 custom lessons or fallback to any lessons if custom is empty
  const latestLessons = useMemo(() => {
    const source = customLessons.length > 0 ? customLessons : lessons;
    return [...source].reverse().slice(0, 3);
  }, [customLessons, lessons]);

  const bySubject = lessons.reduce<Record<string, number>>((acc, l) => {
    acc[l.subject] = (acc[l.subject] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto" dir="rtl">
      {/* Welcome header */}
      <header className="flex items-center justify-between flex-wrap gap-4 bg-card p-5 md:p-6 rounded-3xl border border-border shadow-sm relative overflow-hidden">
        <div className="absolute top-0 end-0 size-64 bg-gradient-to-br from-[var(--gold)]/10 to-[var(--orange)]/10 rounded-full blur-3xl -z-10" />
        <div className="z-10">
          <h1 className="text-2xl font-black flex items-center gap-2 mb-1">
            أهلاً يا أستاذ {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            لوحة التحكم الخاصة بك لمتابعة الدروس وإحصائيات التفاعل.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-2xl bg-gradient-to-r from-[var(--gold)] to-[var(--orange)] text-white hover:opacity-95 shadow-lg shadow-[var(--gold)]/20 z-10">
          <Link to="/teacher/courses/new">
            <Plus className="size-4 me-2" /> إضافة فيديو جديد
          </Link>
        </Button>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="إجمالي المشاهدات"
          value={totalViews.toLocaleString()}
          hint="عبر جميع دروسك"
          icon={<Eye className="size-5" />}
          gradient="from-blue-500 to-cyan-400"
        />
        <StatCard
          label="الدروس المنشورة"
          value={publishedLessons.length}
          hint={`${draftLessons.length} مسودة غير منشورة`}
          icon={<BookOpen className="size-5" />}
          gradient="from-[var(--gold)] to-[var(--orange)]"
        />
        <StatCard
          label="عدد الطلاب"
          value={studentCount}
          hint="إجمالي المسجلين بالمنصة"
          icon={<UsersIcon className="size-5" />}
          gradient="from-emerald-500 to-teal-400"
        />
        <StatCard
          label="كويزات وأسئلة"
          value={totalQuizzes}
          hint="أسئلة تقييمية مضافة"
          icon={<TrendingUp className="size-5" />}
          gradient="from-violet-500 to-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Lessons */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">أحدث الدروس</h2>
            <Button asChild variant="link" size="sm" className="text-muted-foreground hover:text-foreground">
              <Link to="/teacher/courses">عرض الكل</Link>
            </Button>
          </div>
          
          <div className="space-y-3">
            {latestLessons.map((l) => {
              const views = viewsStore.getViews(l.id);
              return (
                <Card key={l.id} className="p-3 rounded-2xl flex flex-col sm:flex-row gap-3 hover:shadow-md transition bg-card/50 hover:bg-card">
                  <div className="size-16 sm:size-20 rounded-xl overflow-hidden relative shrink-0 border border-border">
                    <img
                      src={getLessonThumbnail(l)}
                      alt={l.title.ar}
                      className="w-full h-full object-cover absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <IconRenderer name={l.emoji || "Video"} className="size-6 text-white drop-shadow-md" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-bold truncate text-base">{l.title.ar}</h3>
                      {l.status === "draft" && (
                        <Badge variant="outline" className="text-[10px] shrink-0 text-muted-foreground">مسودة</Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate mb-2">
                      {l.description.ar}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-medium">
                      <span className="flex items-center gap-1 text-blue-500">
                        <Eye className="size-3" /> {views.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-500">
                        <Video className="size-3" /> {l.segments.length}
                      </span>
                      <Badge className={`${SUBJECT_COLORS[l.subject]} border-0 text-[10px] py-0 h-4`}>
                        {subjectLabel(l.subject)}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-end sm:justify-center sm:px-2">
                    <Button asChild size="icon" variant="ghost" className="rounded-xl size-9 bg-accent/50 hover:bg-accent text-primary">
                      <Link to="/teacher/courses/$lessonId" params={{ lessonId: l.id }}>
                        <ExternalLink className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              );
            })}
            {latestLessons.length === 0 && (
              <div className="text-center p-8 text-muted-foreground border-2 border-dashed border-border rounded-2xl">
                لا توجد دروس حالياً
              </div>
            )}
          </div>
        </div>

        {/* Lessons by subject */}
        <div className="space-y-4">
          <h2 className="font-bold text-lg">توزيع المواد</h2>
          <Card className="p-5 rounded-3xl">
            <div className="space-y-3">
              {Object.entries(bySubject).map(([key, count]) => (
                <Bar key={key} label={subjectLabel(key)} value={count} max={lessons.length} />
              ))}
              {lessons.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">لا توجد دروس بعد</p>
              )}
            </div>
          </Card>
        </div>
      </div>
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
  hint?: string;
  icon: React.ReactNode;
  gradient: string;
}) {
  return (
    <Card className="p-4 rounded-3xl overflow-hidden relative border-border/60 hover:border-border transition-colors">
      <div
        className={`absolute -top-6 -end-6 size-24 rounded-full bg-gradient-to-br ${gradient} opacity-[0.15]`}
      />
      <div className="relative space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground">{label}</span>
          <span
            className={`size-8 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-sm`}
          >
            {icon}
          </span>
        </div>
        <div className="text-2xl font-black tabular-nums">{value}</div>
        {hint && <div className="text-[11px] text-muted-foreground/80">{hint}</div>}
      </div>
    </Card>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
        <span>{label}</span>
        <span className="text-muted-foreground">{value}</span>
      </div>
      <div className="h-2 bg-accent rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[var(--gold)] to-[var(--orange)] rounded-full transition-all duration-500 ease-out"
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
