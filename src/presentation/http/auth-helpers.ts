import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { AuthenticatedAdmin } from "@/domain/entities/admin-user";
import { UnauthorizedError } from "@/domain/errors/domain-error";
import { getContainer } from "@/infrastructure/container";

export const ADMIN_SESSION_COOKIE = "vala_admin_session";

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!token) return null;
    const container = getContainer();
    return await container.useCases.verifyAdminSession.execute(token);
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new UnauthorizedError("Sesión de administrador requerida");
  }
  return admin;
}

export function isSecureCookie(req: NextRequest): boolean {
  const override = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (override === "true") return true;
  if (override === "false") return false;

  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) {
    return forwardedProto === "https";
  }
  return req.nextUrl.protocol === "https:";
}

export async function requireExternalApiKey(req: NextRequest): Promise<void> {
  const authHeader = req.headers.get("authorization");
  const container = getContainer();
  const valid = await container.useCases.verifyExternalApiKey.execute(authHeader);
  if (!valid) {
    throw new UnauthorizedError("API Key externa inválida o ausente");
  }
}
