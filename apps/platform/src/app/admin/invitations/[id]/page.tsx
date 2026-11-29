import { getAdansApp } from "@adans/core";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { AdminImpersonateEditor } from "@/components/admin/admin-impersonate-editor";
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

interface AdminInvitationPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminImpersonateInvitationPage({
  params,
}: AdminInvitationPageProps) {
  const { id } = await params;
  const authResult = await requireAdminPageSession(`/admin/invitations/${id}`);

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
            Hanya akun Administrator yang dapat melakukan Impersonate Edit.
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
  const records = await app.admin.listClientInvitations(
    authResult.session.userId
  );
  const record = records.find((item) => item.invitation.id === id);

  if (!record) {
    return (
      <Card className="mx-auto max-w-xl bg-white">
        <CardHeader>
          <CardTitle className="text-2xl">
            Undangan Klien Tidak Ditemukan
          </CardTitle>
          <CardDescription>
            ID undangan tidak tersedia atau sudah dihapus.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/admin" className={buttonClasses("outline", "md")}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Admin Console</span>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <AdminImpersonateEditor
      initialInvitation={record.invitation}
      owner={record.owner}
      hasTerimaBeres={record.hasTerimaBeres}
    />
  );
}
