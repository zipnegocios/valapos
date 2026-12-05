import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const container = getContainer();
    const detail = await container.useCases.getLeadDetail.execute(id);
    return okJson(detail);
  } catch (error) {
    return errorJson(error);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const container = getContainer();

    const updated = await container.useCases.updateLead.execute(id, body, {
      name: admin.name,
      source: "admin",
    });

    return okJson(updated);
  } catch (error) {
    return errorJson(error);
  }
}
