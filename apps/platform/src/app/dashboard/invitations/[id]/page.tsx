import { InvitationDomainError, getAdansApp } from "@adans/core";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvitationEditor } from "@/components/dashboard/invitation-editor";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireServerAuthSession } from "@/lib/auth-session";
import { resolveInvitationsOrigin } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface InvitationEditorPageProps {
  params: Promise<{ id: string }>;
}

export default async function InvitationEditorPage({
  params,
}: InvitationEditorPageProps) {
  const { id } = await params;
  const session = await requireServerAuthSession(`/dashboard/invitations/${id}`);
  const app = getAdansApp();

  try {
    const [invitation, templates] = await Promise.all([
      app.invitations.getOwnedInvitationForPreview(session.userId, id),
      app.invitations.listAvailableTemplates(session.userId),
    ]);

    return (
      <InvitationEditor
        key={invitation.id}
        initialInvitation={invitation}
        availableTemplates={templates}
        invitationsOrigin={resolveInvitationsOrigin()}
      />
    );
  } catch (error) {
    if (error instanceof InvitationDomainError) {
      if (error.code === "NOT_FOUND") {
        notFound();
      }
      if (error.code === "FORBIDDEN") {
        return (
          <Card className="mx-auto max-w-lg text-center">
            <CardHeader>
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FDF2F6] text-[#BE185D]">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="mt-3 text-2xl">
                Akses Undangan Ditolak
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[#57534E]">{error.message}</p>
              <Link href="/dashboard" className={buttonClasses("primary", "md")}>
                Kembali ke Daftar Undangan
              </Link>
            </CardContent>
          </Card>
        );
      }
    }
    throw error;
  }
}
