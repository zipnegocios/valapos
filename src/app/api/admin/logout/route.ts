import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson } from "@/presentation/http/api-response";
import { ADMIN_SESSION_COOKIE, isSecureCookie } from "@/presentation/http/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const container = getContainer();
    await container.useCases.logoutAdmin.execute(rawToken);

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookie(req),
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    return errorJson(error);
  }
}
