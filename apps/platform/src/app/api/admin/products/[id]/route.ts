import { getAdansApp } from "@adans/core";
import type { ProductMetadata, ProductType } from "@adans/shared";
import { NextResponse } from "next/server";
import {
  forbiddenResponse,
  handleApiError,
  unauthorizedResponse,
} from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  let body: {
    assignToUserId?: unknown;
    slug?: unknown;
    type?: unknown;
    name?: unknown;
    description?: unknown;
    price?: unknown;
    thumbnailUrl?: unknown;
    isPublic?: unknown;
    isActive?: unknown;
    metadata?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const { id } = await context.params;

  try {
    if (typeof body.assignToUserId === "string") {
      const product = await getAdansApp().admin.assignPrivateTemplateToUser(
        session.userId,
        {
          productId: id,
          targetUserId: body.assignToUserId,
        }
      );
      return NextResponse.json({ product });
    }

    const product = await getAdansApp().admin.updateCatalogProduct(
      session.userId,
      id,
      {
        ...(typeof body.slug === "string" ? { slug: body.slug } : {}),
        ...(typeof body.type === "string"
          ? { type: body.type as ProductType }
          : {}),
        ...(typeof body.name === "string" ? { name: body.name } : {}),
        ...(body.description === null || typeof body.description === "string"
          ? { description: body.description }
          : {}),
        ...(body.price !== undefined
          ? { price: typeof body.price === "number" ? body.price : Number.NaN }
          : {}),
        ...(body.thumbnailUrl === null || typeof body.thumbnailUrl === "string"
          ? { thumbnailUrl: body.thumbnailUrl }
          : {}),
        ...(typeof body.isPublic === "boolean"
          ? { isPublic: body.isPublic }
          : {}),
        ...(typeof body.isActive === "boolean"
          ? { isActive: body.isActive }
          : {}),
        ...(body.metadata && typeof body.metadata === "object"
          ? { metadata: body.metadata as ProductMetadata }
          : {}),
      }
    );

    return NextResponse.json({ product });
  } catch (error) {
    return handleApiError(error);
  }
}
