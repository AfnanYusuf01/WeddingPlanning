import { getAdansApp } from "@adans/core";
import type { ProductMetadata, ProductType } from "@adans/shared";
import { NextResponse } from "next/server";
import {
  forbiddenResponse,
  handleApiError,
  unauthorizedResponse,
} from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function GET() {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  try {
    const products = await getAdansApp().admin.listCatalogProducts(
      session.userId
    );
    return NextResponse.json({ products });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  let body: {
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

  try {
    const product = await getAdansApp().admin.createCatalogProduct(
      session.userId,
      {
        slug: typeof body.slug === "string" ? body.slug : "",
        type: (typeof body.type === "string" ? body.type : "") as ProductType,
        name: typeof body.name === "string" ? body.name : "",
        description:
          typeof body.description === "string" ? body.description : null,
        price:
          typeof body.price === "number" ? body.price : Number.NaN,
        thumbnailUrl:
          typeof body.thumbnailUrl === "string" ? body.thumbnailUrl : null,
        isPublic:
          typeof body.isPublic === "boolean" ? body.isPublic : true,
        isActive:
          typeof body.isActive === "boolean" ? body.isActive : true,
        metadata:
          body.metadata && typeof body.metadata === "object"
            ? (body.metadata as ProductMetadata)
            : {},
      }
    );
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
