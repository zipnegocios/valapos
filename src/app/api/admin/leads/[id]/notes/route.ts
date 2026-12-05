import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const container = getContainer();

    const note = await container.useCases.addLeadNote.execute(id, body, {
      name: admin.name,
      source: "admin",
    });

    return okJson(note, 201);
  } catch (error) {
    return errorJson(error);
  }
}
