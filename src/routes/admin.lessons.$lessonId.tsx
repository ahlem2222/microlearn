import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { LessonForm } from "@/components/admin/LessonForm";
import { lessonsStore } from "@/lib/lessonsStore";
import type { Lesson } from "@/data/lessons";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/lessons/$lessonId")({
  component: EditLessonPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <Link to="/admin/lessons" className="text-primary underline">
        الدرس غير موجود — رجوع
      </Link>
    </div>
  ),
});

function EditLessonPage() {
  const router = useRouter();
  const { lessonId } = Route.useParams();
  const lesson = lessonsStore.get(lessonId);

  if (!lesson) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">الدرس غير موجود.</p>
        <Link to="/admin/lessons" className="text-primary">
          العودة للقائمة
        </Link>
      </div>
    );
  }

  const onSave = (next: Lesson) => {
    lessonsStore.update(lessonId, next);
    toast.success("تم حفظ التعديلات ✅");
    router.navigate({ to: "/admin/lessons" });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto" dir="rtl">
      <h1 className="text-2xl font-bold mb-1">تعديل الدرس</h1>
      <p className="text-sm text-muted-foreground mb-5">{lesson.title.ar}</p>
      <LessonForm
        initial={lesson}
        onSubmit={onSave}
        onCancel={() => router.navigate({ to: "/admin/lessons" })}
      />
    </div>
  );
}
