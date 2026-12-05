import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const container = getContainer();
    const items = await container.useCases.listTestimonials.execute(false);
    return okJson(items);
  } catch (error) {
    return errorJson(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const container = getContainer();
    const created = await container.useCases.createTestimonial.execute(body);
    return okJson(created, 201);
  } catch (error) {
    return errorJson(error);
  }
}
