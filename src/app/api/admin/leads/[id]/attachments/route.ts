import type { NextRequest } from "next/server";
import { ValidationError } from "@/domain/errors/domain-error";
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
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ValidationError("Debes adjuntar un archivo en el campo 'file'");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const container = getContainer();

    const attachment = await container.useCases.attachLeadFile.execute({
      leadId: id,
      fileName: file.name || "documento",
      mimeType: file.type || "application/octet-stream",
      buffer,
      uploadedBy: admin.name,
    });

    return okJson(attachment, 201);
  } catch (error) {
    return errorJson(error);
  }
}
