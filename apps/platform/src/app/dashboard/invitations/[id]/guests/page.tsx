import { InvitationDomainError, getAdansApp } from "@adans/core";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuestRsvpWorkspace } from "@/components/dashboard/guest-rsvp-workspace";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireServerAuthSession } from "@/lib/auth-session";
import { resolveInvitationsRootDomain } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface InvitationGuestsPageProps {
  params: Promise<{ id: string }>;
}

export default async function InvitationGuestsPage({
  params,
}: InvitationGuestsPageProps) {
  const { id } = await params;
  const session = await requireServerAuthSession(
    `/dashboard/invitations/${id}/guests`
  );
  const app = getAdansApp();

  try {
    const [invitation, initialAnalytics, initialRsvpSummary] =
      await Promise.all([
        app.invitations.getOwnedInvitationForPreview(session.userId, id),
        app.guestsRsvp.getAnalyticsSummary(session.userId, id),
        app.guestsRsvp.getRsvpSummary(session.userId, id),
      ]);

    return (
      <GuestRsvpWorkspace
        invitation={invitation}
        initialAnalytics={initialAnalytics}
        initialRsvpSummary={initialRsvpSummary}
        invitationsRootDomain={resolveInvitationsRootDomain()}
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
