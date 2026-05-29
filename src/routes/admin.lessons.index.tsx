import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Video,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { lessonsStore } from "@/lib/lessonsStore";
import { SUBJECT_COLORS } from "@/data/lessons";
import { toast } from "sonner";
import { getLessonThumbnail } from "@/components/admin/wizard/StepInfo";
import { IconRenderer } from "@/components/IconRenderer";

export const Route = createFileRoute("/admin/lessons/")({
  component: LessonsList,
});

function LessonsList() {
  const [tick, setTick] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsub = lessonsStore.subscribe(() => setTick((t) => t + 1));
    return () => {
      unsub();
    };
  }, []);

  const lessons = useMemo(() => lessonsStore.list(), [tick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lessons;
    return lessons.filter(
      (l) =>
        l.title.ar.toLowerCase().includes(q) ||
        l.title.fr.toLowerCase().includes(q) ||
        l.title.en.toLowerCase().includes(q),
    );
  }, [lessons, search]);

  const remove = (id: string, title: string) => {
    lessonsStore.remove(id);
    toast.success(`تم حذف الدرس: ${title}`);
  };

  const resetAll = () => {
    lessonsStore.resetAll();
    toast.success("تمت استعادة الدروس الافتراضية");
  };

  return (
    <div className="p-6 space-y-5 max-w-6xl mx-auto" dir="rtl">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">إدارة الدروس</h1>
          <p className="text-sm text-muted-foreground">
            {lessons.length} درس · {lessonsStore.listCustom().length} مضاف يدوياً
          </p>
        </div>
        <div className="flex gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="rounded-2xl">
                <RotateCcw className="size-4" /> استعادة
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent dir="rtl" className="rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle>استعادة الدروس الافتراضية؟</AlertDialogTitle>
                <AlertDialogDescription>
                  سيتم حذف كل الدروس المضافة وإرجاع الدروس المحذوفة. لا يمكن التراجع.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                <AlertDialogAction onClick={resetAll}>استعادة</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button asChild size="lg" className="rounded-2xl">
            <Link to="/admin/lessons/new">
              <Plus className="size-4" /> درس جديد
            </Link>
          </Button>
        </div>
      </header>

      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث في الدروس..."
          className="ps-10 h-11 rounded-2xl"
        />
      </div>

      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              <Search className="size-12 mx-auto mb-3 opacity-20" />
              <p>لا توجد دروس مطابقة</p>
            </div>
          )}
          {filtered.map((l) => (
            <div key={l.id} className="p-3 flex items-center gap-3 hover:bg-accent/40 transition">
              <div
                className={`size-14 rounded-2xl overflow-hidden relative shrink-0 border border-border shadow-sm`}
              >
                <img
                  src={getLessonThumbnail(l)}
                  alt={l.title.ar}
                  className="w-full h-full object-cover absolute inset-0"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-2xl text-white drop-shadow-md">
                  <IconRenderer name={l.emoji || "Video"} className="size-6" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{l.title.ar}</div>
                <div className="text-xs text-muted-foreground truncate">
                  {l.description.ar}
                </div>
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <Badge className={`${SUBJECT_COLORS[l.subject]} border-0 text-[10px]`}>
                    {subjectLabel(l.subject)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {levelLabel(l.level)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    السنة {l.grade}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] flex items-center gap-1">
                    <Video className="size-3" /> {l.segments.length}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] flex items-center gap-1">
                    <HelpCircle className="size-3" /> {l.quiz.length}
                  </Badge>
                  {!lessonsStore.isSeed(l.id) && (
                    <Badge className="text-[10px] bg-emerald-500/15 text-emerald-700 border-0">
                      مضاف
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  asChild
                  size="icon"
                  variant="ghost"
                  className="rounded-xl size-9"
                  title="معاينة"
                >
                  <Link to="/lesson/$lessonId" params={{ lessonId: l.id }}>
                    <ExternalLink className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="icon"
                  variant="ghost"
                  className="rounded-xl size-9"
                  title="تعديل"
                >
                  <Link to="/admin/lessons/$lessonId" params={{ lessonId: l.id }}>
                    <Pencil className="size-4" />
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-xl size-9 hover:text-destructive hover:bg-destructive/10"
                      title="حذف"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent dir="rtl" className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف الدرس؟</AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف "{l.title.ar}". يمكنك استعادته لاحقاً عبر زر «استعادة».
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove(l.id, l.title.ar)}>
                        حذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      </Card>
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
    middle: "المتوسط",
    high: "الثانوي",
  };
  return map[s] ?? s;
}
