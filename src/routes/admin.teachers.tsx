import { useState, useEffect, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, UserCheck, UserX, Clock, Eye, FileText, Image as ImageIcon } from "lucide-react";
import { authStore, type AuthUser } from "@/lib/authStore";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/teachers")({
  component: AdminTeachers,
});

function AdminTeachers() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [search, setSearch] = useState("");

  const refresh = () => setUsers(authStore.getAllUsers());

  useEffect(() => {
    refresh();
    const unsub = authStore.subscribe(refresh);
    return unsub;
  }, []);

  const teachers = useMemo(() => users.filter((u) => u.role === "teacher"), [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.teacherDetails?.phone?.includes(q) ||
        u.teacherDetails?.subject?.toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const handleStatusChange = (id: string, name: string, status: "approved" | "rejected") => {
    authStore.updateUserStatus(id, status);
    toast.success(`تم ${status === "approved" ? "قبول" : "رفض"} الأستاذ ${name}`);
  };

  const pending = filtered.filter(t => t.status === "pending");
  const others = filtered.filter(t => t.status !== "pending");

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto" dir="rtl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">طلبات الأساتذة</h1>
          <p className="text-sm text-muted-foreground mt-1">
            مراجعة واعتماد طلبات الانضمام للأساتذة
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم، الإيميل، المادة..."
            className="ps-10 h-11 rounded-2xl bg-card border-border shadow-sm w-full"
          />
        </div>
      </header>

      <div className="space-y-6">
        <section>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="size-5 text-amber-500" />
            طلبات قيد المراجعة ({pending.length})
          </h2>
          
          {pending.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground bg-card rounded-3xl border border-dashed border-border">
              لا توجد طلبات جديدة معلقة
            </div>
          ) : (
            <div className="grid gap-4">
              {pending.map((t) => (
                <TeacherCard key={t.id} user={t} onStatusChange={handleStatusChange} />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 mt-8">
            <UserCheck className="size-5 text-muted-foreground" />
            الأساتذة المعتمدين والمرفوضين ({others.length})
          </h2>
          
          <div className="grid gap-4 opacity-80">
            {others.map((t) => (
              <TeacherCard key={t.id} user={t} onStatusChange={handleStatusChange} />
            ))}
            {others.length === 0 && (
              <div className="p-4 text-center text-xs text-muted-foreground">
                لا يوجد سجل سابق
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function TeacherCard({ user, onStatusChange }: { user: AuthUser, onStatusChange: (id: string, name: string, status: "approved" | "rejected") => void }) {
  const t = user.teacherDetails;
  
  return (
    <Card className={`p-4 rounded-3xl transition-all ${user.status === "pending" ? "border-amber-500/30 bg-amber-500/5 shadow-md" : ""}`}>
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-lg truncate">{user.name}</h3>
              {user.status === "pending" && <Badge variant="outline" className="border-amber-500 text-amber-500 bg-amber-500/10">قيد المراجعة</Badge>}
              {user.status === "approved" && <Badge className="bg-emerald-500 text-white">معتمد</Badge>}
              {user.status === "rejected" && <Badge variant="destructive">مرفوض</Badge>}
            </div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
            <div className="text-sm text-muted-foreground mt-1" dir="ltr">{t?.phone}</div>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="text-muted-foreground w-16">المادة:</span>
              <span className="font-medium">{t?.subject || "غير محدد"}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground w-16">المستوى:</span>
              <span className="font-medium">{t?.level || "غير محدد"}</span>
            </div>
            <div className="flex gap-2 items-center">
              <span className="text-muted-foreground w-16">الملفات:</span>
              <div className="flex gap-2">
                <DocumentViewer title="الشهادة" url={t?.diplomaUrl} icon={<FileText className="size-3" />} />
                <DocumentViewer title="الهوية" url={t?.idCardUrl} icon={<ImageIcon className="size-3" />} />
              </div>
            </div>
            {user.status === "approved" && (
              <div className="flex gap-2 pt-1 border-t border-border/50">
                <span className="text-muted-foreground w-16">الدروس:</span>
                <span className="font-medium text-emerald-600 bg-emerald-500/10 px-2 rounded-full">0 درس منشور</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 shrink-0 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-border">
          {user.status !== "approved" && (
            <Button
              onClick={() => onStatusChange(user.id, user.name, "approved")}
              className="flex-1 md:flex-none rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white gap-2"
            >
              <UserCheck className="size-4" />
              <span className="md:hidden lg:inline">اعتماد</span>
            </Button>
          )}
          
          {user.status !== "rejected" && (
            <Button
              onClick={() => onStatusChange(user.id, user.name, "rejected")}
              variant="destructive"
              className="flex-1 md:flex-none rounded-xl gap-2"
            >
              <UserX className="size-4" />
              <span className="md:hidden lg:inline">{user.status === "approved" ? "إلغاء الصلاحية" : "رفض"}</span>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function DocumentViewer({ title, url, icon }: { title: string, url?: string, icon: React.ReactNode }) {
  if (!url) return <span className="text-xs text-muted-foreground">لا يوجد</span>;
  
  const isPdf = url.startsWith("data:application/pdf");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-6 px-2 text-xs rounded-lg gap-1 border-primary/20 text-primary hover:bg-primary/10">
          {icon} {title}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col rounded-3xl" dir="rtl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 bg-muted rounded-2xl overflow-hidden relative border border-border">
          {isPdf ? (
            <iframe src={url} className="w-full h-full border-0" title={title} />
          ) : (
            <div className="w-full h-full overflow-auto flex items-center justify-center p-4">
              <img src={url} alt={title} className="max-w-full max-h-full object-contain shadow-lg" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
