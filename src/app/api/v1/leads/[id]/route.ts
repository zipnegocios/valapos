import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireExternalApiKey } from "@/presentation/http/auth-helpers";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireExternalApiKey(req);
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
    await requireExternalApiKey(req);
    const { id } = await context.params;
    const body = await req.json();
    const container = getContainer();

    const updated = await container.useCases.updateLead.execute(id, body, {
      name: typeof body?.noteAuthor === "string" && body.noteAuthor.trim()
        ? body.noteAuthor.trim()
        : "Plataforma Comercial Externa",
      source: "external_api",
    });

    return okJson(updated);
  } catch (error) {
    return errorJson(error);
  }
}
