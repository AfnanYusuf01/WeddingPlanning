import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireServerAuthSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireServerAuthSession("/admin");

  return <DashboardShell session={session}>{children}</DashboardShell>;
}
