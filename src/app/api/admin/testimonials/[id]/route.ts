import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const container = getContainer();
    const updated = await container.useCases.updateTestimonial.execute(id, body);
    return okJson(updated);
  } catch (error) {
    return errorJson(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const container = getContainer();
    await container.useCases.deleteTestimonial.execute(id);
    return okJson({ deleted: true });
  } catch (error) {
    return errorJson(error);
  }
}
