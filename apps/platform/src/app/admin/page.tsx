import { getAdansApp } from "@adans/core";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { AdminConsoleView } from "@/components/admin/admin-console-view";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAdminPageSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function AdminConsolePage() {
  const authResult = await requireAdminPageSession("/admin");
  if (!authResult.authorized) {
    return (
      <Card className="mx-auto max-w-xl border-[#FECACA] bg-white">
        <CardHeader>
          <Badge variant="destructive" className="w-fit">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Akses Ditolak (403)</span>
          </Badge>
          <CardTitle className="mt-3 text-2xl">
            Khusus Administrator Adans Organizer
          </CardTitle>
          <CardDescription>
            Akun Anda ({authResult.session.email}) memiliki peran{" "}
            <strong>{authResult.session.role}</strong>. Hanya akun dengan peran{" "}
            <strong>admin</strong> yang dapat membuka Admin Console.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard" className={buttonClasses("outline", "md")}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Dashboard</span>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const app = getAdansApp();
  const [overview, transactions, products, customers, clientInvitations] =
    await Promise.all([
      app.admin.getDashboardOverview(authResult.session.userId),
      app.admin.listTransactions(authResult.session.userId),
      app.admin.listCatalogProducts(authResult.session.userId),
      app.admin.listCustomers(authResult.session.userId),
      app.admin.listClientInvitations(authResult.session.userId),
    ]);

  return (
    <AdminConsoleView
      initialOverview={overview}
      initialTransactions={transactions}
      initialProducts={products}
      customers={customers}
      clientInvitations={clientInvitations}
    />
  );
}
