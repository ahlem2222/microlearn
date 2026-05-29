import { Link, useLocation } from "@tanstack/react-router";
import { Home, Heart, User, LayoutDashboard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { authStore } from "@/lib/authStore";

export function BottomNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const user = authStore.currentUser();
  const isTeacher = user?.role === "teacher" && user?.status === "approved";

  const items = isTeacher
    ? [
        { to: "/feed", icon: Home, label: t("nav.home") },
        { to: "/teacher", icon: LayoutDashboard, label: "لوحة التحكم" },
        { to: "/profile", icon: User, label: t("nav.profile") },
      ]
    : [
        { to: "/feed", icon: Home, label: t("nav.home") },
        { to: "/favorites", icon: Heart, label: t("nav.favorites") },
        { to: "/profile", icon: User, label: t("nav.profile") },
      ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur border-t border-border">
      <div className={`max-w-md mx-auto grid grid-cols-${items.length}`}>
        {items.map(({ to, icon: Icon, label }) => {
          const active = pathname === to || (to === "/teacher" && pathname.startsWith("/teacher"));
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 py-3 transition ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`size-6 ${active ? "fill-primary/20" : ""}`} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
