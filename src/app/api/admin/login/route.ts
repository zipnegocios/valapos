import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson } from "@/presentation/http/api-response";
import { ADMIN_SESSION_COOKIE, isSecureCookie } from "@/presentation/http/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const container = getContainer();
    const session = await container.useCases.loginAdmin.execute(body);

    const response = NextResponse.json({
      ok: true,
      data: { admin: session.admin },
    });

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: session.rawToken,
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookie(req),
      path: "/",
      expires: session.expiresAt,
    });

    return response;
  } catch (error) {
    return errorJson(error);
  }
}
