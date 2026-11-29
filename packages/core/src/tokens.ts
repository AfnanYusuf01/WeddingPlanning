import crypto from "node:crypto";
import type { UserRole } from "@adans/shared";

export const DEMO_SESSION_COOKIE_NAME = "adans_demo_session";

const DEFAULT_DEV_PREVIEW_SECRET = "adans-local-dev-preview-secret";
const DEFAULT_DEV_SESSION_SECRET = "adans-local-dev-session-secret";
const DEFAULT_PREVIEW_TTL_SECONDS = 3600;
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface DraftPreviewTokenInput {
  invitationId: string;
  userId: string;
  ttlSeconds?: number;
  nowMs?: number;
}

export interface DraftPreviewTokenPayload {
  invitationId: string;
  userId: string;
  exp: number;
}

export interface VerifyTokenOptions {
  secret?: string;
  nowMs?: number;
}

export interface DemoSessionTokenPayload {
  userId: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  exp: number;
}

export interface CreateDemoSessionTokenInput {
  userId: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  ttlSeconds?: number;
  nowMs?: number;
}

function resolveSigningSecret(
  explicitSecret: string | undefined,
  envKeys: readonly string[],
  fallbackSecret: string
): string {
  if (explicitSecret && explicitSecret.trim().length > 0) {
    return explicitSecret;
  }
  for (const key of envKeys) {
    const value = process.env[key];
    if (value && value.trim().length > 0) {
      return value;
    }
  }
  return fallbackSecret;
}

function signPayload(payload: object, secret: string): string {
  const encodedBody = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedBody)
    .digest("base64url");
  return `${encodedBody}.${signature}`;
}

function verifyAndDecodePayload<T extends { exp: number }>(
  token: string,
  secret: string,
  nowMs: number
): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [encodedBody, providedSignature] = parts;
  if (!encodedBody || !providedSignature) {
    return null;
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(encodedBody)
    .digest("base64url");

  const providedBuffer = Buffer.from(providedSignature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedBody, "base64url").toString("utf8")
    ) as T;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.exp !== "number" ||
      !Number.isFinite(parsed.exp) ||
      parsed.exp <= nowMs
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createDraftPreviewToken(
  input: DraftPreviewTokenInput,
  secret?: string
): string {
  const nowMs = input.nowMs ?? Date.now();
  const ttlSeconds = input.ttlSeconds ?? DEFAULT_PREVIEW_TTL_SECONDS;
  const signingSecret = resolveSigningSecret(
    secret,
    ["DRAFT_PREVIEW_SECRET", "SUPABASE_SERVICE_ROLE_KEY"],
    DEFAULT_DEV_PREVIEW_SECRET
  );

  const payload: DraftPreviewTokenPayload = {
    invitationId: input.invitationId,
    userId: input.userId,
    exp: nowMs + ttlSeconds * 1000,
  };

  return signPayload(payload, signingSecret);
}

export function verifyDraftPreviewToken(
  token: string,
  expectedInvitationId?: string,
  options: VerifyTokenOptions = {}
): DraftPreviewTokenPayload | null {
  const signingSecret = resolveSigningSecret(
    options.secret,
    ["DRAFT_PREVIEW_SECRET", "SUPABASE_SERVICE_ROLE_KEY"],
    DEFAULT_DEV_PREVIEW_SECRET
  );
  const nowMs = options.nowMs ?? Date.now();
  const payload = verifyAndDecodePayload<DraftPreviewTokenPayload>(
    token,
    signingSecret,
    nowMs
  );
  if (
    !payload ||
    typeof payload.invitationId !== "string" ||
    typeof payload.userId !== "string"
  ) {
    return null;
  }
  if (
    expectedInvitationId !== undefined &&
    payload.invitationId !== expectedInvitationId
  ) {
    return null;
  }
  return payload;
}

export function createSignedDemoSessionToken(
  input: CreateDemoSessionTokenInput,
  secret?: string
): string {
  const nowMs = input.nowMs ?? Date.now();
  const ttlSeconds = input.ttlSeconds ?? DEFAULT_SESSION_TTL_SECONDS;
  const signingSecret = resolveSigningSecret(
    secret,
    ["DEMO_AUTH_SECRET", "DRAFT_PREVIEW_SECRET"],
    DEFAULT_DEV_SESSION_SECRET
  );

  const payload: DemoSessionTokenPayload = {
    userId: input.userId,
    email: input.email,
    fullName: input.fullName,
    role: input.role,
    exp: nowMs + ttlSeconds * 1000,
  };

  return signPayload(payload, signingSecret);
}

export function verifySignedDemoSessionToken(
  token: string,
  options: VerifyTokenOptions = {}
): DemoSessionTokenPayload | null {
  const signingSecret = resolveSigningSecret(
    options.secret,
    ["DEMO_AUTH_SECRET", "DRAFT_PREVIEW_SECRET"],
    DEFAULT_DEV_SESSION_SECRET
  );
  const nowMs = options.nowMs ?? Date.now();
  const payload = verifyAndDecodePayload<DemoSessionTokenPayload>(
    token,
    signingSecret,
    nowMs
  );
  if (
    !payload ||
    typeof payload.userId !== "string" ||
    typeof payload.email !== "string" ||
    (payload.role !== "user" && payload.role !== "admin")
  ) {
    return null;
  }
  return payload;
}
