import { InvitationDomainError, getAdansApp } from "@adans/core";
import { redirect } from "next/navigation";
import { InvitationListView } from "@/components/dashboard/invitation-list-view";
import { requireServerAuthSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{
    template?: string | string[];
    addons?: string | string[];
  }>;
}

function firstParam(raw?: string | string[]): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;
  const requestedTemplate = firstParam(params.template);
  const requestedAddons = firstParam(params.addons);

  const queryParts: string[] = [];
  if (requestedTemplate) {
    queryParts.push(`template=${encodeURIComponent(requestedTemplate)}`);
  }
  if (requestedAddons) {
    queryParts.push(`addons=${encodeURIComponent(requestedAddons)}`);
  }
  const nextTarget =
    queryParts.length > 0 ? `/dashboard?${queryParts.join("&")}` : "/dashboard";
  const session = await requireServerAuthSession(nextTarget);

  const app = getAdansApp();
  let templateError: string | undefined;

  if (requestedTemplate) {
    let createdId: string | null = null;
    try {
      const draft = await app.invitations.createDraft(
        session.userId,
        requestedTemplate
      );
      createdId = draft.id;
    } catch (error) {
      if (error instanceof InvitationDomainError) {
        templateError = error.message;
      } else {
        throw error;
      }
    }

    if (createdId) {
      if (requestedAddons) {
        redirect(
          `/checkout?invitationId=${createdId}&addons=${encodeURIComponent(requestedAddons)}`
        );
      }
      redirect(`/dashboard/invitations/${createdId}`);
    }
  }

  const [invitations, templates] = await Promise.all([
    app.invitations.listByUser(session.userId),
    app.invitations.listAvailableTemplates(session.userId),
  ]);

  return (
    <InvitationListView
      initialInvitations={invitations}
      templates={templates}
      templateError={templateError}
    />
  );
}
