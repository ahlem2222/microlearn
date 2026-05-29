import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { LessonForm } from "@/components/admin/LessonForm";
import { lessonsStore } from "@/lib/lessonsStore";
import type { Lesson } from "@/data/lessons";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/teacher/courses/$lessonId")({
  component: TeacherEditLessonPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <Link to="/teacher/courses" className="text-primary underline">
        الدرس غير موجود — رجوع
      </Link>
    </div>
  ),
});

function TeacherEditLessonPage() {
  const router = useRouter();
  const { lessonId } = Route.useParams();
  const lesson = lessonsStore.get(lessonId);

  if (!lesson) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">الدرس غير موجود.</p>
        <Link to="/teacher/courses" className="text-primary">
          العودة للقائمة
        </Link>
      </div>
    );
  }

  const onSave = (next: Lesson) => {
    lessonsStore.update(lessonId, next);
    toast.success("تم حفظ التعديلات ✅");
    router.navigate({ to: "/teacher/courses" });
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6" dir="rtl">
      <div>
        <Link
          to="/teacher/courses"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowRight className="size-4" />
          العودة إلى دروسي
        </Link>
        <h1 className="text-2xl font-bold mb-1">تعديل الدرس</h1>
        <p className="text-sm text-muted-foreground">{lesson.title.ar}</p>
      </div>

      <LessonForm
        initial={lesson}
        onSubmit={onSave}
        onCancel={() => router.navigate({ to: "/teacher/courses" })}
      />
    </div>
  );
}
