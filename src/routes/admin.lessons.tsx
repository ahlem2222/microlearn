import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/lessons")({
  component: LessonsLayout,
});

function LessonsLayout() {
  return <Outlet />;
}
