import { getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function GET() {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const app = getAdansApp();
    const [invitations, templates] = await Promise.all([
      app.invitations.listByUser(session.userId),
      app.invitations.listAvailableTemplates(session.userId),
    ]);
    return NextResponse.json({ invitations, templates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: { templateSlug?: unknown };
  try {
    body = (await request.json()) as { templateSlug?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const templateSlug =
    typeof body.templateSlug === "string" ? body.templateSlug.trim() : "";
  if (!templateSlug) {
    return NextResponse.json(
      { error: "Template wajib dipilih." },
      { status: 400 }
    );
  }

  try {
    const invitation = await getAdansApp().invitations.createDraft(
      session.userId,
      templateSlug
    );
    return NextResponse.json({ invitation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
