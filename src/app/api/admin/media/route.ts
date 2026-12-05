import type { NextRequest } from "next/server";
import { ValidationError } from "@/domain/errors/domain-error";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const container = getContainer();
    const slots = await container.useCases.listMediaSlots.execute();
    return okJson({
      storageProvider: container.storageProvider,
      slots,
    });
  } catch (error) {
    return errorJson(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");
    const slot = String(formData.get("slot") ?? "");
    const title = formData.get("title") ? String(formData.get("title")) : undefined;
    const altText = formData.get("altText") ? String(formData.get("altText")) : undefined;

    if (!(file instanceof File)) {
      throw new ValidationError("Debes subir un archivo multimedia en el campo 'file'");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const container = getContainer();
    const saved = await container.useCases.upsertMediaSlot.execute({
      slot,
      title,
      altText,
      fileName: file.name || `${slot}.bin`,
      mimeType: file.type || "application/octet-stream",
      buffer,
    });

    return okJson(saved, 201);
  } catch (error) {
    return errorJson(error);
  }
}
