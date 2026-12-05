import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slot: string }> },
) {
  try {
    await requireAdmin();
    const { slot } = await context.params;
    const container = getContainer();
    await container.useCases.resetMediaSlot.execute(slot);
    return okJson({ reset: true });
  } catch (error) {
    return errorJson(error);
  }
}
