import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Crown, Search, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { usersStore } from "@/lib/usersStore";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  component: UsersList,
});

function UsersList() {
  const [tick, setTick] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsub = usersStore.subscribe(() => setTick((t) => t + 1));
    return () => {
      unsub();
    };
  }, []);

  const users = useMemo(() => usersStore.list(), [tick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [users, search]);

  return (
    <div className="p-6 space-y-5 max-w-6xl mx-auto" dir="rtl">
      <header>
        <h1 className="text-2xl font-bold">المستخدمون</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} حساب · {users.filter((u) => u.premium).length} Premium
        </p>
      </header>

      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو الإيميل..."
          className="ps-10 h-11 rounded-2xl"
        />
      </div>

      <Card className="rounded-3xl overflow-hidden">
        <div className="divide-y divide-border">
          {filtered.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              لا يوجد مستخدمون مطابقون
            </div>
          )}
          {filtered.map((u) => (
            <div
              key={u.id}
              className="p-4 flex items-center gap-3 hover:bg-accent/40 transition flex-wrap"
            >
              <div className="size-11 rounded-full bg-gradient-to-br from-primary to-[var(--primary-glow)] flex items-center justify-center text-white font-bold shrink-0">
                {u.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate flex items-center gap-2">
                  {u.name}
                  {u.premium && (
                    <Crown className="size-3.5 text-[var(--gold)]" />
                  )}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {u.email}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <Badge variant="outline" className="text-[10px]">
                    {levelLabel(u.level)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    <Star className="size-3 fill-[var(--gold)] text-[var(--gold)] mx-0.5" />
                    {u.stars}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <span className="text-muted-foreground">Premium</span>
                  <Switch
                    checked={u.premium}
                    onCheckedChange={(v) => {
                      usersStore.setPremium(u.id, v);
                      toast.success(
                        v ? `تم ترقية ${u.name} 👑` : `تم إلغاء Premium لـ ${u.name}`,
                      );
                    }}
                  />
                </label>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-xl size-9 hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent dir="rtl" className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف الحساب؟</AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف "{u.name}" نهائياً. لا يمكن التراجع.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          usersStore.remove(u.id);
                          toast.success("تم الحذف");
                        }}
                      >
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

function levelLabel(s: string) {
  const map: Record<string, string> = {
    primary: "الابتدائي",
    middle: "الإعدادي",
    high: "الثانوي",
  };
  return map[s] ?? s;
}
